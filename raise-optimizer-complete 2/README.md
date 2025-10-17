# Valmont Raise Structure Optimizer

A premium web application for investment bankers to instantly compare financing structures (ATM, PIPE, Registered Direct, Convertible, SEPA) with live market data, interactive charts, and PDF export.

## Features

- **Auto-Fetch Ticker Data**: Type any Nasdaq/NYSE/OTC ticker to automatically pull:
  - Current price (Polygon)
  - 30-day average volume (Polygon)
  - Market cap (Polygon)
  - Float and Shares Outstanding (FMP + SEC EDGAR fallback)
  - CIK number

- **Real-Time Calculations**: Instant side-by-side comparison of 5 financing structures:
  - ATM (At-The-Market)
  - Registered Direct
  - PIPE (Private Investment in Public Equity)
  - SEPA (Standby Equity Purchase Agreement)
  - Convertible Notes

- **Smart Analytics**:
  - Dilution percentage per structure
  - Required daily volume to support raise
  - Liquidity gap analysis
  - Awareness budget recommendations
  - Optimal structure recommendation

- **Professional Output**:
  - Interactive charts (dilution impact, volume requirements)
  - Branded PDF export
  - Bloomberg terminal aesthetic

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **UI**: Tailwind CSS 4 + shadcn/ui
- **Charts**: Recharts
- **PDF**: jsPDF
- **Backend**: Netlify Serverless Functions
- **APIs**: 
  - Polygon.io (price, volume, company data)
  - Financial Modeling Prep (float, shares outstanding)
  - SEC EDGAR (shares outstanding verification)

## Deployment Instructions

### Prerequisites

1. **Polygon API Key**: Get free key at [polygon.io](https://polygon.io)
2. **Financial Modeling Prep API Key**: Get free key at [financialmodelingprep.com](https://financialmodelingprep.com)
3. **Netlify Account**: Sign up at [netlify.com](https://netlify.com)

### Deploy to Netlify

#### Option 1: Deploy from GitHub (Recommended)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

2. **Connect to Netlify**:
   - Go to [Netlify Dashboard](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Choose GitHub and select your repository
   - Configure build settings:
     - **Build command**: `pnpm run build`
     - **Publish directory**: `dist/public`
     - **Functions directory**: `netlify/functions`

3. **Add Environment Variables**:
   - Go to Site Settings → Environment Variables
   - Add the following:
     ```
     POLYGON_API_KEY=your_polygon_api_key
     FMP_API_KEY=your_fmp_api_key
     CONTACT_EMAIL=info@partnersvalmont.com
     ```

4. **Deploy**: Click "Deploy site"

#### Option 2: Manual Deploy (Drag & Drop)

1. **Build locally**:
   ```bash
   pnpm install
   pnpm run build
   ```

2. **Create deployment package**:
   ```bash
   cd dist
   zip -r ../netlify-deploy.zip public/ ../netlify/
   ```

3. **Deploy to Netlify**:
   - Go to [Netlify Dashboard](https://app.netlify.com)
   - Click "Add new site" → "Deploy manually"
   - Drag and drop the `netlify-deploy.zip` file
   - After deployment, add environment variables in Site Settings

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `POLYGON_API_KEY` | Polygon.io API key for price/volume data | Yes |
| `FMP_API_KEY` | Financial Modeling Prep API key for float/shares | Yes |
| `CONTACT_EMAIL` | Email for SEC EDGAR User-Agent header | Yes |

## Local Development

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Create `.env` file** (for local testing with Netlify CLI):
   ```bash
   POLYGON_API_KEY=your_key
   FMP_API_KEY=your_key
   CONTACT_EMAIL=your@email.com
   ```

3. **Run development server**:
   ```bash
   pnpm run dev
   ```

4. **Test with Netlify Functions** (optional):
   ```bash
   netlify dev
   ```

## API Endpoints

The application uses serverless functions that are automatically deployed:

- `GET /api/overview?symbol=TICKER` - Company overview and volume data
- `GET /api/price?symbol=TICKER` - Current stock price
- `GET /api/sharedata?symbol=TICKER&cik=CIK` - Float and shares outstanding

## Formulas & Calculations

### Priced Deals (ATM, RD, PIPE, SEPA)

```
Offer Price = Current Price × (1 - Discount%)
New Shares = Raise Amount / Offer Price
Dilution% = New Shares / (Existing Shares + New Shares) × 100
Required Daily $ = (Raise Amount / Days to Distribute) / Participation Cap
Liquidity Gap $ = max(0, Required Daily $ - Current Avg Daily $)
```

### Convertible Notes

```
Conversion Price = Current Price × (1 - Conversion Discount%)
Effective Notional = Raise Amount × (1 + OID%)
Conversion Shares = Effective Notional / Conversion Price
Dilution% = Conversion Shares / (Existing Shares + Conversion Shares) × 100
```

### Structure Presets

| Structure | Participation Cap | Days to Distribute | Typical Discount | Complexity |
|-----------|-------------------|-------------------|------------------|------------|
| ATM | 15% | 10 | 2% | Low |
| Registered Direct | 35% | 3 | 10% | Medium |
| PIPE | 25% | 5 | 10% | Medium |
| SEPA | 20% | 8 | 3% | Low |
| Convertible | 30% | 20 | 15% | High |

## Awareness Budget Calculation

```
Multiplier = Liquidity Gap < $1M ? 10 : 15
Suggested Budget = ceil(Liquidity Gap / Multiplier / 1000) × 1000
```

## Disclaimer

This tool is for discussion and educational purposes only. It does not constitute investment, legal, or financial advice. Always consult with qualified professionals before making any financial decisions.

## Data Sources

- **Polygon.io**: Real-time and historical stock prices, volume, company identifiers
- **Financial Modeling Prep**: Float and shares outstanding data
- **SEC EDGAR**: Shares outstanding verification via XBRL company facts

## License

Proprietary - Valmont Partners

## Support

For questions or support, contact: info@partnersvalmont.com

