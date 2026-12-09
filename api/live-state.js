// Fallback em memória (funciona para testes rápidos enquanto a instância estiver quente)
let memoryState = null;

async function redisGet(url, token) {
  const r = await fetch(`${url}/get/tokto_live_state`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const data = await r.json();
  return data.result ? JSON.parse(data.result) : null;
}

async function redisSet(url, token, state) {
  await fetch(`${url}/set/tokto_live_state`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(state)
  });
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");

  // Suporta variáveis automáticas da Vercel (Upstash / Vercel KV)
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const useRedis = Boolean(redisUrl && redisToken);

  try {
    if (req.method === "GET") {
      const state = useRedis ? await redisGet(redisUrl, redisToken) : memoryState;
      return res.status(200).json({ ok: true, mode: useRedis ? "redis" : "memory", state });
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

      if (useRedis) await redisSet(redisUrl, redisToken, nextState);
      else memoryState = nextState;

      return res.status(200).json({ ok: true, mode: useRedis ? "redis" : "memory", updatedAt: nextState.updatedAt });
    }

    return res.status(405).json({ error: "Método não permitido" });
  } catch (err) {
    return res.status(500).json({ error: "Erro ao sincronizar estado da live" });
  }
}
