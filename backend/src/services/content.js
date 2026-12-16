const LESSONS = require("../data/lessons").slice().sort((a, b) => a.order - b.order);

const bySlug = new Map(LESSONS.map((t) => [t.slug, t]));

function getTopic(slug) {
  return bySlug.get(slug) || null;
}

function getConcept(slug, conceptId) {
  const topic = getTopic(slug);
  return topic ? topic.concepts.find((c) => c.id === conceptId) || null : null;
}

// Card ids are stable strings: "<slug>:<index>"
function getCard(cardId) {
  const [slug, idx] = String(cardId).split(":");
  const topic = getTopic(slug);
  const card = topic && topic.cards[Number(idx)];
  return card ? { ...card, slug, topicTitle: topic.title } : null;
}

module.exports = { LESSONS, getTopic, getConcept, getCard };
