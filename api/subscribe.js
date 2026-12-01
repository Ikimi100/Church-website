/** POST /api/subscribe — newsletter sign-up (a repeat email is accepted quietly). */
const db = require('./_lib/db');
const { send, acceptForm, clean, isEmail, ipHash } = require('./_lib/http');

module.exports = async (req, res) => {
  const b = await acceptForm(req, res, db);
  if (!b) return;
  try {
    const rec = {
      name: clean(b.name, 120),
      email: clean(b.email, 200).toLowerCase(),
      source: clean(b.source, 40) || 'web',
      status: 'subscribed',
      ipHash: ipHash(req),
    };
    if (!isEmail(rec.email)) return send(res, 400, { error: 'Please enter a valid email.' });
    if (await db.recentFrom('subscribers', rec.ipHash, 10) >= 10) {
      return send(res, 429, { error: 'Too many sign-ups from this connection. Please try again later.' });
    }
    const saved = await db.insert('subscribers', rec);
    send(res, 200, { ok: true, already: saved.duplicate });
  } catch (e) {
    console.error('subscribe error', e);
    send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
