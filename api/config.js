/** GET /api/config — public settings for the browser.
 *  cesiumToken: the Cesium ion access token for the 3D close-up on the Never Again globe.
 *  It is a read-only token, limited in Cesium ion to this site's addresses and to four
 *  3D assets, so it is safe to send to visitors. Set it in Vercel as CESIUM_ION_TOKEN.
 *  Without it the globe still works; the 3D close-up button simply stays hidden. */
module.exports = (req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
  res.end(JSON.stringify({ cesiumToken: (process.env.CESIUM_ION_TOKEN || '').trim() || null }));
};
