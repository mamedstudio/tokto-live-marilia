export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  const code = (req.query.code || '').trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(code)) return res.status(400).json({ error: 'codigo_invalido' });
  try {
    const up = await fetch(`https://api.cupomclic.tokto.com.br/c/${code}`, { headers: { 'User-Agent': 'ToktoLive/1.0' } });
    if (!up.ok) return res.status(up.status).json({ error: 'nao_encontrado' });
    const d = await up.json();
    return res.status(200).json({
      name: d.name, price_store: d.price_store, price: d.price,
      thumbnail_url: d.thumbnail_url,
      store_name: d.merchant?.store_name,
      address: d.merchant?.address, address_number: d.merchant?.address_number, cidade: d.merchant?.cidade
    });
  } catch (e) { return res.status(500).json({ error: 'falha_upstream' }); }
}
