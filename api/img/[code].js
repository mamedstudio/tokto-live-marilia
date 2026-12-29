// api/img/[code].js
// Gera URL fresca do Tokto a cada pedido — nunca expira no navegador

export default async function handler(req, res) {
  const code = req.query.code;
  if (!code) {
    res.status(400).send('code obrigatório');
    return;
  }

  try {
    const r = await fetch(
      `https://api.cupomclic.tokto.com.br/c/${encodeURIComponent(code)}`,
      {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      }
    );

    if (!r.ok) {
      res.status(404).send('cupom não encontrado');
      return;
    }

    const data = await r.json();
    const src = data.data || data;
    const url = src.thumbnail_url || src.image || src.photo || src.og_image;

    if (!url) {
      res.status(404).send('sem imagem');
      return;
    }

    // Cache 5 min na Vercel (URL do S3 dura 1h, então sempre está viva)
    res.setHeader('Cache-Control', 'public, max-age=300');

    // Redireciona 302 — o navegador busca a URL fresca
    return res.redirect(302, url);
  } catch (e) {
    console.error('[img]', e);
    res.status(500).send('erro');
  }
}
