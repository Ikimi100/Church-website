/** GET /api/archive — the persecution archive for the Never Again page: the checked entries in
 *  public/data/archive.json plus the ones the team added from the admin page. */
const db = require('./_lib/db');
const archive = require('./_lib/archive');

module.exports = async (req, res) => {
  const data = await archive.all(db);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300, stale-while-revalidate=3600');
  res.end(JSON.stringify(data));
};
