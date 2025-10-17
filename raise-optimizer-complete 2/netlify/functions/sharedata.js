// Netlify Function: /api/sharedata
async function fetchSEC_SO(cik) {
  const normalized = (cik || '').replace(/\D/g, '').padStart(10, '0');
  if (!normalized) return null;

  const r = await fetch(`https://data.sec.gov/api/xbrl/companyfacts/CIK${normalized}.json`, {
    headers: { 'User-Agent': `Valmont Raise Optimizer (${process.env.CONTACT_EMAIL || 'contact@example.com'})` }
  });
  if (!r.ok) return null;

  const data = await r.json();
  const facts = data?.facts?.['us-gaap']?.['CommonStockSharesOutstanding']?.units || {};
  const series = facts?.['shares'] || [];
  if (!series.length) return null;

  const sorted = [...series].sort((a, b) => new Date(b.instant || b.end) - new Date(a.instant || a.end));
  const latest = sorted.find(x => x?.val);
  if (!latest) return null;

  return {
    sharesOutstanding: Number(latest.val),
    asOf: latest.instant || latest.end || null,
    source: 'sec'
  };
}

export async function handler(event, context) {
  try {
    const symbol = (event.queryStringParameters?.symbol || '').toUpperCase().trim();
    const cik = (event.queryStringParameters?.cik || '').trim();
    if (!symbol) return { statusCode: 400, body: JSON.stringify({ error: 'Missing symbol' }) };

    const FMP = 'https://financialmodelingprep.com/api/v3';
    const key = process.env.FMP_API_KEY;

    const [floatRes, soRes] = await Promise.all([
      fetch(`${FMP}/shares_float?symbol=${symbol}&apikey=${key}`),
      fetch(`${FMP}/shares_outstanding?symbol=${symbol}&period=quarter&limit=1&apikey=${key}`)
    ]);

    const floatJson = await floatRes.json();
    const soJson = await soRes.json();

    const floatRow = Array.isArray(floatJson) ? floatJson[0] : null;
    const soRow = Array.isArray(soJson) ? soJson[0] : null;

    let floatVal = floatRow?.floatShares ?? floatRow?.freeFloatShares ?? null;
    let soVal = soRow?.sharesOutstanding ?? floatRow?.outstandingShares ?? null;
    let asOf = soRow?.date || floatRow?.date || null;
    let source = 'fmp';

    if (!soVal && cik) {
      const sec = await fetchSEC_SO(cik);
      if (sec) {
        soVal = sec.sharesOutstanding;
        asOf = sec.asOf || asOf;
        source = 'sec';
      }
    }

    const payload = {
      symbol,
      float: floatVal ? Number(floatVal) : null,
      sharesOutstanding: soVal ? Number(soVal) : null,
      asOf: asOf || null,
      source
    };

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 's-maxage=86400, stale-while-revalidate=43200' },
      body: JSON.stringify(payload)
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Sharedata fetch failed', detail: String(e?.message || e) }) };
  }
}
