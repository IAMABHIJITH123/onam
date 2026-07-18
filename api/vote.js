const { kv } = require("@vercel/kv");
const { COLORS, KV_KEY } = require("./_colors");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST to vote." });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  const color = body && body.color;

  if (!color || !COLORS.includes(color)) {
    res.status(400).json({ error: "Unknown color option." });
    return;
  }

  try {
    const newCount = await kv.hincrby(KV_KEY, color, 1);
    const all = await kv.hgetall(KV_KEY);
    const counts = {};
    COLORS.forEach((c) => {
      counts[c] = Number((all && all[c]) || 0);
    });
    counts[color] = newCount;

    res.status(200).json({ ok: true, counts });
  } catch (err) {
    res.status(500).json({ error: "Could not record vote. Is Vercel KV connected?" });
  }
};
