// Netlify Function: /api/price
export async function handler(event, context) {
  try {
    const symbol = (event.queryStringParameters?.symbol || '').toUpperCase().trim();
    if (!symbol) return { statusCode: 400, body: JSON.stringify({ error: 'Missing symbol' }) };

    const POLY = 'https://api.polygon.io';
    const key = process.env.POLYGON_API_KEY;

    const r = await fetch(`${POLY}/v2/last/trade/${symbol}?apiKey=${key}`);
    const j = await r.json();
    const price = j?.results?.price ?? j?.results?.p ?? null;
    const ts = j?.results?.timestamp ?? j?.results?.t ?? null;

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 's-maxage=15, stale-while-revalidate=30' },
      body: JSON.stringify({ symbol, price, ts, source: 'polygon' })
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Price fetch failed', detail: String(e?.message || e) }) };
  }
}
