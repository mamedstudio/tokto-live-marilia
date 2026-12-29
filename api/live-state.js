// api/live-state.js — Vercel Function
// Proxy simples entre o frontend e o Supabase

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://tqyrjbpnlwtdsjgemfil.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRxeXJqYnBubHd0ZHNqZ2VtZmlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMjMwMTgsImV4cCI6MjA4MjU5OTAxOH0.7wzV8fnF_iXmh2g7d0ABwMww02lgsmL7UecfmNH1OaU';

const COMMON_HEADERS = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json'
};

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      // Lê o estado atual do Supabase
      const url = `${SUPABASE_URL}/rest/v1/live_state?id=eq.1&select=data,updated_at`;
      const response = await fetch(url, {
        headers: COMMON_HEADERS,
        cache: 'no-store'
      });

      if (!response.ok) {
        console.error('Supabase GET failed:', response.status, await response.text());
        return res.status(500).json({ error: 'Falha ao ler do Supabase', status: response.status });
      }

      const rows = await response.json();
      console.log('Supabase GET response:', JSON.stringify(rows).slice(0, 200));

      if (!rows || !rows.length || !rows[0].data) {
        return res.json({ ok: true, state: null });
      }

      const state = {
        ...rows[0].data,
        updatedAt: new Date(rows[0].updated_at).getTime()
      };

      return res.json({ ok: true, state });
    }

    if (req.method === 'POST') {
      const body = req.body || {};

      // Upsert no Supabase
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
        const errorText = await response.text();
        console.error('Supabase POST failed:', response.status, errorText);
        return res.status(500).json({ error: 'Falha ao escrever no Supabase', status: response.status, details: errorText });
      }

      console.log('Supabase POST success');
      return res.json({ ok: true });
    }

    return res.status(405).json({ error: 'Método não permitido' });
  } catch (error) {
    console.error('api/live-state error:', error.message, error.stack);
    return res.status(500).json({ error: 'Erro interno', message: error.message });
  }
}
