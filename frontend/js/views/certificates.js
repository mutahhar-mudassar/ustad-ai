// Certificates: the list of units with progress (#/certificates), and one certificate (#/certificate/UA-XXXX-XXXX).
// The single-certificate page is public, so anyone with the link can see it's real ("Verified").
// The certificate is drawn on a canvas in English, Urdu and Arabic, then downloaded as a PNG or printed.
import { api, session } from "../api.js";
import { esc, toast } from "../ui.js";
import { t, L, lang } from "../i18n.js";

const FONTS = { latin: `"Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif`, arabic: `"Amiri", "Noto Naskh Arabic", serif`, urdu: `"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif` };
const fmtDate = (ts, l = "en") => { try { return new Date(ts).toLocaleDateString(l === "en" ? "en-GB" : l === "ur" ? "ur-PK" : "ar", { day: "numeric", month: "long", year: "numeric" }); } catch { return new Date(ts).toDateString(); } };

export async function renderList(root) {
  const { units } = await api("/certificates");
  root.innerHTML = `<div class="wrap"><div class="page-head"><div><h1>🎓 ${t("ce.title")}</h1><p class="muted" style="margin:4px 0 0">${t("ce.sub")}</p></div></div>
    <div class="grid g3">${units.map((u, i) => `<div class="card cert-card ${u.certificate ? "earned" : ""}">
      <div class="small muted">${t(["unit.quran", "unit.juz", "unit.msa"][i] || "unit.quran").split("·")[0]}</div>
      <h3 style="margin:2px 0 4px">${esc(L(u.title))}</h3><div class="ar" lang="ar" style="color:var(--gold);font-size:20px">${esc(u.title.ar)}</div>
      <div class="bar" style="margin:12px 0 6px"><i style="width:${(u.done / u.total) * 100}%"></i></div>
      <div class="small muted">${t("ce.progress", { done: u.done, total: u.total })}</div>
      ${u.needPractice.length ? `<p class="small" style="margin:8px 0 0">${t("ce.needPractice", { list: u.needPractice.map((p) => `<a href="#/practice/${p.slug}">${esc(L(p.title))}</a>`).join("، ") })}</p>` : ""}
      <div style="margin-top:auto;padding-top:12px">${u.certificate ? `<a class="btn gold" href="#/certificate/${esc(u.certificate.code)}">🎓 ${t("ce.view")}</a>` : `<span class="tag">🔒 ${t("ce.progress", { done: u.done, total: u.total })}</span>`}</div>
    </div>`).join("")}</div></div>`;
}

export async function render(root, { params, go }) {
  const code = decodeURIComponent(params[0] || "");
  if (!code) return renderList(root, { go });
  let c;
  try { c = await api(`/certificates/${encodeURIComponent(code)}`); }
  catch (e) {
    root.innerHTML = `<div class="wrap"><div class="card" style="text-align:center;max-width:560px;margin:30px auto"><div style="font-size:48px">🔎</div><h2>${t("ce.notFound")}</h2><p class="muted" dir="ltr">${esc(code)}</p>
      <a class="btn primary" href="#/${session.token ? "dashboard" : ""}">${t("cls.home")}</a></div></div>`;
    return;
  }
  root.innerHTML = `<div class="wrap">
    <div class="verified"><span class="seal">✓</span><div><b>${t("ce.verified")}</b><div class="small muted">${t("ce.verifiedSub", { name: esc(c.name), date: fmtDate(c.issuedAt, lang()) })}</div></div></div>
    <div class="cert-wrap"><canvas id="cert" width="1600" height="1131" aria-label="${esc(c.unitTitle.en)} — ${esc(c.name)}"></canvas></div>
    <div class="row" style="justify-content:center;margin-top:14px">
      <button class="btn primary" id="dl">⬇ ${t("ce.download")}</button>
      <button class="btn" id="pr">🖨 ${t("ce.print")}</button>
      <button class="btn ghost" id="cp">🔗 ${t("ce.copy")}</button>
      ${session.token ? `<a class="btn ghost" href="#/certificates">🎓 ${t("ce.mine")}</a>` : ""}
    </div></div>`;
  const cv = root.querySelector("#cert");
  try { await Promise.race([Promise.all([document.fonts?.load(`40px ${FONTS.arabic}`), document.fonts?.load(`40px ${FONTS.urdu}`), document.fonts?.load(`700 40px ${FONTS.latin}`)]), new Promise((r) => setTimeout(r, 2000))]); } catch { /* system fonts */ }
  drawCertificate(cv.getContext("2d"), c);

  const file = `Ustad AI certificate ${c.code}.png`;
  root.querySelector("#dl").onclick = () => cv.toBlob((blob) => {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/png");
  root.querySelector("#pr").onclick = () => {
    const img = document.createElement("img"); img.className = "print-only"; img.src = cv.toDataURL("image/png"); img.alt = "";
    document.body.appendChild(img); document.body.classList.add("printing");
    const done = () => { img.remove(); document.body.classList.remove("printing"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(() => { try { window.print(); } catch { /* blocked */ } setTimeout(done, 1500); }, 100);
  };
  root.querySelector("#cp").onclick = async () => {
    const url = `${location.origin}${location.pathname}#/certificate/${c.code}`;
    try { await navigator.clipboard.writeText(url); toast(t("ce.copied"), "good"); } catch { prompt("Copy:", url); }
  };
}

/* ---------- drawing ---------- */
function star(g, cx, cy, r, points = 8) {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2, rr = i % 2 ? r * 0.62 : r;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath();
}

export function drawCertificate(g, c) {
  const W = 1600, H = 1131, teal = "#0f6b5c", gold = "#c8871f", ink = "#1f2a37", dim = "#5d6b7a";
  g.save();
  // paper
  const bg = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 950);
  bg.addColorStop(0, "#fffdf6"); bg.addColorStop(1, "#f3ead6");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // faint 8-point star pattern
  g.globalAlpha = 0.05; g.fillStyle = teal;
  for (let y = 70; y < H; y += 110) for (let x = 70 + ((y / 110) % 2) * 55; x < W; x += 110) { star(g, x, y, 22); g.fill(); }
  g.globalAlpha = 1;
  // borders
  g.strokeStyle = teal; g.lineWidth = 14; g.strokeRect(34, 34, W - 68, H - 68);
  g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(62, 62, W - 124, H - 124);
  g.lineWidth = 1.5; g.strokeRect(74, 74, W - 148, H - 148);
  for (const [x, y] of [[74, 74], [W - 74, 74], [74, H - 74], [W - 74, H - 74]]) { g.fillStyle = "#fffaf0"; star(g, x, y, 30); g.fill(); g.strokeStyle = gold; g.lineWidth = 3; g.stroke(); g.fillStyle = teal; star(g, x, y, 12); g.fill(); }

  const center = (text, y, font, color = ink, dir = "ltr") => { g.font = font; g.fillStyle = color; g.textAlign = "center"; g.direction = dir; g.fillText(text, W / 2, y); };
  const fit = (text, font, size, max) => { let s = size; g.font = font.replace("{s}", s); while (g.measureText(text).width > max && s > 20) { s -= 2; g.font = font.replace("{s}", s); } return font.replace("{s}", s); };

  // logo
  g.fillStyle = teal; g.beginPath(); g.arc(W / 2, 150, 46, 0, Math.PI * 2); g.fill();
  center("ع", 170, `64px ${FONTS.arabic}`, "#fff", "rtl");
  center("USTAD AI", 232, `800 26px ${FONTS.latin}`, teal);
  // titles
  center("Certificate of Completion", 312, `700 64px ${FONTS.latin}`, ink);
  center("شَهَادَةُ إِتْمَامٍ   ·   سندِ تکمیل", 380, `46px ${FONTS.arabic}`, gold, "rtl");
  center("This is to certify that", 452, `500 28px ${FONTS.latin}`, dim);
  // name
  const nameFont = fit(c.name, `700 {s}px ${/[؀-ۿ]/.test(c.name) ? FONTS.urdu : FONTS.latin}`, 76, W - 420);
  center(c.name, 545, nameFont, teal, /[؀-ۿ]/.test(c.name) ? "rtl" : "ltr");
  g.strokeStyle = gold; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 360, 575); g.lineTo(W / 2 + 360, 575); g.stroke();
  center("has successfully completed", 628, `500 28px ${FONTS.latin}`, dim);
  center(c.unitTitle.en, 702, fit(c.unitTitle.en, `700 {s}px ${FONTS.latin}`, 52, W - 360), ink);
  center(c.unitTitle.ar, 772, `48px ${FONTS.arabic}`, gold, "rtl");
  center(c.unitTitle.ur, 842, `36px ${FONTS.urdu}`, dim, "rtl");
  center(`${c.topics} topics  ·  average mastery ${c.avgMastery}%`, 892, `600 24px ${FONTS.latin}`, dim);

  // date (left) and signature (right)
  const issued = fmtDate(c.issuedAt, "en");
  g.textAlign = "center"; g.direction = "ltr";
  g.font = `600 26px ${FONTS.latin}`; g.fillStyle = ink; g.fillText(issued, 330, 972);
  g.strokeStyle = "#cdbf9f"; g.lineWidth = 2; g.beginPath(); g.moveTo(190, 988); g.lineTo(470, 988); g.stroke();
  g.font = `500 20px ${FONTS.latin}`; g.fillStyle = dim; g.fillText("Date", 330, 1016);
  const teacher = c.teacher === "ustadha" ? "Ustadha" : "Ustad";
  g.font = `italic 600 34px ${FONTS.latin}`; g.fillStyle = teal; g.fillText(`${teacher} · Ustad AI`, W - 330, 970);
  g.beginPath(); g.moveTo(W - 470, 988); g.lineTo(W - 190, 988); g.stroke();
  g.font = `500 20px ${FONTS.latin}`; g.fillStyle = dim; g.fillText("Your teacher", W - 330, 1016);

  // seal
  const sx = W / 2, sy = 972;
  g.fillStyle = gold; star(g, sx, sy, 54, 12); g.fill();
  g.fillStyle = "#fff6e3"; g.beginPath(); g.arc(sx, sy, 37, 0, Math.PI * 2); g.fill();
  g.strokeStyle = gold; g.lineWidth = 2.5; g.beginPath(); g.arc(sx, sy, 32, 0, Math.PI * 2); g.stroke();
  g.font = `26px ${FONTS.arabic}`; g.fillStyle = teal; g.direction = "rtl"; g.textAlign = "center"; g.fillText("استاد", sx, sy + 7);
  g.direction = "ltr";

  // verification
  g.font = `600 18px ${FONTS.latin}`; g.fillStyle = dim; g.textAlign = "center";
  g.fillText(`Certificate ID ${c.code}  ·  verify at ${c.url.replace(/^https?:\/\//, "")}`, W / 2, H - 84);
  g.restore();
}
