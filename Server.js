/* =========================================================
   Chintu Portfolio — server.js
   Serves the website and emails contact-form messages.
   ========================================================= */

require("dotenv").config();

const path = require("path");
const express = require("express");
const rateLimit = require("express-rate-limit");
const nodemailer = require("nodemailer");

const SMTP_USER = (process.env.SMTP_USER || "").trim();
// Google shows App Passwords in groups with spaces, so remove them
const SMTP_PASS = (process.env.SMTP_PASS || "").replace(/\s+/g, "");
const MAIL_TO = (process.env.MAIL_TO || "").trim();
const PORT = Number(process.env.PORT) || 3000;

if (!SMTP_USER || !SMTP_PASS || !MAIL_TO) {
  console.error("Missing SMTP_USER, SMTP_PASS or MAIL_TO. Copy .env.example to .env and fill all three.");
  process.exit(1);
}

const app = express();
app.set("trust proxy", 1); // correct visitor IP on Render, Railway and similar hosts
app.disable("x-powered-by");

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(express.json({ limit: "20kb" }));

// Serve the website (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname, "public"), { maxAge: "1h" }));

// Gmail SMTP
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: { user: SMTP_USER, pass: SMTP_PASS },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

// Check the email login at startup so problems show immediately
transporter
  .verify()
  .then(() => console.log("Email login OK. Messages will be delivered to " + MAIL_TO))
  .catch((err) =>
    console.error(
      "EMAIL LOGIN FAILED: " + err.message +
      "\nCheck SMTP_USER and SMTP_PASS (use a Gmail App Password with 2-Step Verification on)."
    )
  );

// Max 5 messages per 15 minutes per visitor, to block spam
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { ok: false, error: "Too many messages. Please try again in a few minutes." },
});

const clean = (value, max) => String(value || "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Health check (useful for hosting dashboards)
app.get("/health", (req, res) => res.json({ ok: true }));

app.post("/api/contact", contactLimiter, async (req, res) => {
  const body = req.body || {};

  // Hidden "website" field: real visitors leave it empty, bots fill it
  if (body.website) return res.json({ ok: true });

  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const subject = clean(body.subject, 150);
  const message = String(body.message || "").trim().slice(0, 4000);

  if (!name || !subject || !message || !emailPattern.test(email)) {
    return res.status(400).json({ ok: false, error: "Please fill in all fields with valid details." });
  }

  try {
    await transporter.sendMail({
      from: `"Portfolio Contact" <${SMTP_USER}>`,
      to: MAIL_TO,
      replyTo: `"${name.replace(/"/g, "")}" <${email}>`, // pressing Reply answers the visitor
      subject: `Portfolio: ${subject}`,
      text:
        `New message from your portfolio website\n\n` +
        `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}\n`,
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("Mail error:", err.message);
    res.status(500).json({ ok: false, error: "Could not send the message right now. Please try again shortly." });
  }
});

// Unknown API routes
app.use("/api", (req, res) => res.status(404).json({ ok: false, error: "Not found." }));

// Bad JSON and other errors
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed" || err.type === "entity.too.large") {
    return res.status(400).json({ ok: false, error: "Invalid request." });
  }
  console.error(err);
  res.status(500).json({ ok: false, error: "Server error." });
});

const server = app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));

// Clean shutdown on hosts that stop the app
process.on("SIGTERM", () => server.close(() => process.exit(0)));