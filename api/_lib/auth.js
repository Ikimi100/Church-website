/**
 * Admin sign-in for /admin.html. Set ADMIN_PASSWORD in Vercel → Settings →
 * Environment Variables. Tokens are signed (no server memory needed) and last 8 hours.
 */
const crypto = require('crypto');

const TTL_MS = 8 * 60 * 60 * 1000;
const secret = () => process.env.SESSION_SECRET || ('mr-admin|' + (process.env.ADMIN_PASSWORD || ''));

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function sign(exp) { return crypto.createHmac('sha256', secret()).update(String(exp)).digest('base64url'); }

function makeToken() {
  const exp = Date.now() + TTL_MS;
  return exp + '.' + sign(exp);
}

function verify(req) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}

module.exports = { makeToken, verify, safeEqual, TTL_MS };
