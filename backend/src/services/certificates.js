// Unit certificates. When every topic in a unit counts as done, the learner gets a certificate with a public
// verification code (UA-XXXX-XXXX), an email (Brevo) and — if they opted in — a WhatsApp message (n8n → WAHA).
// A topic counts when it was studied in a lesson, or tested out in the placement test AND its practice drills passed.
const crypto = require("crypto");
const config = require("../config");
const { store } = require("../store");
const { LESSONS } = require("./content");
const course = require("./course");
const events = require("./events");
const mailer = require("./mailer");
const { M } = require("./messages");

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I, so codes are easy to read out
function newCode() {
  const b = crypto.randomBytes(8);
  const s = [...b].map((x) => ALPHABET[x % 32]).join("");
  return `UA-${s.slice(0, 4)}-${s.slice(4)}`;
}
const CODE_RE = /^UA-[A-Z2-9]{4}-[A-Z2-9]{4}$/;

const counts = (p) => p?.status === "mastered" && (!p.placed || p.exercisePassed);
const certUrl = (code) => `${config.appUrl.replace(/\/$/, "")}/#/certificate/${code}`;

async function unitProgress(userId) {
  const rows = await store.db.progress.find({ userId });
  const by = new Map(rows.map((r) => [r.slug, r]));
  return course.UNITS.map((u) => {
    const topics = LESSONS.filter((t) => t.unit === u.id);
    const done = topics.filter((t) => counts(by.get(t.slug)));
    const needPractice = topics.filter((t) => { const p = by.get(t.slug); return p?.status === "mastered" && p.placed && !p.exercisePassed; })
      .map((t) => ({ slug: t.slug, title: t.title }));
    const avgMastery = done.length ? Math.round(done.reduce((s, t) => s + (by.get(t.slug).masteryScore || 0), 0) / done.length) : 0;
    return { unit: u.id, title: u.title, total: topics.length, done: done.length, eligible: done.length === topics.length, needPractice, avgMastery };
  });
}

function publicCert(c) {
  return { code: c.code, unit: c.unit, unitTitle: course.unitOf(c.unit)?.title || null, name: c.name, teacher: c.teacher,
    topics: c.topics, avgMastery: c.avgMastery, issuedAt: c.issuedAt, url: certUrl(c.code) };
}

// Issue every certificate the learner has earned but not yet received. Safe to call often.
async function issueEarned(user) {
  const issued = [];
  for (const up of await unitProgress(user._id)) {
    if (!up.eligible || (await store.db.certificates.findOne({ userId: user._id, unit: up.unit }))) continue;
    let code = newCode();
    while (await store.db.certificates.findOne({ code })) code = newCode();
    let cert;
    try {
      cert = await store.db.certificates.insert({ code, userId: user._id, unit: up.unit, name: user.name, teacher: user.teacher || "ustad",
        topics: up.total, avgMastery: up.avgMastery, issuedAt: Date.now() });
    } catch (err) {
      if (err.code === 11000) continue; // issued by a parallel request
      throw err;
    }
    const pc = publicCert(cert);
    issued.push(pc);
    const mail = mailer.templates.certificate(user, pc);
    mailer.send({ to: user.email, name: user.name, subject: mail.subject, html: mail.html }).catch(() => {});
    const ud = events.userData(user);
    events.emit("certificate.issued", { user: ud, certificate: pc, wa: events.wa(ud, M.certificate(ud, pc)) });
  }
  return issued;
}

async function forUser(user) {
  await issueEarned(user); // backfill for learners who finished a unit before certificates existed
  const certs = await store.db.certificates.find({ userId: user._id });
  return (await unitProgress(user._id)).map((up) => {
    const c = certs.find((x) => x.unit === up.unit);
    return { ...up, certificate: c ? publicCert(c) : null };
  });
}

async function verify(code) {
  const c = String(code || "").toUpperCase();
  if (!CODE_RE.test(c)) return null;
  const cert = await store.db.certificates.findOne({ code: c });
  return cert ? publicCert(cert) : null;
}

module.exports = { issueEarned, forUser, verify, unitProgress, CODE_RE };
