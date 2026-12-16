import { API_BASE, DEMO } from "./config.js";

let demoServer = null;
async function demoFetch(path, method, body) {
  demoServer ||= await import("./demo/server.js");
  try { return { ok: true, status: 200, data: await demoServer.handle(method, path, body || {}, session.token) }; }
  catch (e) { return { ok: false, status: e.status || 500, data: { error: e.status ? e.message : "Something went wrong in the demo." } }; }
}

const TOKEN_KEY = "ustad_token";
const USER_KEY = "ustad_user";
const mem = {}; // fallback when storage is blocked
const get = (k) => { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } };
const put = (k, v) => { try { localStorage.setItem(k, v); } catch { mem[k] = v; } };
const del = (k) => { try { localStorage.removeItem(k); } catch { delete mem[k]; } };

export const session = {
  get token() { return get(TOKEN_KEY); },
  get user() { try { return JSON.parse(get(USER_KEY)); } catch { return null; } },
  set(token, user) { if (token) put(TOKEN_KEY, token); if (user) put(USER_KEY, JSON.stringify(user)); },
  clear() { del(TOKEN_KEY); del(USER_KEY); },
};

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export async function api(path, { method = "GET", body, form } = {}) {
  const headers = {};
  if (session.token) headers.authorization = `Bearer ${session.token}`;
  if (body !== undefined) headers["content-type"] = "application/json";
  let res, data = null;
  if (DEMO) {
    ({ data, ...res } = await demoFetch(path, method, form ? {} : body));
  } else {
    try {
      res = await fetch(`${API_BASE}/api${path}`, { method, headers, body: form || (body !== undefined ? JSON.stringify(body) : undefined) });
    } catch {
      throw new ApiError(0, "Can't reach the server. Check your connection and try again. / سرور سے رابطہ نہیں ہو سکا۔");
    }
    try { data = await res.json(); } catch { /* empty body */ }
  }
  if (!res.ok) {
    if (res.status === 401 && session.token) {
      session.clear();
      window.dispatchEvent(new Event("ustad:logout"));
    }
    throw new ApiError(res.status, data?.error || `Request failed (${res.status})`);
  }
  return data;
}

// Keep the cached user (nav bar XP, level, streak) fresh after any XP-awarding call.
export function applyReward(result) {
  const u = session.user;
  if (!u || !result) return;
  Object.assign(u, {
    xp: result.xp ?? u.xp, level: result.level ?? u.level, levelFloorXp: result.levelFloorXp ?? u.levelFloorXp,
    nextLevelXp: result.nextLevelXp ?? u.nextLevelXp, streak: result.streak ?? u.streak,
  });
  session.set(null, u);
  window.dispatchEvent(new Event("ustad:user"));
}
