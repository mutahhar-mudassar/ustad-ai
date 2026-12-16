// SM-2 style spaced repetition.
const QUALITY = { again: 1, hard: 3, good: 4, easy: 5 };
const DAY = 24 * 60 * 60 * 1000;

function review(card, rating, now = Date.now()) {
  const q = QUALITY[rating];
  if (q === undefined) throw new Error("rating must be again, hard, good or easy");
  let { easeFactor = 2.5, intervalDays = 0, repetitions = 0 } = card;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 0; // show again soon (same session)
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.round(intervalDays * easeFactor);
  }
  easeFactor = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const dueDate = q < 3 ? now + 60 * 1000 : now + intervalDays * DAY;
  return { easeFactor: Number(easeFactor.toFixed(2)), intervalDays, repetitions, dueDate, lastReviewed: now };
}

module.exports = { review, QUALITY };
