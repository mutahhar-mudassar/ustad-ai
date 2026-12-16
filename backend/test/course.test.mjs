// Course content checks: every topic has the full lesson shape, Quran boards can never alter Quranic text,
// drills are solvable, placement has one question per topic, and the unit-gating / placement rules behave.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const L = require("../src/data/lessons.js");
const P = require("../src/data/placement.js");
const course = require("../src/services/course.js");

const errs = [];
const isT = (x) => x && typeof x.en === "string" && typeof x.ur === "string" && x.en && x.ur;
const need = (c, m) => { if (!c) errs.push(m); };
const AR = /[\u0621-\u064A\u0660-\u0669]/;
const URDU_ONLY = /[ٹڈڑںےۓپچژگکیہھ]/;

L.forEach((t, i) => {
  need(t.order === i + 1, `${t.slug}: order ${t.order} should be ${i + 1}`);
  need(["quran", "juz", "msa"].includes(t.unit), `${t.slug}: unit`);
  need(isT(t.title) && isT(t.summary), `${t.slug}: title/summary`);
  need(t.concepts.length === 3, `${t.slug}: expected 3 concepts`);
  t.concepts.forEach((c) => {
    const w = `${t.slug}/${c.id}`;
    need(isT(c.name) && AR.test(c.ar) && c.translit, `${w}: name/ar/translit`);
    need(!URDU_ONLY.test(c.ar) && !URDU_ONLY.test(c.example.ar), `${w}: Urdu letters in Arabic text`);
    need(c.alts.length >= 4 && c.alts.every(isT), `${w}: alts`);
    need(c.example && AR.test(c.example.ar) && isT(c.example.mean), `${w}: example`);
    need(c.exampleAlts.length >= 2 && c.exampleAlts.every(isT), `${w}: exampleAlts`);
    need(c.points.every(isT) && isT(c.tip), `${w}: points/tip`);
    need(isT(c.q.prompt) && isT(c.q.right) && isT(c.q.wrong) && c.q.choices.length === 3 && c.q.answer >= 0 && c.q.answer < 3, `${w}: q`);
    c.q.choices.forEach((ch) => need(typeof ch === "string" || isT(ch), `${w}: q choice`));
    const urAll = [...c.alts, ...c.exampleAlts, c.tip, c.q.right, c.q.wrong].map((x) => x.ur).join(" ");
    for (const bad of ["میں سکھاتا", "میں سکھاتی", "میں بتاتا", "میں بتاتی", "میں دکھاتا", "میں دکھاتی", "میں لکھتا", "میں لکھتی"]) need(!urAll.includes(bad), `${w}: gendered first person "${bad}"`);
  });
  const b = t.board;
  need(b && isT(b.title) && b.segments.length >= 4, `${t.slug}: board`);
  b.segments.forEach((s, k) => need(typeof s.ar === "string" && AR.test(s.ar) && isT(s.say) && (typeof s.note === "string" || isT(s.note)) && !(k === 0 && s.ar.startsWith("\n")), `${t.slug}: seg ${k}`));
  const m = b.mistake;
  need(m && m.seg < b.segments.length && isT(m.why) && m.decoys.length === 2 && !m.decoys.includes(m.seg) && m.decoys.every((d) => d < b.segments.length), `${t.slug}: mistake`);
  if (m.field === "note") need(isT(m.wrong) && JSON.stringify(m.wrong) !== JSON.stringify(b.segments[m.seg].note), `${t.slug}: note-mistake must differ`);
  else need(typeof m.wrong === "string" && m.wrong !== b.segments[m.seg].ar, `${t.slug}: mistake must differ`);
  if (b.quran) need(m.field === "note", `${t.slug}: Quran text must never be altered by a mistake`);
  if (t.unit === "juz") need(b.quran === true, `${t.slug}: surah/tajweed boards are Quran boards`);
  need(t.drills.length === 5, `${t.slug}: 5 drills`);
  t.drills.forEach((d, k) => {
    need(isT(d.prompt), `${t.slug} drill ${k}: prompt`);
    if (d.type === "choose") need(d.choices.length === 3 && d.answer >= 0 && d.answer < 3, `${t.slug} drill ${k}: choose`);
    else if (d.type === "build") {
      need(d.answer.length >= 2 && d.show, `${t.slug} drill ${k}: build`);
      const pool = [...d.tiles];
      d.answer.forEach((a) => { const j = pool.indexOf(a); need(j >= 0, `${t.slug} drill ${k}: tile ${a} missing`); if (j >= 0) pool.splice(j, 1); });
      const strip = (s) => s.normalize("NFC").replace(/[ً-ْٰـ]/g, "").replace(/\s+/g, d.words ? " " : "");
      need(strip(d.answer.join(d.words ? " " : "")) === strip(d.show), `${t.slug} drill ${k}: show "${d.show}" ≠ answer`);
    } else errs.push(`${t.slug} drill ${k}: unknown type`);
  });
  need(t.hints.length >= 2 && t.hints.every(isT), `${t.slug}: hints`);
  need(t.cards.length >= 4 && t.cards.every((c) => AR.test(c.front) && isT(c.back)), `${t.slug}: cards`);
});

// The Quranic text of the new surahs must match the reference text exactly (letters and harakat).
const SURAHS = {
  kawthar: ["إِنَّا أَعْطَيْنَاكَ الْكَوْثَرَ", "فَصَلِّ لِرَبِّكَ وَانْحَرْ", "إِنَّ شَانِئَكَ هُوَ الْأَبْتَرُ"],
  ikhlas: ["قُلْ هُوَ اللّٰهُ أَحَدٌ", "اللّٰهُ الصَّمَدُ", "لَمْ يَلِدْ وَلَمْ يُولَدْ", "وَلَمْ يَكُنْ لَّهُ كُفُوًا أَحَدٌ"],
  falaq: ["قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ", "مِنْ شَرِّ مَا خَلَقَ", "وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ", "وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ", "وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ"],
  nas: ["قُلْ أَعُوذُ بِرَبِّ النَّاسِ", "مَلِكِ النَّاسِ", "إِلٰهِ النَّاسِ", "مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ", "الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ", "مِنَ الْجِنَّةِ وَالنَّاسِ"],
};
const allAyat = new Set(Object.values(SURAHS).flat());
for (const [slug, ayat] of Object.entries(SURAHS)) {
  const t = L.find((x) => x.slug === slug);
  const lines = t.board.segments.slice(1).map((s) => s.ar.replace(/^\n/, ""));
  need(JSON.stringify(lines) === JSON.stringify(ayat), `${slug}: board ayat differ from the reference text`);
}
// Every Quran board line elsewhere (tajweed boards) is one of those ayat, or the Bismillah.
for (const t of L.filter((x) => x.board.quran && !SURAHS[x.slug] && x.slug !== "fatiha")) {
  t.board.segments.forEach((s, k) => need(allAyat.has(s.ar.replace(/^\n/, "")), `${t.slug}: board line ${k} is not a reference ayah`));
}

// Placement: one question per topic, in course order.
need(P.length === L.length, "placement: one question per topic");
P.forEach((q, i) => { need(q.topic === L[i].slug, `placement ${i}: topic order`); need(isT(q.prompt) && q.choices.length === 3 && q.answer === 0, `placement ${i}`); });

// Gating: Unit 1 in order; Units 2 and 3 both open after Al-Fatiha.
const prog = (slugs) => slugs.map((slug) => ({ slug, status: "mastered" }));
let st = course.statusesFrom([]);
need(st.get("letters-1").status === "available" && st.get("letters-2").status === "locked" && st.get("kawthar").status === "locked" && st.get("greetings").status === "locked", "gating: fresh learner");
const unit1 = L.filter((t) => t.unit === "quran").map((t) => t.slug);
st = course.statusesFrom(prog(unit1));
need(st.get("kawthar").status === "available" && st.get("greetings").status === "available" && st.get("ikhlas").status === "locked", "gating: after Al-Fatiha both units open");
need(course.nextTopic(st).slug === "kawthar", "gating: next topic after Unit 1 is Al-Kawthar");

// Placement rules.
const all = (v) => Object.fromEntries(L.map((t) => [t.slug, v]));
let r = course.placementResult({ ...all(false), "letters-1": true, "letters-2": true });
need(r.start.slug === "letters-3" && r.testedOut.length === 2, "placement: stops at the first miss in Unit 1");
r = course.placementResult({ ...all(true), "letters-3": false });
need(r.start.slug === "letters-3" && r.testedOut.length === 2, "placement: Units 2/3 never tested out unless Unit 1 is known");
r = course.placementResult({ ...all(true), qalqala: false, pronouns: false });
need(r.start.slug === "qalqala" && r.testedOut.map((t) => t.slug).join() === [...unit1, "kawthar", "ikhlas", "greetings"].join(), "placement: each later unit tested out up to its own first miss", r.testedOut.map((t) => t.slug));
r = course.placementResult(all(true));
need(r.testedOut.length === L.length - 1 && r.start.slug === L[L.length - 1].slug, "placement: knew everything → still do the final topic");

const concepts = L.reduce((s, t) => s + t.concepts.length, 0);
console.log(`${L.length} topics (${["quran", "juz", "msa"].map((u) => L.filter((t) => t.unit === u).length).join(" + ")}), ${concepts} concepts, ${L.reduce((s, t) => s + t.drills.length, 0)} drills, ${L.reduce((s, t) => s + t.cards.length, 0)} cards`);
if (errs.length) { console.log("PROBLEMS:\n" + errs.join("\n")); process.exit(1); }
console.log("Course structure OK");
