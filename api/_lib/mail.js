/**
 * Optional email alerts. Nothing is sent unless these are set in Vercel → Settings →
 * Environment Variables:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS   (e.g. Gmail: smtp.gmail.com, 465, the
 *                                                 address, and a Google "app password")
 *   MAIL_FROM            sender shown on alerts (defaults to SMTP_USER)
 *   NOTIFY_PRAYER_TO     who receives new prayer requests (comma-separated)
 *   NOTIFY_REGISTER_TO   who receives new registrations (comma-separated)
 * A failed email never blocks the form: the entry is already saved.
 */
let transport = null;

function smtpReady() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function notify(to, subject, text) {
  if (!to || !smtpReady()) return false;
  try {
    if (!transport) {
      const nodemailer = require('nodemailer');
      const port = Number(process.env.SMTP_PORT || 465);
      transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    }
    await transport.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text });
    return true;
  } catch (e) {
    console.error('email alert failed:', e.message);
    return false;
  }
}

module.exports = { notify };
