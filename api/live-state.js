// api/live-state.js — estado em memória (versão corrigida)

let state = {
  updatedAt: Date.now(),
  activeStoreId: 1,
  presentingOfferId: 101,
  shownOfferIds: [],
  stores: [],
  activeOverlay: null
};

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const t = parseInt(req.query.t, 10);
    if (t && t >= state.updatedAt) {
      return res.json({ ok: true, updated: false });
    }
    return res.json({ ok: true, updated: true, state });
  }

  if (req.method === 'POST') {
    // ✅ SEM verificação de diretor — aceita de qualquer um
    const body = req.body || {};
    state = {
      ...state,
      activeStoreId: body.activeStoreId ?? state.activeStoreId,
      presentingOfferId: body.presentingOfferId ?? state.presentingOfferId,
      shownOfferIds: body.shownOfferIds ?? state.shownOfferIds,
      stores: body.stores ?? state.stores,
      activeOverlay: body.activeOverlay ?? state.activeOverlay,
      updatedAt: Date.now()
    };
    return res.json({ ok: true, state });
  }

  res.status(405).json({ error: 'Método não permitido' });
}
