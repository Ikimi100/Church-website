/** Small helpers shared by the /api functions. */
const crypto = require('crypto');

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

/** Parsed JSON body (Vercel usually parses it already; this also works locally). */
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return null; } }
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > 100 * 1024) return null; // 100 KB is far more than any form needs
    chunks.push(c);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch (e) { return null; }
}

function ipHash(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const salt = process.env.IP_SALT || process.env.ADMIN_PASSWORD || 'messianic-realities';
  return crypto.createHash('sha256').update(ip + '|' + salt).digest('hex').slice(0, 24);
}

/** Only accept form posts that come from this website. */
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin fetches from some browsers omit it
  try { return new URL(origin).host === req.headers.host; } catch (e) { return false; }
}

const clean = (v, max) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, max);
const isEmail = (s) => typeof s === 'string' && s.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

/** Shared start for public form endpoints. Returns the body, or null after replying. */
async function acceptForm(req, res, db) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); send(res, 405, { error: 'Method not allowed' }); return null; }
  if (!sameOrigin(req)) { send(res, 403, { error: 'Not allowed' }); return null; }
  if (!db.configured()) { send(res, 503, { error: 'This form is not connected yet. Please try again later.' }); return null; }
  const body = await readBody(req);
  if (!body || typeof body !== 'object') { send(res, 400, { error: 'Invalid form data' }); return null; }
  // honeypot: real people never see or fill this field
  if (body.website) { send(res, 200, { ok: true }); return null; }
  return body;
}

module.exports = { send, readBody, ipHash, sameOrigin, clean, isEmail, acceptForm };
