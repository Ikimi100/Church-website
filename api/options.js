/** GET /api/options — the choices shown on the Register page (from src/options.js). */
const OPTIONS = require('../src/options');

module.exports = (req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.end(JSON.stringify(OPTIONS));
};
