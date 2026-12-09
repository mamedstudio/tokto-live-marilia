// Vercel serverless function — proxy próprio da API CupomClic
// Resolve o CORS e renova a URL assinada do S3 a cada chamada.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');

  const code = (req.query.code || '').trim();
  if (!/^[a-zA-Z0-9_-]+$/.test(code)) {
    return res.status(400).json({ error: 'codigo_invalido' });
  }

  try {
    const upstream = await fetch(`https://api.cupomclic.tokto.com.br/c/${code}`, {
      headers: { 'User-Agent': 'ToktoLive/1.0' }
    });
    if (!upstream.ok) return res.status(upstream.status).json({ error: 'nao_encontrado' });
    const data = await upstream.json();

    // Devolve só o necessário (a URL assinada é nova, válida por ~1h)
    return res.status(200).json({
      name: data.name,
      price_store: data.price_store,
      price: data.price,
      thumbnail_url: data.thumbnail_url,
      store_name: data.merchant?.store_name,
      address: data.merchant?.address,
      address_number: data.merchant?.address_number,
      cidade: data.merchant?.cidade,
      status: data.status
    });
  } catch (e) {
    return res.status(500).json({ error: 'falha_upstream' });
  }
}
