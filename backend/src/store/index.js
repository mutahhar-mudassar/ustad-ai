const config = require("../config");

const NAMES = ["users", "progress", "cards", "attempts", "activity", "support", "certificates", "quizzes"];
const store = { kind: null, db: null };

async function initStore() {
  if (config.mongoUri) {
    const mongo = require("./mongo");
    const conn = await mongo.connect(NAMES, config.mongoUri, config.dbName);
    store.kind = conn.kind;
    store.db = conn.collections;
    store.client = conn.client;
  } else {
    const memory = require("./memory");
    const conn = await memory.connect(NAMES, config.dataFile);
    store.kind = conn.kind;
    store.db = conn.collections;
  }
  return store;
}

module.exports = { store, initStore };
