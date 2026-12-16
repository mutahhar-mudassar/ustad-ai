// Core API: auth with learner settings, the Arabic course, unit gating, placement test, drills, flashcards, stats,
// letter tracing and unit certificates.
const { createRequire } = await import('node:module');
const require = createRequire(import.meta.url);
const { initStore } = require('../src/store');
const { createApp } = require('../src/app');
await initStore();
const server = createApp().listen(0);
await new Promise((r) => server.once('listening', r));
const B = `http://127.0.0.1:${server.address().port}/api`; let T = null; let fails = 0;
const call = async (m, p, body, tok = T) => { const r = await fetch(B + p, { method: m, headers: { 'content-type': 'application/json', ...(tok ? { authorization: 'Bearer ' + tok } : {}) }, body: body ? JSON.stringify(body) : undefined }); let j = null; try { j = await r.json() } catch { }; return { s: r.status, j } };
const check = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!cond) fails++; };

let r = await call('GET', '/health'); check('health', r.s === 200 && r.j.store === 'memory' && r.j.support.helpForm, JSON.stringify(r.j.features));
r = await call('POST', '/auth/register', { name: 'Abdul Rehman', email: 'abdul@test.com', password: 'secret123', phone: '0300 1234567', whatsappOptIn: true, uiLang: 'ur', explainLang: 'ur', teacher: 'ustadha' });
check('register with phone, languages and teacher', r.s === 201 && r.j.user.phone === '923001234567' && r.j.user.whatsappOptIn && r.j.user.uiLang === 'ur' && r.j.user.teacher === 'ustadha', JSON.stringify(r.j.user && { p: r.j.user.phone, l: r.j.user.uiLang }));
T = r.j.token; const vlink = r.j.devLink;
r = await call('POST', '/auth/register', { name: 'Sara', email: 'sara1@test.com', password: 'secret123', phone: '+92 300 1234567' }); check('same WhatsApp number twice 409', r.s === 409, r.j.error);
r = await call('POST', '/auth/register', { name: 'Sara', email: 'sara2@test.com', password: 'secret123', phone: '12345' }); check('bad phone 400', r.s === 400, r.j.error);
r = await call('POST', '/auth/register', { name: 'Sara', email: 'sara3@test.com', password: 'secret123', whatsappOptIn: true }); check('WhatsApp opt-in needs a number', r.s === 400);
r = await call('POST', '/auth/register', { name: 'Sara', email: 'sara4@test.com', password: 'secret123', uiLang: 'fr' }); check('unknown language 400', r.s === 400);
r = await call('POST', '/auth/register', { name: 'Abdul', email: 'abdul@test.com', password: 'secret123' }); check('duplicate email 409', r.s === 409);
r = await call('POST', '/auth/login', { email: 'abdul@test.com', password: 'secret123' }); check('login', r.s === 200 && r.j.token && r.j.user.teacher === 'ustadha');
r = await call('GET', '/auth/verify/' + vlink.split('token=')[1]); check('verify email', r.s === 200);

r = await call('GET', '/lessons'); check('18 topics: Quran reading, short surahs + tajweed, then MSA, gated', r.j.length === 18 && r.j[0].status === 'available' && r.j[1].status === 'locked' && r.j[0].unit === 'quran' && r.j[9].unit === 'juz' && r.j[9].slug === 'kawthar' && r.j[17].unit === 'msa' && r.j[0].title.ur, r.j.map(t => t.slug).join(','));
r = await call('GET', '/lessons/kawthar'); check('Unit 2 locked until Unit 1 is done (clear message)', r.s === 403 && /Unit 1/.test(r.j.error));
r = await call('GET', '/lessons/letters-2'); check('locked topic 403', r.s === 403);
r = await call('GET', '/lessons/letters-1'); check('lesson has bilingual concepts, board and drills', r.s === 200 && r.j.concepts.length === 3 && r.j.concepts[0].alts[0].ur && r.j.board.segments.length === 7 && r.j.drills.length === 5 && r.j.next === 'letters-2');

// placement test: answer the first 4 correctly, then "I don't know"
r = await call('GET', '/lessons/placement/test'); check('placement test: 18 questions, choices shuffled, no answers sent', r.j.questions.length === 18 && !('answer' in r.j.questions[0]) && r.j.done === false);
const Q = require('../src/data/placement.js');
const correctPos = r.j.questions.map((q, i) => q.choices.findIndex(c => JSON.stringify(c) === JSON.stringify(Q[i].choices[Q[i].answer])));
check('correct answer is not always first', correctPos.some(p => p !== 0), correctPos.join(''));
const answers = correctPos.map((p, i) => (i < 4 ? p : -1));
r = await call('POST', '/lessons/placement/test', { answers }); check('placement: start at topic 5 (joining), +30 XP, head-start badge', r.s === 200 && r.j.start.slug === 'joining' && r.j.placement.testedOut === 4 && r.j.xpGained === 30 && r.j.newBadges.some(b => b.code === 'head-start'), `${r.j.start?.slug} ${r.j.newBadges?.map(b => b.code)}`);
r = await call('POST', '/lessons/placement/test', { answers: [1] }); check('placement needs all answers', r.s === 400);
r = await call('GET', '/lessons'); check('tested-out topics show as mastered (placed), next is open', r.j.slice(0, 4).every(t => t.status === 'mastered' && t.placed) && r.j[4].status === 'available' && r.j[5].status === 'locked');
r = await call('GET', '/flashcards/due'); check('tested-out topics add their flashcards', r.j.deckSize === 16, String(r.j.deckSize));
r = await call('POST', '/lessons/placement/test', { answers: correctPos.map(() => -1) }); check('retaking never removes progress', r.j.start.slug === 'letters-1' && r.j.xpGained === 0);
r = await call('GET', '/lessons'); check('…topics still mastered after a worse retake', r.j[3].status === 'mastered');

r = await call('POST', '/lessons/joining/complete', { firstTry: 3, profile: 'fast' }); check('complete lesson: 100 + 3×20', r.s === 200 && r.j.xpGained === 160 && r.j.perfect, `xp=${r.j.xpGained} badges=${r.j.newBadges?.map(b => b.code)}`);
check('badge names come in 3 languages', r.j.newBadges.every(b => b.name.en && b.name.ur && b.name.ar));
r = await call('GET', '/lessons'); check('next unlocked after mastering', r.j[5].status === 'available');
r = await call('POST', '/exercises/joining/submit', { passed: true, testsPassed: 5 }); check('drills pass +50, practice-pro badge', r.j.xpGained === 50 && r.j.firstPass && r.j.newBadges.some(b => b.code === 'practice-pro'));
r = await call('POST', '/exercises/joining/submit', { passed: true, testsPassed: 4 }); check('partial drills do not pass', r.j.passed === false);
r = await call('POST', '/exercises/fatiha/submit', { passed: true, testsPassed: 5 }); check('drills on locked topic 403', r.s === 403);
r = await call('GET', '/flashcards/due'); check('flashcards include Arabic front + bilingual back', r.j.due[0].front && r.j.due[0].back.ur); const cid = r.j.due[0].id;
r = await call('POST', '/flashcards/' + cid + '/review', { rating: 'good' }); check('review card', r.s === 200 && r.j.card.intervalDays === 1 && r.j.xpGained === 5);
r = await call('POST', '/tutor/chat', { slug: 'joining', conceptId: 'forms', message: 'samajh nahi aaya' }); check('tutor chat offline, in Urdu', r.s === 200 && r.j.source === 'offline' && /[؀-ۿ]/.test(r.j.reply), r.j.reply.slice(0, 40));
r = await call('POST', '/tutor/chat', { slug: 'joining', conceptId: 'forms', message: 'hi', lang: 'en' }); check('tutor chat offline, English on request', /Good question/.test(r.j.reply));
r = await call('POST', '/tutor/hint', { slug: 'joining', drill: 0, attempt: 1 }); check('drill hint offline (Urdu)', r.j.text && /[؀-ۿ]/.test(r.j.text));
r = await call('POST', '/tutor/check', { slug: 'joining', text: 'یہ کتاب ہے' }); check('writing check catches Urdu letters', r.j.source === 'offline' && r.j.corrected === 'يه كتاب هے'.replace('هے','هي') && r.j.comments.some(c => c.kind === 'issue'), r.j.corrected);
r = await call('POST', '/tutor/check', { slug: 'joining', text: 'هٰذَا كِتَابٌ', lang: 'en' }); check('correct Arabic gets a "good"', r.j.comments[0].kind === 'good' && r.j.corrected === null);
r = await call('GET', '/stats'); check('stats', r.s === 200 && r.j.mastered === 5 && r.j.badges.length === 13 && r.j.traced === 0 && r.j.certificates === 0 && r.j.recent[0].reason.ur, `mastered=${r.j.mastered} badges=${r.j.badges.length}`);
r = await call('PATCH', '/me', { uiLang: 'ar', teacher: 'ustad', name: 'Abdulrehman' }); check('update settings', r.j.uiLang === 'ar' && r.j.teacher === 'ustad' && r.j.name === 'Abdulrehman');
r = await call('PATCH', '/me', { phone: '' }); check('cannot remove number while WhatsApp is on', r.s === 400);
r = await call('PATCH', '/me', { whatsappOptIn: false, phone: '' }); check('turn WhatsApp off and remove number', r.j.whatsappOptIn === false && r.j.phone === null);
await call('POST', '/auth/register', { name: 'Sara', email: 'sara@test.com', password: 'secret123' });
r = await call('GET', '/leaderboard'); check('leaderboard', r.j.top.length === 2 && r.j.top[0].isMe && r.j.me.rank === 1);
r = await call('POST', '/auth/forgot', { email: 'abdul@test.com' }); check('forgot', r.s === 200 && r.j.devLink); const rt = r.j.devLink.split('token=')[1];
r = await call('POST', '/auth/reset', { token: rt, password: 'newpass123' }); check('reset', r.s === 200);
r = await call('POST', '/auth/reset', { token: rt, password: 'again1234' }); check('reset token single-use', r.s === 400);
const fd = new FormData(); fd.append('avatar', new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' }), 'a.png');
let ar = await fetch(B + '/me/avatar', { method: 'POST', headers: { authorization: 'Bearer ' + T }, body: fd }); check('avatar without cloudinary 503', ar.status === 503);
r = await call('GET', '/admin/whatsapp/reminders'); check('admin WhatsApp list forbidden without key', r.s === 403);
r = await call('GET', '/admin/whatsapp/quiz'); check('admin quiz list forbidden without key', r.s === 403);

// ---- letter tracing
r = await call('POST', '/trace', { letter: 'ب', score: 74 }); check('trace: first 2-star letter +3 XP', r.s === 200 && r.j.xpGained === 3 && r.j.traced['ب'] === 74);
r = await call('POST', '/trace', { letter: 'ب', score: 91 }); check('trace: better score kept, no XP twice', r.j.xpGained === 0 && r.j.best === 91);
r = await call('POST', '/trace', { letter: 'ب', score: 40 }); check('trace: worse score never lowers the best', r.j.best === 91);
r = await call('POST', '/trace', { letter: 'پ', score: 90 }); check('trace: Urdu-only letter rejected', r.s === 400);
const LET = [...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
for (const l of LET) r = await call('POST', '/trace', { letter: l, score: 80 });
check('trace: all 28 letters → Khattat badge', (await call('GET', '/stats')).j.badges.find(b => b.code === 'khattat').earned && (await call('GET', '/trace')).j.traced['ي'] === 80);

// ---- certificates (a second student who tests out of everything in the placement test)
r = await call('POST', '/auth/register', { name: 'Maryam Siddiqui', email: 'maryam@test.com', password: 'secret123' }, null); const TM = r.j.token;
r = await call('GET', '/lessons/placement/test', null, TM);
const pos2 = r.j.questions.map((q, i) => q.choices.findIndex(c => JSON.stringify(c) === JSON.stringify(Q[i].choices[Q[i].answer])));
r = await call('POST', '/lessons/placement/test', { answers: pos2 }, TM); check('placement all right: 17 tested out, start at the final topic', r.j.placement.testedOut === 17 && r.j.start.slug === 'sentences-numbers', r.j.start?.slug);
r = await call('GET', '/lessons', null, TM); check('after Unit 1, Units 2 and 3 are open (tested out here)', r.j.find(t => t.slug === 'kawthar').status === 'mastered' && r.j.find(t => t.slug === 'greetings').placed);
r = await call('GET', '/certificates', null, TM); const q0 = r.j.units[0];
check('certificates: tested-out topics need their drills first', r.j.units.length === 3 && q0.unit === 'quran' && q0.done === 0 && q0.needPractice.length === 9 && !q0.certificate, JSON.stringify({ done: q0.done, np: q0.needPractice.length }));
const unit1 = ['letters-1', 'letters-2', 'letters-3', 'letters-4', 'joining', 'harakat', 'sukoon-shadda', 'tanween-madd', 'fatiha'];
for (const sl of unit1.slice(0, 8)) await call('POST', `/exercises/${sl}/submit`, { passed: true, testsPassed: 5 }, TM);
r = await call('POST', '/exercises/fatiha/submit', { passed: true, testsPassed: 5 }, TM);
const cert = r.j.newCertificates?.[0];
check('passing the last drills of Unit 1 issues its certificate', cert && cert.unit === 'quran' && /^UA-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(cert.code) && cert.unitTitle.ur && cert.name === 'Maryam Siddiqui' && cert.url.includes('#/certificate/' + cert.code), JSON.stringify(cert));
r = await call('POST', '/exercises/fatiha/submit', { passed: true, testsPassed: 5 }, TM); check('…only once', r.j.newCertificates.length === 0);
r = await call('GET', '/certificates/' + cert.code, null, null); check('anyone can verify a certificate code (no login)', r.s === 200 && r.j.valid && r.j.name === 'Maryam Siddiqui' && r.j.topics === 9);
r = await call('GET', '/certificates/' + cert.code.toLowerCase(), null, null); check('…code is case-insensitive', r.s === 200);
r = await call('GET', '/certificates/UA-ZZZZ-ZZZZ', null, null); check('unknown code 404', r.s === 404);
r = await call('GET', '/certificates/<script>', null, null); check('malformed code 404', r.s === 404);
r = await call('GET', '/certificates', null, TM); check('certificate shows in the list', r.j.units[0].certificate?.code === cert.code && !r.j.units[1].certificate);
r = await call('GET', '/stats', null, TM); check('stats count certificates', r.j.certificates === 1);
r = await call('GET', '/certificates', null, null); check('certificate list needs login', r.s === 401);
r = await call('GET', '/nope'); check('api 404', r.s === 404);
console.log(fails ? `\n${fails} FAILED` : '\nALL API TESTS PASSED');
server.close();
process.exit(fails ? 1 : 0);
