/** POST /api/report — saves a persecution report from the Never Again page and alerts the team. */
const db = require('./_lib/db');
const { send, acceptForm, clean, isEmail, ipHash } = require('./_lib/http');
const { notify } = require('./_lib/mail');

const TYPES = ['physical-violence', 'murder', 'kidnapping', 'arrest-detention', 'property-damage', 'forced-conversion', 'discrimination', 'other'];
const SEVERITY = ['critical', 'high', 'medium', 'low'];

module.exports = async (req, res) => {
  const b = await acceptForm(req, res, db);
  if (!b) return;
  try {
    const rec = {
      type: TYPES.includes(b.type) ? b.type : 'other',
      severity: SEVERITY.includes(b.severity) ? b.severity : 'medium',
      country: clean(b.country, 80),
      place: clean(b.place, 160),
      incidentDate: /^\d{4}-\d{2}-\d{2}$/.test(String(b.incidentDate || '')) ? b.incidentDate : '',
      description: clean(b.description, 6000),
      links: clean(b.links, 2000),
      email: clean(b.email, 200).toLowerCase(),
      status: 'new',
      source: 'never_again',
      ipHash: ipHash(req),
    };
    const errors = [];
    if (rec.country.length < 2) errors.push('Please enter the country');
    if (!rec.incidentDate) errors.push('Please enter the date it happened (an estimate is fine)');
    if (rec.description.length < 30) errors.push('Please describe what happened (at least 30 characters)');
    if (rec.email && !isEmail(rec.email)) errors.push('Please check the email address, or leave it empty');
    if (errors.length) return send(res, 400, { error: errors.join('. ') + '.' });

    if (await db.recentFrom('incident_reports', rec.ipHash, 10) >= 5) {
      return send(res, 429, { error: 'You have sent several reports in a short time. Please wait a few minutes and try again.' });
    }
    const saved = await db.insert('incident_reports', rec);
    await notify(process.env.NOTIFY_REPORT_TO || process.env.NOTIFY_PRAYER_TO, 'New persecution report: ' + rec.country + ' (' + rec.severity + ')',
      `Type: ${rec.type}\nSeverity: ${rec.severity}\nCountry: ${rec.country}\nPlace: ${rec.place || '-'}\nDate: ${rec.incidentDate}\nContact: ${rec.email || 'none given'}\n\n${rec.description}\n\nLinks:\n${rec.links || '-'}\n`);
    send(res, 200, { ok: true, id: saved.id });
  } catch (e) {
    console.error('report error', e);
    send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
