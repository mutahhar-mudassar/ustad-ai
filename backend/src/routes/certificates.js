// Certificates: the learner's units (progress + certificate), and a public page anyone can use to verify a code.
const router = require("express").Router();
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const { ah, HttpError, requireAuth } = require("../middleware");
const certificates = require("../services/certificates");

router.get("/", requireAuth, ah(async (req, res) => res.json({ units: await certificates.forUser(req.user) })));

const verifyLimiter = rateLimit({ windowMs: 10 * 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip), message: { error: "Too many checks — try again in a few minutes." } });

router.get("/:code", verifyLimiter, ah(async (req, res) => {
  const cert = await certificates.verify(req.params.code);
  if (!cert) throw new HttpError(404, "No certificate with this code. Check it and try again.");
  res.json({ valid: true, ...cert });
}));

module.exports = router;
