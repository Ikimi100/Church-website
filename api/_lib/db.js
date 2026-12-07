/**
 * Database access for the Vercel functions in /api.
 *
 * Uses Postgres through DATABASE_URL (Neon adds this automatically when you connect
 * it to the project in Vercel → Storage). Tables are created on first use, so there
 * is no setup step. Every table has the same shape as the older Express backend:
 *   id text primary key, created_at timestamptz, data jsonb
 */
const { Pool } = require('pg');
const crypto = require('crypto');

const TABLES = ['registrations', 'prayer_requests', 'subscribers', 'orders', 'expenses', 'incident_reports'];
const PG_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || '';

let pool = null;
let ready = null;

function configured() { return Boolean(PG_URL); }

function getPool() {
  if (!pool) {
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(PG_URL);
    pool = new Pool({
      connectionString: PG_URL,
      max: 1,                       // one connection per function instance
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      ssl: local ? false : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      const p = getPool();
      for (const t of TABLES) {
        await p.query(`create table if not exists ${t} (
          id text primary key,
          created_at timestamptz not null default now(),
          data jsonb not null)`);
        await p.query(`create index if not exists ${t}_created_idx on ${t} (created_at desc)`);
      }
      await p.query(`create unique index if not exists subscribers_email_idx on subscribers ((lower(data->>'email')))`);
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

function newId() { return crypto.randomBytes(12).toString('hex'); }

/** Insert a record. Returns { id, createdAt }. For subscribers, a repeat email is ignored. */
async function insert(table, data) {
  if (!TABLES.includes(table)) throw new Error('unknown table');
  await ensureSchema();
  const id = newId();
  const sql = table === 'subscribers'
    ? `insert into subscribers (id, data) values ($1, $2) on conflict ((lower(data->>'email'))) do nothing returning id, created_at`
    : `insert into ${table} (id, data) values ($1, $2) returning id, created_at`;
  const r = await getPool().query(sql, [id, data]);
  const row = r.rows[0];
  return row ? { id: row.id, createdAt: row.created_at, duplicate: false } : { id: null, duplicate: true };
}

/** All rows of a table as flat objects: { id, createdAt, ...data } (newest first). */
async function list(table) {
  if (!TABLES.includes(table)) throw new Error('unknown table');
  await ensureSchema();
  const r = await getPool().query(`select id, created_at, data from ${table} order by created_at desc limit 5000`);
  return r.rows.map((x) => ({ id: x.id, createdAt: new Date(x.created_at).toISOString(), ...x.data }));
}

/** How many rows this visitor (by hashed IP) added in the last few minutes — for spam limits. */
async function recentFrom(table, ipHash, minutes) {
  await ensureSchema();
  const r = await getPool().query(
    `select count(*)::int as n from ${table} where created_at > now() - ($2 || ' minutes')::interval and data->>'ipHash' = $1`,
    [ipHash, String(minutes)]
  );
  return r.rows[0].n;
}

async function count(table) {
  await ensureSchema();
  const r = await getPool().query(`select count(*)::int as n from ${table}`);
  return r.rows[0].n;
}

module.exports = { configured, insert, list, recentFrom, count, TABLES };
