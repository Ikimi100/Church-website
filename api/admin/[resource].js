/**
 * GET /api/admin/<resource>  (needs the token from /api/admin/login)
 *   summary · registrations · prayer_requests · subscribers · orders · expenses · incident_reports
 *   export?collection=<one of the tables>   → CSV download
 * Query: q, type, status, category, from, to, min, max, sort, order, page, limit
 */
const db = require('../_lib/db');
const { send } = require('../_lib/http');
const { verify } = require('../_lib/auth');

const LISTS = ['registrations', 'prayer_requests', 'subscribers', 'orders', 'expenses', 'incident_reports'];
const PRIVATE = ['ipHash'];

function strip(r) { const o = { ...r }; PRIVATE.forEach((k) => delete o[k]); return o; }

function applyFilters(rows, q) {
  let out = rows.slice();
  if (q.from) { const f = new Date(q.from).getTime(); out = out.filter((r) => new Date(r.createdAt).getTime() >= f); }
  if (q.to) { const t = new Date(q.to).getTime() + 86399999; out = out.filter((r) => new Date(r.createdAt).getTime() <= t); }
  for (const k of ['type', 'status', 'channel', 'category', 'role', 'program', 'event', 'method', 'source', 'severity', 'country']) {
    if (q[k]) out = out.filter((r) => String(r[k] || '').toLowerCase() === String(q[k]).toLowerCase());
  }
  if (q.min) out = out.filter((r) => Number(r.amount || 0) >= Number(q.min));
  if (q.max) out = out.filter((r) => Number(r.amount || 0) <= Number(q.max));
  if (q.q) { const n = String(q.q).toLowerCase(); out = out.filter((r) => JSON.stringify(r).toLowerCase().includes(n)); }
  const by = q.sort || 'createdAt';
  const dir = q.order === 'asc' ? 1 : -1;
  out.sort((a, b) => {
    let va = a[by], vb = b[by];
    if (by === 'amount' || by === 'quantity') { va = Number(va || 0); vb = Number(vb || 0); }
    else if (by === 'createdAt') { va = new Date(va).getTime(); vb = new Date(vb).getTime(); }
    else { va = String(va || '').toLowerCase(); vb = String(vb || '').toLowerCase(); }
    return va < vb ? -dir : va > vb ? dir : 0;
  });
  return out;
}

function paginate(rows, q) {
  const page = Math.max(1, parseInt(q.page || '1', 10));
  const limit = Math.min(500, Math.max(1, parseInt(q.limit || '50', 10)));
  return { page, limit, total: rows.length, pages: Math.ceil(rows.length / limit) || 1, rows: rows.slice((page - 1) * limit, page * limit) };
}

function toCSV(rows) {
  if (!rows.length) return '';
  const cols = Array.from(rows.reduce((s, r) => { Object.keys(r).forEach((k) => s.add(k)); return s; }, new Set()));
  const esc = (v) => {
    if (v == null) return '';
    let s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formulas
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
  if (!verify(req)) return send(res, 401, { error: 'Unauthorized' });
  if (!db.configured()) return send(res, 503, { error: 'Database not connected yet (Vercel → Storage → Neon).' });

  const url = new URL(req.url, 'http://x');
  const q = Object.fromEntries(url.searchParams);
  const resource = (req.query && req.query.resource) || url.pathname.split('/').pop();

  try {
    if (resource === 'summary') {
      const [orders, expenses] = [applyFilters(await db.list('orders'), q), applyFilters(await db.list('expenses'), q)];
      const paid = (r) => r.status === 'paid';
      const sum = (a) => a.reduce((s, r) => s + Number(r.amount || 0), 0);
      const sales = orders.filter((o) => o.type === 'sale');
      const donations = orders.filter((o) => o.type === 'donation');
      const byMonth = {};
      for (const o of orders.filter(paid)) { const m = o.createdAt.slice(0, 7); byMonth[m] = byMonth[m] || { month: m, income: 0, expense: 0 }; byMonth[m].income += Number(o.amount || 0); }
      for (const e of expenses.filter(paid)) { const m = e.createdAt.slice(0, 7); byMonth[m] = byMonth[m] || { month: m, income: 0, expense: 0 }; byMonth[m].expense += Number(e.amount || 0); }
      const incomeTotal = sum(orders.filter(paid));
      const expenseTotal = sum(expenses.filter(paid));
      return send(res, 200, {
        currency: 'USD', incomeTotal, expenseTotal, net: incomeTotal - expenseTotal,
        salesTotal: sum(sales.filter(paid)), donationsTotal: sum(donations.filter(paid)),
        counts: {
          orders: orders.length, sales: sales.length, donations: donations.length, expenses: expenses.length,
          registrations: await db.count('registrations'), prayer_requests: await db.count('prayer_requests'),
          subscribers: await db.count('subscribers'),
          incident_reports: await db.count('incident_reports'),
          pendingOrders: orders.filter((o) => o.status === 'pending').length,
          refundedOrders: orders.filter((o) => o.status === 'refunded').length,
        },
        months: Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)),
      });
    }
    if (resource === 'export') {
      const coll = LISTS.includes(q.collection) ? q.collection : 'registrations';
      const csv = toCSV(applyFilters(await db.list(coll), q).map(strip));
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Disposition', `attachment; filename="${coll}-${new Date().toISOString().slice(0, 10)}.csv"`);
      return res.end(csv);
    }
    if (LISTS.includes(resource)) {
      const page = paginate(applyFilters(await db.list(resource), q), q);
      page.rows = page.rows.map(strip);
      return send(res, 200, page);
    }
    send(res, 404, { error: 'Unknown resource' });
  } catch (e) {
    console.error('admin error', e);
    send(res, 500, { error: 'Something went wrong.' });
  }
};
