const { kv } = require("@vercel/kv");
const { COLORS, KV_KEY } = require("./_colors");

module.exports = async (req, res) => {
  try {
    const all = (await kv.hgetall(KV_KEY)) || {};
    const counts = {};
    COLORS.forEach((c) => {
      counts[c] = Number(all[c] || 0);
    });
    res.status(200).json({ ok: true, counts });
  } catch (err) {
    // If KV isn't connected yet, return zeros so the page still renders.
    const counts = {};
    COLORS.forEach((c) => (counts[c] = 0));
    res.status(200).json({ ok: true, counts, warning: "Vercel KV not connected yet." });
  }
};
