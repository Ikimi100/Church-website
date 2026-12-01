/** POST /api/admin/login — { password } → { token } for admin.html */
const { send, readBody, sameOrigin } = require('../_lib/http');
const { makeToken, safeEqual, TTL_MS } = require('../_lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  if (!sameOrigin(req)) return send(res, 403, { error: 'Not allowed' });
  if (!process.env.ADMIN_PASSWORD) {
    return send(res, 503, { error: 'Admin password not set. Add ADMIN_PASSWORD in Vercel → Settings → Environment Variables.' });
  }
  const b = (await readBody(req)) || {};
  if (!safeEqual(b.password || '', process.env.ADMIN_PASSWORD)) {
    await new Promise((r) => setTimeout(r, 700)); // slow down password guessing
    return send(res, 401, { error: 'Incorrect password' });
  }
  send(res, 200, { token: makeToken(), expiresIn: TTL_MS });
};
