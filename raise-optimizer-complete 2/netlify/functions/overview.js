// Netlify Function: /api/overview
export async function handler(event, context) {
  try {
    const symbol = (event.queryStringParameters?.symbol || '').toUpperCase().trim();
    if (!symbol) return { statusCode: 400, body: JSON.stringify({ error: 'Missing symbol' }) };

    const POLY = 'https://api.polygon.io';
    const key = process.env.POLYGON_API_KEY;

    const [detailsRes, aggsRes] = await Promise.all([
      fetch(`${POLY}/v3/reference/tickers/${symbol}?apiKey=${key}`),
      fetch(`${POLY}/v2/aggs/ticker/${symbol}/range/1/day/now-31d/now?adjusted=true&sort=desc&limit=31&apiKey=${key}`)
    ]);

    const details = await detailsRes.json();
    const aggs = await aggsRes.json();

    let avgVol30d = null;
    if (aggs?.results?.length) {
      const arr = aggs.results.slice(0, 30);
      avgVol30d = Math.round(arr.reduce((a, r) => a + (r.v || 0), 0) / arr.length);
    }

    const d = details?.results || {};
    const payload = {
      symbol,
      name: d.name || null,
      exchange: d.primary_exchange || d.market || null,
      market: d.market || null,
      cik: d.cik || null,
      marketCap: d.market_cap || null,
      currency: d.currency_name || 'USD',
      avgVolume30d: avgVol30d,
      isOTC: d.market === 'otc'
    };

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 's-maxage=60, stale-while-revalidate=120' },
      body: JSON.stringify(payload)
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Overview fetch failed', detail: String(e?.message || e) }) };
  }
}
