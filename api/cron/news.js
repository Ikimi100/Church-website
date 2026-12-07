/**
 * News alerts for the persecution archive.
 *
 * Once a day (Vercel cron, see vercel.json) this asks the GDELT news index (free, no key) for
 * the last two days of English-language reports of attacks on Christians and churches, on
 * Jewish people, and of mass killings and kidnappings in Nigeria. New headlines are saved in
 * the news_alerts table with status "new". Nothing is published: the team reads them in the
 * admin page under "News alerts", dismisses them or adds a checked entry to the archive.
 *
 * It can also be run from the admin page ("Check the news now"). Calls are accepted from
 * Vercel's scheduler, from a signed-in admin, or with CRON_SECRET if that setting exists.
 */
const db = require('../_lib/db');
const { send } = require('../_lib/http');
const { verify, safeEqual } = require('../_lib/auth');

const GDELT = 'https://api.gdeltproject.org/api/v2/doc/doc';
const QUERIES = [
  { topic: 'christians', q: '(church OR churches OR christians OR christian OR pastor OR priest OR worshippers OR congregation) (attack OR attacked OR killed OR abducted OR kidnapped OR gunmen OR bombing OR arrested)' },
  { topic: 'jews', q: '(synagogue OR jewish OR jews OR antisemitic) (attack OR attacked OR killed OR stabbing OR shooting OR firebombed OR assaulted)' },
  { topic: 'nigeria', q: 'nigeria (gunmen OR bandits OR herdsmen OR militants OR jihadists OR terrorists) (killed OR abducted OR kidnapped OR massacre OR attack)' },
];
const KEEP_DAYS = 45;          // unread and dismissed alerts are deleted after this
const MAX_NEW = 80;            // per run

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90);

function allowed(req) {
  const h = req.headers.authorization || '';
  if (process.env.CRON_SECRET && safeEqual(h, 'Bearer ' + process.env.CRON_SECRET)) return true;
  if (verify(req)) return true;   // a signed-in admin pressed "Check the news now"
  if (!process.env.CRON_SECRET && /vercel-cron/i.test(req.headers['user-agent'] || '')) return true;
  return false;
}

/** GDELT seendate 20261207T081500Z → ISO string */
function seen(s) {
  const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(String(s || ''));
  return m ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : new Date().toISOString();
}

async function ask(q) {
  const url = GDELT + '?' + new URLSearchParams({ query: q + ' sourcelang:english', mode: 'ArtList', format: 'json', maxrecords: '75', timespan: '2d', sort: 'DateDesc' });
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 15000);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'messianicrealities.org news alerts' } });
    const text = await r.text();
    if (!r.ok) throw new Error('GDELT ' + r.status + ': ' + text.slice(0, 120));
    try { return JSON.parse(text).articles || []; }
    catch (e) { throw new Error('GDELT said: ' + text.slice(0, 160)); }   // it answers bad queries in plain text
  } finally { clearTimeout(timer); }
}

module.exports = async (req, res) => {
  if (!allowed(req)) return send(res, 401, { error: 'Unauthorized' });
  if (!db.configured()) return send(res, 503, { error: 'Database not connected yet.' });
  try {
    const known = new Set((await db.list('news_alerts')).map((r) => norm(r.title)));
    const report = { added: 0, skipped: 0, errors: [] };
    for (let i = 0; i < QUERIES.length; i++) {
      if (i) await sleep(5500);   // GDELT asks for no more than one request every 5 seconds
      let arts = [];
      try { arts = await ask(QUERIES[i].q); } catch (e) { report.errors.push(QUERIES[i].topic + ': ' + e.message); continue; }
      for (const a of arts) {
        if (report.added >= MAX_NEW) break;
        const key = norm(a.title);
        if (!a.url || !key || known.has(key)) { report.skipped++; continue; }
        known.add(key);   // the same story from many outlets appears once
        const r = await db.insert('news_alerts', {
          url: String(a.url).slice(0, 1000), title: String(a.title).slice(0, 300), domain: String(a.domain || '').slice(0, 120),
          seen: seen(a.seendate), country: String(a.sourcecountry || '').slice(0, 60), topic: QUERIES[i].topic, status: 'new',
        });
        if (r.duplicate) report.skipped++; else report.added++;
      }
    }
    report.pruned = await db.prune('news_alerts', KEEP_DAYS, ['new', 'dismissed']);
    send(res, report.errors.length === QUERIES.length ? 502 : 200, report);
  } catch (e) {
    console.error('news cron', e);
    send(res, 500, { error: 'Something went wrong.' });
  }
};
