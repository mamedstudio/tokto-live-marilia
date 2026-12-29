// api/live-state.js — Vercel Function com Supabase São Paulo

const SUPABASE_URL = 'https://ivhufgggynnkwyfatvin.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2aHVmZ2dneW5ua3d5ZmF0dmluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMjMwMTgsImV4cCI6MjA4MjU5OTAxOH0.eylhGciOiJUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml2aHVmZ2dneW5ua3d5ZmF0dmluIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMjMwMTgsImV4cCI6MjA4MjU5OTAxOH0.ErnaCjyJp_grGBojPQPte9O7oNawE6ENN1Aa1m3LOOo';

const COMMON_HEADERS = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json'
};

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    if (req.method === 'GET') {
      const url = `${SUPABASE_URL}/rest/v1/live_state?id=eq.1&select=data,updated_at`;
      const response = await fetch(url, {
        headers: COMMON_HEADERS,
        cache: 'no-store'
      });

      if (!response.ok) {
        console.error('Supabase GET failed:', response.status);
        return res.status(500).json({ error: 'Falha ao ler', status: response.status });
      }

      const rows = await response.json();
      if (!rows || !rows.length || !rows[0].data) {
        return res.json({ ok: true, state: null });
      }

      return res.json({
        ok: true,
        state: {
          ...rows[0].data,
          updatedAt: new Date(rows[0].updated_at).getTime()
        }
      });
    }

    if (req.method === 'POST') {
      const body = req.body || {};
      const url = `${SUPABASE_URL}/rest/v1/live_state`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...COMMON_HEADERS,
          'Prefer': 'resolution=merge-duplicates'
        },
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

      if (!response.ok) {
        console.error('Supabase POST failed:', response.status);
        return res.status(500).json({ error: 'Falha ao escrever', status: response.status });
      }

      return res.json({ ok: true });
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (error) {
    console.error('api/live-state error:', error.message);
    return res.status(500).json({ error: 'Erro interno', message: error.message });
  }
}
