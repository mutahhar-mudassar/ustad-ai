const jwt = require("jsonwebtoken");
const config = require("../config");
const { store } = require("../store");

// Wrap async route handlers so thrown errors reach the error handler.
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const requireAuth = ah(async (req, res, next) => {
  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "Please log in.");
  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch {
    throw new HttpError(401, "Your session has expired. Please log in again.");
  }
  const user = await store.db.users.findOne({ _id: payload.sub });
  if (!user) throw new HttpError(401, "Account not found.");
  req.user = user;
  next();
});

function str(value, { min = 0, max = 200, name = "field" } = {}) {
  if (typeof value !== "string") throw new HttpError(400, `${name} is required.`);
  const v = value.trim();
  if (v.length < min) throw new HttpError(400, `${name} must be at least ${min} characters.`);
  if (v.length > max) throw new HttpError(400, `${name} must be at most ${max} characters.`);
  return v;
}

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = err.status || (err.type === "entity.too.large" ? 413 : 500);
  if (status === 500) console.error(err);
  // Only unexpected errors are hidden; deliberate ones (4xx, 503 "not configured") explain themselves.
  res.status(status).json({ error: status === 500 ? "Something went wrong on our side." : err.message });
}

module.exports = { ah, HttpError, requireAuth, str, errorHandler };
