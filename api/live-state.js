// api/live-state.js — Vercel Function (server-side, o navegador nunca vê o Supabase)

const SUPABASE_URL = 'https://tqyrjbpnlwtdsjgemfil.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxeXJqYnBubHd0ZHNqZ2VtZmlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMjMwMTgsImV4cCI6MjA4MjU5OTAxOH0.7wzV8fnF_iXmh2g7d0ABwMww02lgsmL7UecfmNH1OaU';

const HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json'
};

async function readState() {
  const r = await fetch(
    `${SUPABASE_URL}/rest/v1/live_state?id=eq.1&select=data,updated_at`,
    { headers: HEADERS, cache: 'no-store' }
  );
  if (!r.ok) throw new Error(`supabase GET ${r.status}`);
  const rows = await r.json();
  if (!rows || !rows.length || !rows[0].data) return null;
  return {
    ...rows[0].data,
    updatedAt: new Date(rows[0].updated_at).getTime()
  };
}

async function writeState(body) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/live_state`, {
    method: 'POST',
    headers: { ...HEADERS, Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({
      id: 1,
      data: {
        activeStoreId: body.activeStoreId,
        presentingOfferId: body.presentingOfferId,
        shownOfferIds: body.shownOfferIds || [],
        stores: body.stores || [],
        activeOverlay: body.activeOverlay || null
      },
      updated_at: new Date().toISOString()
    })
  });
  if (!r.ok) throw new Error(`supabase POST ${r.status}`);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'GET') {
      const state = await readState();
      return res.json({ ok: true, state });
    }
    if (req.method === 'POST') {
      await writeState(req.body || {});
      return res.json({ ok: true });
    }
    res.status(405).json({ error: 'Método não permitido' });
  } catch (err) {
    console.error('[live-state]', err);
    res.status(500).json({ error: 'Falha no proxy Supabase' });
  }
}
