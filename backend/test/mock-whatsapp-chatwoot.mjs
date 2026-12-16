// Stand-ins for WAHA (WhatsApp HTTP API) and Chatwoot's public API inbox, for testing the n8n workflows
// without a real WhatsApp number or Chatwoot server. Every call is recorded; GET /_calls lists them.
//   node test/mock-whatsapp-chatwoot.mjs        → listens on PORT (default 3999)
//   then point n8n at it: WAHA_URL=http://127.0.0.1:3999  CHATWOOT_URL=http://127.0.0.1:3999
import http from "node:http";

export function startMockWhatsAppChatwoot(port = 0, { apiKey = "waha-key" } = {}) {
  const calls = [];
  let nextId = 1;
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const json = body ? (() => { try { return JSON.parse(body); } catch { return { raw: body }; } })() : {};
      const send = (status, obj) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };
      const url = req.url.split("?")[0];
      if (req.method === "GET" && url === "/_calls") return send(200, calls);
      if (req.method === "POST" && url === "/_reset") { calls.length = 0; return send(200, {}); }
      // WAHA: POST /api/sendText { session, chatId, text } with X-Api-Key
      if (req.method === "POST" && url === "/api/sendText") {
        if (req.headers["x-api-key"] !== apiKey) { calls.push({ kind: "waha.unauthorized" }); return send(401, { message: "Unauthorized" }); }
        calls.push({ kind: "waha.sendText", ...json });
        return send(201, { id: `true_${json.chatId}_${nextId++}`, ack: 1 });
      }
      // Chatwoot public API inbox: contacts → conversations → messages
      let m;
      if (req.method === "POST" && (m = url.match(/^\/public\/api\/v1\/inboxes\/([^/]+)\/contacts$/))) {
        const id = nextId++; calls.push({ kind: "chatwoot.contact", inbox: m[1], ...json });
        return send(200, { id, source_id: `src-${id}`, pubsub_token: "tok", name: json.name, email: json.email || null });
      }
      if (req.method === "POST" && (m = url.match(/^\/public\/api\/v1\/inboxes\/([^/]+)\/contacts\/([^/]+)\/conversations$/))) {
        const id = nextId++; calls.push({ kind: "chatwoot.conversation", inbox: m[1], source: m[2], ...json });
        return send(200, { id, inbox_id: 1, messages: [] });
      }
      if (req.method === "POST" && (m = url.match(/^\/public\/api\/v1\/inboxes\/([^/]+)\/contacts\/([^/]+)\/conversations\/(\d+)\/messages$/))) {
        calls.push({ kind: "chatwoot.message", inbox: m[1], source: m[2], conversation: Number(m[3]), ...json });
        return send(200, { id: nextId++, content: json.content, conversation_id: Number(m[3]) });
      }
      calls.push({ kind: "unknown", method: req.method, url });
      send(404, { error: "not mocked" });
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, calls, url: `http://127.0.0.1:${server.address().port}` })));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { url } = await startMockWhatsAppChatwoot(Number(process.env.PORT) || 3999, { apiKey: process.env.WAHA_API_KEY || "waha-key" });
  console.log(`Mock WAHA + Chatwoot listening on ${url}  (GET ${url}/_calls to see what was sent)`);
}
