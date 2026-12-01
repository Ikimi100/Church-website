/** POST /api/prayer — saves a prayer request and alerts the prayer team. */
const db = require('./_lib/db');
const { send, acceptForm, clean, isEmail, ipHash } = require('./_lib/http');
const { notify } = require('./_lib/mail');

const CATEGORIES = ['healing', 'financial', 'family', 'deliverance', 'career', 'salvation', 'ministry', 'other'];

module.exports = async (req, res) => {
  const b = await acceptForm(req, res, db);
  if (!b) return;
  try {
    const rec = {
      name: clean(b.name, 120),
      email: clean(b.email, 200).toLowerCase(),
      phone: clean(b.phone, 40),
      category: CATEGORIES.includes(b.category) ? b.category : 'other',
      title: clean(b.title, 100),
      request: clean(b.request, 4000),
      consent: b.consent === true,
      status: 'new',
      source: 'web',
      ipHash: ipHash(req),
    };
    const errors = [];
    if (rec.name.length < 2) errors.push('Please enter your name');
    if (!isEmail(rec.email)) errors.push('Please enter a valid email');
    if (!rec.title) errors.push('Please add a short title');
    if (rec.request.length < 20) errors.push('Please share a little more about your request (at least 20 characters)');
    if (!rec.consent) errors.push('Please tick the consent box');
    if (errors.length) return send(res, 400, { error: errors.join('. ') + '.' });

    if (await db.recentFrom('prayer_requests', rec.ipHash, 10) >= 5) {
      return send(res, 429, { error: 'You have sent several requests in a short time. Please wait a few minutes and try again.' });
    }
    const saved = await db.insert('prayer_requests', rec);
    await notify(process.env.NOTIFY_PRAYER_TO, 'New prayer request: ' + rec.title,
      `Name: ${rec.name}\nEmail: ${rec.email}\nPhone: ${rec.phone || '-'}\nCategory: ${rec.category}\n\n${rec.title}\n\n${rec.request}\n`);
    send(res, 200, { ok: true, id: saved.id });
  } catch (e) {
    console.error('prayer error', e);
    send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
