const express = require("express");
const cors = require("cors");

const defaultOrigins = [
  "https://yosephkiros.com",
  "https://www.yosephkiros.com",
  "https://portfolio-frontend-mxqp.onrender.com",
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://172.16.104.223:5173",
  "http://172.16.104.223:5174",
];

function createApp({
  env = process.env,
  fetchImpl = fetch,
  logger = console,
} = {}) {
  const app = express();
  const origins = new Set(
    env.CONTACT_ALLOWED_ORIGINS
      ? env.CONTACT_ALLOWED_ORIGINS.split(",")
          .map((origin) => origin.trim())
          .filter(Boolean)
      : defaultOrigins,
  );
  const ready = Boolean(
    env.RESEND_API_KEY?.trim() && env.CONTACT_FROM_EMAIL?.trim(),
  );
  const attempts = new Map();
  app.set("trust proxy", 1);
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (req.get("Origin") && !origins.has(req.get("Origin"))) {
      return res.status(403).json({
        success: false,
        code: "ORIGIN_NOT_ALLOWED",
        error: "This website is not allowed to send messages.",
      });
    }
    next();
  });
  app.use(
    cors({
      origin: [...origins],
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Idempotency-Key"],
    }),
  );
  app.use(express.json({ limit: "16kb" }));

  app.get("/", (req, res) =>
    res.json({ status: "ok", service: "portfolio-contact" }),
  );
  app.get("/health", (req, res) =>
    res.status(ready ? 200 : 503).json({
      status: ready ? "ready" : "unconfigured",
      emailProvider: "resend",
    }),
  );

  app.post("/send", async (req, res) => {
    const { name, email, message } = req.body || {};
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      name.trim().length > 120 ||
      /[\r\n]/.test(name) ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !message.trim() ||
      message.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        code: "INVALID_INPUT",
        error: "Enter a valid name, email address, and message.",
      });
    }
    const idempotencyKey = req.get("Idempotency-Key");
    if (idempotencyKey && !/^[a-zA-Z0-9_-]{16,128}$/.test(idempotencyKey)) {
      return res.status(400).json({
        success: false,
        code: "INVALID_INPUT",
        error: "Invalid message reference. Refresh this page and try again.",
      });
    }
    if (!ready) {
      return res.status(503).json({
        success: false,
        code: "EMAIL_NOT_CONFIGURED",
        error:
          "The contact service is not configured yet. Please email yosephkiros@outlook.com directly.",
      });
    }
    const now = Date.now();
    for (const [ip, attempt] of attempts)
      if (attempt.expires <= now) attempts.delete(ip);
    const attempt = attempts.get(req.ip) || {
      count: 0,
      expires: now + 15 * 60 * 1000,
    };
    if (
      attempt.count >= 5 ||
      (!attempts.has(req.ip) && attempts.size >= 10000)
    ) {
      res.set(
        "Retry-After",
        String(Math.max(1, Math.ceil((attempt.expires - now) / 1000))),
      );
      return res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        error:
          "Too many messages. Please wait 15 minutes or email me directly.",
      });
    }
    attempt.count++;
    attempts.set(req.ip, attempt);
    try {
      const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY.trim()}`,
          "Content-Type": "application/json",
          ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
        },
        body: JSON.stringify({
          from: env.CONTACT_FROM_EMAIL.trim(),
          to: [env.CONTACT_TO_EMAIL?.trim() || "yosephkiros@outlook.com"],
          reply_to: email.trim(),
          subject: `Portfolio message from ${name.trim()}`,
          text: `From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`,
        }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.id) {
        logger.error("Contact email rejected by Resend", {
          status: response.status,
          code: result?.name || "invalid_response",
          message:
            typeof result?.message === "string"
              ? result.message
                  .split(env.RESEND_API_KEY.trim())
                  .join("[redacted]")
                  .slice(0, 500)
              : "Resend did not return an email ID.",
        });
        return res.status(502).json({
          success: false,
          code: "DELIVERY_FAILED",
          error:
            "The email service could not accept your message. Please try again or email me directly.",
        });
      }
      return res.json({
        success: true,
        message: "Your message was accepted for delivery.",
      });
    } catch (error) {
      logger.error("Contact email request failed", { name: error.name });
      return res.status(502).json({
        success: false,
        code: "DELIVERY_UNCONFIRMED",
        error:
          "We could not confirm delivery. Please retry with the same message or email me directly.",
      });
    }
  });

  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status =
      error.type === "entity.too.large"
        ? 413
        : error.type === "entity.parse.failed"
          ? 400
          : 500;
    res.status(status).json({
      success: false,
      code: "REQUEST_FAILED",
      error:
        status === 413
          ? "Your message is too large."
          : "The request could not be processed. Please try again.",
    });
  });
  return app;
}

if (require.main === module) {
  require("dotenv").config();
  const port = process.env.PORT || 5000;
  const app = createApp();
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_FROM_EMAIL) {
    console.warn(
      "Contact email is disabled: set RESEND_API_KEY and CONTACT_FROM_EMAIL in Render.",
    );
  }
  app.listen(port, "0.0.0.0", () =>
    console.log(`Portfolio contact API listening on port ${port}`),
  );
}

module.exports = { createApp };
