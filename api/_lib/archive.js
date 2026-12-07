/**
 * The persecution archive: the checked entries in public/data/archive.json, plus entries the
 * team adds from the admin page ("News alerts" → "Add to archive"), which live in the
 * news_alerts table with status "approved".
 */
const STATIC = require('../../public/data/archive.json');

const GROUPS = ['christians', 'jews', 'muslims', 'communities'];
const PRECISION = ['town', 'lga', 'state'];
const COUNTRIES = {
  NGA: 'Nigeria', AFG: 'Afghanistan', AUS: 'Australia', BFA: 'Burkina Faso', CMR: 'Cameroon', CAF: 'Central African Republic',
  TCD: 'Chad', CHN: 'China', COD: 'DR Congo', EGY: 'Egypt', ERI: 'Eritrea', ETH: 'Ethiopia', FRA: 'France', DEU: 'Germany',
  IND: 'India', IRN: 'Iran', IRQ: 'Iraq', ISR: 'Israel', KEN: 'Kenya', LBY: 'Libya', MLI: 'Mali', MOZ: 'Mozambique',
  MMR: 'Myanmar', NER: 'Niger', PRK: 'North Korea', PAK: 'Pakistan', PSE: 'Palestinian territories', SAU: 'Saudi Arabia',
  SOM: 'Somalia', SSD: 'South Sudan', LKA: 'Sri Lanka', SDN: 'Sudan', SYR: 'Syria', GBR: 'United Kingdom', USA: 'United States', YEM: 'Yemen',
};

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const num = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, 1000000) : 0; };
const isUrl = (u) => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch (e) { return false; } };

/** Check an entry typed in the admin page. Returns { event } or { error }. */
function validate(input, alertId) {
  const b = input || {};
  const errors = [];
  const d = clean(b.d, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(Date.parse(d)) || Date.parse(d) > Date.now() + 86400000) errors.push('the date it happened');
  const t = clean(b.t, 120); if (t.length < 3) errors.push('a short title');
  const c = clean(b.c, 3).toUpperCase(); if (!COUNTRIES[c]) errors.push('the country');
  const place = clean(b.place, 160); if (place.length < 2) errors.push('the place');
  const lat = Number(b.lat), lon = Number(b.lon);
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180) || (lat === 0 && lon === 0)) errors.push('the map position (latitude, longitude)');
  const s = clean(b.s, 600); if (s.length < 20) errors.push('a summary of at least a sentence');
  const src = (Array.isArray(b.src) ? b.src : []).map((x) => [clean(x && x[0], 160), clean(x && x[1], 600)]).filter((x) => x[0] && isUrl(x[1])).slice(0, 5);
  if (!src.length) errors.push('at least one source link');
  if (errors.length) return { error: 'Please add ' + errors.join(', ') + '.' };
  const slug = t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const ev = {
    id: 'db-' + d + '-' + slug + '-' + String(alertId || '').slice(0, 6),
    d, t, c, place,
    ll: [Math.round(lon * 1000) / 1000, Math.round(lat * 1000) / 1000],
    prec: PRECISION.includes(b.prec) ? b.prec : 'town',
    grp: GROUPS.includes(b.grp) ? b.grp : 'communities',
    by: clean(b.by, 120) || 'Not known',
    s, src,
  };
  const st = clean(b.st, 60); if (st) ev.st = st;
  const lga = clean(b.lga, 60); if (lga) ev.lga = lga;
  const k = num(b.k); if (k) ev.k = k;
  const a = num(b.a); if (a) ev.a = a;
  const kn = clean(b.kn, 80); if (kn) ev.kn = kn; else if (k) ev.kn = k.toLocaleString('en') + ' killed';
  const an = clean(b.an, 80); if (an) ev.an = an; else if (a) ev.an = a.toLocaleString('en') + ' abducted';
  return { event: ev };
}

/** Every published entry, oldest first. */
async function all(db) {
  const out = (STATIC.events || []).slice();
  const ids = new Set(out.map((e) => e.id));
  let updated = STATIC.updated;
  if (db && db.configured()) {
    try {
      const rows = await db.list('news_alerts');
      rows.filter((r) => r.status === 'approved' && r.event && !ids.has(r.event.id)).forEach((r) => {
        out.push({ ...r.event, cn: COUNTRIES[r.event.c] || r.event.c, added: true });
        ids.add(r.event.id);
        const day = String(r.approvedAt || '').slice(0, 10);
        if (day > updated) updated = day;
      });
    } catch (e) { console.error('archive db', e.message); }
  }
  out.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  return { about: STATIC.about, updated, events: out };
}

module.exports = { validate, all, COUNTRIES, GROUPS };
