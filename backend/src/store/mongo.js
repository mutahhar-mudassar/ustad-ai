// MongoDB store (MongoDB Atlas in production). Same API as the memory store.
// Documents use string _id values (UUIDs) so both stores behave identically.
const crypto = require("crypto");
const { MongoClient } = require("mongodb");

function wrap(col) {
  const strip = (doc) => doc; // documents already use string ids
  return {
    async findOne(query) {
      return strip(await col.findOne(query));
    },
    async find(query, { sort, limit } = {}) {
      let cursor = col.find(query);
      if (sort) cursor = cursor.sort(sort);
      if (limit) cursor = cursor.limit(limit);
      return cursor.toArray();
    },
    async count(query) {
      return col.countDocuments(query);
    },
    async insert(doc) {
      const row = { _id: crypto.randomUUID(), ...doc };
      await col.insertOne(row);
      return row;
    },
    async update(query, set) {
      return col.findOneAndUpdate(query, { $set: set }, { returnDocument: "after" });
    },
    async upsert(query, set) {
      return col.findOneAndUpdate(
        query,
        { $set: set, $setOnInsert: { _id: crypto.randomUUID() } },
        { upsert: true, returnDocument: "after" }
      );
    },
  };
}

async function connect(names, uri, dbName) {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  const collections = {};
  for (const name of names) collections[name] = wrap(db.collection(name));

  await Promise.all([
    db.collection("users").createIndex({ email: 1 }, { unique: true }),
    db.collection("users").createIndex({ xp: -1 }),
    db.collection("users").createIndex({ phone: 1 }, { sparse: true }),
    db.collection("progress").createIndex({ userId: 1, slug: 1 }, { unique: true }),
    db.collection("cards").createIndex({ userId: 1, dueDate: 1 }),
    db.collection("attempts").createIndex({ userId: 1, slug: 1 }),
    db.collection("activity").createIndex({ userId: 1, date: 1 }),
    db.collection("certificates").createIndex({ code: 1 }, { unique: true }),
    db.collection("certificates").createIndex({ userId: 1, unit: 1 }, { unique: true }),
    db.collection("quizzes").createIndex({ userId: 1, day: 1 }),
  ]);
  return { kind: "mongo", collections, client };
}

module.exports = { connect };
