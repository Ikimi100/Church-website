/** POST /api/register — event / programme / volunteer sign-ups from register.html. */
const db = require('./_lib/db');
const OPTIONS = require('../src/options');
const { send, acceptForm, clean, isEmail, ipHash } = require('./_lib/http');
const { notify } = require('./_lib/mail');

const ids = (list) => new Set(list.map((x) => x.id));
const PROGRAMS = ids(OPTIONS.PROGRAMS);
const EVENTS = ids(OPTIONS.EVENTS);
const ROLES = ids(OPTIONS.VOLUNTEER_ROLES);
const AVAIL = ids(OPTIONS.AVAILABILITY);
const label = (list, id) => (list.find((x) => x.id === id) || {}).label || id;

module.exports = async (req, res) => {
  const b = await acceptForm(req, res, db);
  if (!b) return;
  try {
    const errors = [];
    const type = ['event', 'program', 'volunteer'].includes(b.type) ? b.type : '';
    const rec = {
      type,
      fullName: clean(b.fullName, 120),
      email: clean(b.email, 200).toLowerCase(),
      phone: clean(b.phone, 40),
      status: 'new',
      source: 'web',
      ipHash: ipHash(req),
    };
    if (rec.fullName.length < 2) errors.push('Full name is required');
    if (!isEmail(rec.email)) errors.push('A valid email is required');
    if (!type) errors.push('Please choose what you are registering for');
    if (type === 'event') {
      if (!EVENTS.has(b.event)) errors.push('Please choose an event');
      rec.event = b.event;
      rec.attendees = Math.min(50, Math.max(1, parseInt(b.attendees, 10) || 1));
    }
    if (type === 'program') {
      if (!PROGRAMS.has(b.program)) errors.push('Please choose a programme');
      rec.program = b.program;
    }
    if (type === 'volunteer') {
      if (!ROLES.has(b.role)) errors.push('Please choose a volunteer role');
      rec.role = b.role;
      rec.area = clean(b.area, 80);
      rec.availability = Array.isArray(b.availability) ? b.availability.filter((a) => AVAIL.has(a)).slice(0, 10) : [];
      rec.skills = clean(b.skills, 1000);
    }
    rec.message = clean(b.message, 2000);
    if (errors.length) return send(res, 400, { error: errors.join('. ') + '.' });

    if (await db.recentFrom('registrations', rec.ipHash, 10) >= 5) {
      return send(res, 429, { error: 'You have registered several times in a short time. Please wait a few minutes.' });
    }
    const saved = await db.insert('registrations', rec);
    const choice = type === 'event' ? label(OPTIONS.EVENTS, rec.event) + ` (${rec.attendees} attending)`
      : type === 'program' ? label(OPTIONS.PROGRAMS, rec.program)
      : label(OPTIONS.VOLUNTEER_ROLES, rec.role);
    await notify(process.env.NOTIFY_REGISTER_TO, `New ${type} registration: ${rec.fullName}`,
      `Name: ${rec.fullName}\nEmail: ${rec.email}\nPhone: ${rec.phone || '-'}\nFor: ${choice}\n\n${rec.message || ''}\n`);
    send(res, 200, { ok: true, id: saved.id });
  } catch (e) {
    console.error('register error', e);
    send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
};
