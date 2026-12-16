// In-memory document store with the same small API as the MongoDB store.
// Used automatically when MONGODB_URI is not set (local development, tests, demos).
// Set DATA_FILE to keep data between restarts.
const fs = require("fs");
const crypto = require("crypto");

function matches(doc, query) {
  return Object.entries(query || {}).every(([key, cond]) => {
    const value = doc[key];
    if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
      return Object.entries(cond).every(([op, arg]) => {
        if (op === "$lte") return value <= arg;
        if (op === "$gte") return value >= arg;
        if (op === "$lt") return value < arg;
        if (op === "$gt") return value > arg;
        if (op === "$ne") return value !== arg;
        if (op === "$in") return arg.includes(value);
        throw new Error(`Unsupported operator ${op}`);
      });
    }
    return value === cond;
  });
}

const clone = (d) => (d ? JSON.parse(JSON.stringify(d)) : d);

function createCollection(rows, persist) {
  return {
    async findOne(query) {
      return clone(rows.find((d) => matches(d, query)) || null);
    },
    async find(query, { sort, limit } = {}) {
      let out = rows.filter((d) => matches(d, query));
      if (sort) {
        const [[field, dir]] = Object.entries(sort);
        out = out.slice().sort((a, b) => (a[field] > b[field] ? dir : a[field] < b[field] ? -dir : 0));
      }
      if (limit) out = out.slice(0, limit);
      return clone(out);
    },
    async count(query) {
      return rows.filter((d) => matches(d, query)).length;
    },
    async insert(doc) {
      const row = { _id: crypto.randomUUID(), ...clone(doc) };
      rows.push(row);
      persist();
      return clone(row);
    },
    async update(query, set) {
      const row = rows.find((d) => matches(d, query));
      if (!row) return null;
      Object.assign(row, clone(set));
      persist();
      return clone(row);
    },
    async upsert(query, set) {
      const row = rows.find((d) => matches(d, query));
      if (row) {
        Object.assign(row, clone(set));
        persist();
        return clone(row);
      }
      return this.insert({ ...query, ...set });
    },
  };
}

async function connect(names, dataFile) {
  let data = {};
  if (dataFile && fs.existsSync(dataFile)) data = JSON.parse(fs.readFileSync(dataFile, "utf8"));
  let timer = null;
  const persist = () => {
    if (!dataFile) return;
    clearTimeout(timer);
    timer = setTimeout(() => fs.writeFileSync(dataFile, JSON.stringify(data)), 200);
  };
  const collections = {};
  for (const name of names) {
    data[name] = data[name] || [];
    collections[name] = createCollection(data[name], persist);
  }
  return { kind: "memory", collections };
}

module.exports = { connect, matches };
