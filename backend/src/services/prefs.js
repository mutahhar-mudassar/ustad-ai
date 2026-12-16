// Validates the learner settings shared by sign-up and the profile page.
const { HttpError } = require("../middleware");
const { normalizePhone } = require("./phone");

const UI_LANGS = ["en", "ur", "ar"];
const EXPLAIN_LANGS = ["en", "ur"];
const TEACHERS = ["ustad", "ustadha"];

// Returns only the fields present in `body`, validated. Throws 400 on bad input.
function readPrefs(body = {}) {
  const out = {};
  if (body.uiLang !== undefined) { if (!UI_LANGS.includes(body.uiLang)) throw new HttpError(400, "Unknown language."); out.uiLang = body.uiLang; }
  if (body.explainLang !== undefined) { if (!EXPLAIN_LANGS.includes(body.explainLang)) throw new HttpError(400, "Explanations can be in English or Urdu."); out.explainLang = body.explainLang; }
  if (body.teacher !== undefined) { if (!TEACHERS.includes(body.teacher)) throw new HttpError(400, "Choose Ustad or Ustadha."); out.teacher = body.teacher; }
  if (body.phone !== undefined) {
    const p = normalizePhone(body.phone);
    if (p && p.error) throw new HttpError(400, p.error);
    out.phone = p ? p.phone : null;
  }
  if (body.whatsappOptIn !== undefined) out.whatsappOptIn = body.whatsappOptIn === true;
  return out;
}

module.exports = { readPrefs, UI_LANGS, EXPLAIN_LANGS, TEACHERS };
