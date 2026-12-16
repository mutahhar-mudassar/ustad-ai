// Course structure rules shared by the routes: which topics are open, and what a placement test tests out.
// Unit 1 (Quranic reading) comes first. Once Al-Fatiha is mastered, Unit 2 (short surahs + tajweed) and Unit 3
// (Modern Standard Arabic) BOTH open, so students can follow either path. Inside a unit, topics open one by one.
// frontend/js/demo/server.js mirrors these rules for the in-browser demo.
const { LESSONS } = require("./content");

const UNITS = [
  { id: "quran", title: { en: "Quranic reading", ur: "قرآن پڑھنا", ar: "قِرَاءَةُ الْقُرْآنِ" } },
  { id: "juz", title: { en: "Short surahs and tajweed", ur: "چھوٹی سورتیں اور تجوید", ar: "قِصَارُ السُّوَرِ وَالتَّجْوِيدُ" } },
  { id: "msa", title: { en: "Modern Standard Arabic", ur: "جدید فصیح عربی", ar: "اَلْعَرَبِيَّةُ الْفُصْحَى" } },
];
const UNIT_GATE = { juz: "fatiha", msa: "fatiha" }; // a unit's first topic opens when this topic is mastered

// prereq[slug] = the topic that must be mastered first (null = always open)
const PREREQ = {};
for (const u of UNITS) {
  const topics = LESSONS.filter((t) => t.unit === u.id);
  topics.forEach((t, i) => { PREREQ[t.slug] = i === 0 ? UNIT_GATE[u.id] || null : topics[i - 1].slug; });
}

// rows: the learner's progress documents. Returns Map(slug → { status, progress }).
function statusesFrom(rows) {
  const bySlug = new Map(rows.map((r) => [r.slug, r]));
  const mastered = (slug) => bySlug.get(slug)?.status === "mastered";
  const out = new Map();
  for (const t of LESSONS) {
    const p = bySlug.get(t.slug) || null;
    const pre = PREREQ[t.slug];
    out.set(t.slug, { status: mastered(t.slug) ? "mastered" : !pre || mastered(pre) ? "available" : "locked", progress: p });
  }
  return out;
}

// The next topic to study: the first open one in course order (Unit 2 before Unit 3 when both are open).
const nextTopic = (statuses) => LESSONS.find((t) => statuses.get(t.slug).status === "available") || null;

// Placement: a topic is "known" when its question is right AND its prerequisite is known (or it has none).
// correctBySlug: { slug: boolean }. Returns the topics tested out and where to start.
function placementResult(correctBySlug) {
  const known = new Set();
  for (const t of LESSONS) {
    const pre = PREREQ[t.slug];
    if (correctBySlug[t.slug] && (!pre || known.has(pre))) known.add(t.slug);
  }
  if (known.size === LESSONS.length) known.delete(LESSONS[LESSONS.length - 1].slug); // knew it all: still do the final topic
  const testedOut = LESSONS.filter((t) => known.has(t.slug));
  const start = LESSONS.find((t) => !known.has(t.slug));
  return { testedOut, start };
}

const unitOf = (id) => UNITS.find((u) => u.id === id) || null;

module.exports = { UNITS, PREREQ, statusesFrom, nextTopic, placementResult, unitOf };
