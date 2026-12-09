export default async function handler(req, res) {
  const { code } = req.query;
  if (!code) return res.status(400).json({ error: "code obrigatório" });

  try {
    const upstream = await fetch(`https://api.cupomclic.tokto.com.br/c/${encodeURIComponent(code)}`, {
      headers: { "User-Agent": "WhatsApp/2.24.0 ToktoLiveBot" }
    });
    const ct = (upstream.headers.get("content-type") || "").toLowerCase();

    if (ct.includes("application/json")) {
      const data = await upstream.json();
      return res.status(200).json(data);
    }

    const html = await upstream.text();
    const imgMatch = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
    const titleMatch = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i);

    return res.status(200).json({
      thumbnail_url: imgMatch ? imgMatch[1] : "",
      name: titleMatch ? titleMatch[1] : ""
    });
  } catch (err) {
    return res.status(502).json({ error: "Falha ao consultar API do cupom" });
  }
}
