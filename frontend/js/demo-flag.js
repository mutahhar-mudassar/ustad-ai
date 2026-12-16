// Loaded only by demo.html, before the app: switches the API to the in-browser demo server.
window.USTAD_DEMO = true;
document.addEventListener("DOMContentLoaded", () => {
  const bar = document.createElement("div");
  bar.className = "demo-bar"; bar.setAttribute("dir", "ltr");
  bar.innerHTML = `<span><b>Live demo</b> — runs in your browser and saves on this device. Gemini AI, the natural voice, WhatsApp, Chatwoot, email and photos need the real server. · <span lang="ur" style="font-family:var(--urdu)">ڈیمو — آپ کے براؤزر میں چلتا ہے</span></span>
    <button type="button" id="demo-reset">Reset demo</button>`;
  document.body.prepend(bar);
  const btn = bar.querySelector("#demo-reset");
  let armed = null;
  btn.addEventListener("click", () => {
    // Two-step confirm in the page itself (the artifact viewer blocks confirm()).
    if (!armed) { btn.textContent = "Click again to erase all demo progress"; armed = setTimeout(() => { armed = null; btn.textContent = "Reset demo"; }, 4000); return; }
    try { ["ustad_demo_db_v1", "ustad_token", "ustad_user", "ustad_lang", "ustad_explain"].forEach((k) => localStorage.removeItem(k)); } catch { /* storage blocked */ }
    location.hash = "#/"; location.reload();
  });
});
