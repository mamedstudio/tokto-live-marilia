let state = {
  updatedAt: Date.now(),
  activeStoreId: 1,
  presentingOfferId: 101,
  shownOfferIds: [],
  stores: [],
  activeOverlay: null,
  liveBanner: null
};

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    return res.json({ ok: true, state });
  }
  if (req.method === 'POST') {
    const body = req.body || {};
    state = {
      ...state,
      activeStoreId: body.activeStoreId ?? state.activeStoreId,
      presentingOfferId: body.presentingOfferId ?? state.presentingOfferId,
      shownOfferIds: body.shownOfferIds ?? state.shownOfferIds,
      stores: body.stores ?? state.stores,
      activeOverlay: body.activeOverlay ?? state.activeOverlay,
      liveBanner: ('liveBanner' in body) ? body.liveBanner : state.liveBanner,
      updatedAt: Date.now()
    };
    return res.json({ ok: true, state });
  }
  res.status(405).json({ error: 'Método não permitido' });
}
