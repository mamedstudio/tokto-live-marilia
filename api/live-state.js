let memoryState = null;

async function redisCmd(url, token, command) {
  const r = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(command)
  });
  const data = await r.json();
  if (!r.ok || data.error) throw new Error(data.error || `HTTP ${r.status}`);
  return data.result;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const useRedis = Boolean(redisUrl && redisToken);

  try {
    if (req.method === "GET") {
      const raw = useRedis ? await redisCmd(redisUrl, redisToken, ["GET", "tokto_live_state"]) : memoryState;
      const state = typeof raw === "string" ? JSON.parse(raw) : raw;
      return res.status(200).json({ ok: true, mode: useRedis ? "redis" : "memory", state: state || null });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      const nextState = {
        activeStoreId: body.activeStoreId,
        presentingOfferId: body.presentingOfferId,
        shownOfferIds: body.shownOfferIds || [],
        stores: body.stores || null,
        updatedAt: Date.now()
      };

      if (useRedis) {
        await redisCmd(redisUrl, redisToken, ["SET", "tokto_live_state", JSON.stringify(nextState)]);
      } else {
        memoryState = nextState;
      }

      return res.status(200).json({ ok: true, mode: useRedis ? "redis" : "memory", updatedAt: nextState.updatedAt });
    }

    return res.status(405).json({ error: "Método não permitido" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
