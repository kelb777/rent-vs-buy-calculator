# Rent vs. Buy Calculator

*Last updated: 03-11-26*

A Monte Carlo simulation-powered calculator that helps you decide whether it's financially better to rent or buy a home. Enter your local market data and financial parameters, and the app runs 1,000 stochastic simulations to show you the breakeven year, probability distributions, and year-by-year financial comparisons.

![Screenshot](https://img.shields.io/badge/status-live-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **Monte Carlo Engine** — 1,000 iterations with stochastic sampling (Box-Muller transform) for home appreciation, rent growth, investment returns, and inflation
- **Full Amortization Math** — monthly payment calculation, remaining balance tracking, and annual interest computation
- **Tax-Aware** — mortgage interest deduction logic that compares itemized vs. standard deduction (Single/Married)
- **Market Data Lookup** — simulated zip code lookup for 20 major US cities with median home prices, average rent, and property tax rates
- **Interactive Charts** — Chart.js visualizations with:
  - Cumulative cost comparison (buy vs. rent) with 10th–90th percentile confidence bands
  - Outcome distribution histogram color-coded by winner (teal = buy wins, orange = rent wins)
  - Breakeven year annotation
- **Year-by-Year Table** — 30 rows of median values across all simulations with collapsible detail
- **4 KPI Cards** — Breakeven point, probability buying wins at Year 10, net worth difference at Year 30, and Year 1 monthly cost difference
- **Dark/Light Mode** — full theme toggle with dynamic chart color updates
- **Fully Responsive** — two-column desktop layout, single-column mobile with collapsible input sections

## How It Works

### Inputs

The calculator accepts 18 configurable parameters across 5 categories:

| Category | Parameters |
|---|---|
| **Location** | Zip code, search radius |
| **Property** | Home price, monthly rent, down payment %, mortgage rate, loan term, closing costs |
| **Ongoing Costs** | Property tax rate, home insurance, maintenance %, HOA |
| **Growth Assumptions** | Rent growth, home appreciation, investment return, inflation |
| **Tax Settings** | Tax bracket, filing status |

### Simulation

For each of the 1,000 iterations and each year (1–30):

1. **Stochastic rates** are sampled from normal distributions:
   - Home appreciation: mean ± 5% std dev
   - Rent growth: mean ± 2% std dev
   - Investment returns: mean ± 15% std dev
   - Inflation: mean ± 1% std dev

2. **Buying costs** include mortgage P&I, property tax, insurance, maintenance, HOA, minus mortgage interest deduction benefit

3. **Renting costs** include monthly rent (growing annually) plus the opportunity cost of investing the difference (down payment + closing costs + monthly savings)

4. **Net worth comparison**: home equity minus 6% selling costs vs. investment portfolio balance

5. **Percentile statistics** (10th, 25th, 50th, 75th, 90th) are computed across all iterations for each year

## Tech Stack

- **HTML5** — semantic markup with ARIA attributes
- **CSS3** — custom properties (CSS variables), fluid typography with `clamp()`, 4px spacing system, Nexus design tokens
- **Vanilla JavaScript** — zero dependencies beyond Chart.js
- **[Chart.js](https://www.chartjs.org/)** v4.4 — responsive, animated charts
- **[DM Sans](https://fonts.google.com/specimen/DM+Sans)** — Google Fonts

## Project Structure

```
rent-vs-buy/
├── index.html      # Main HTML with all markup
├── base.css        # Design tokens, color palette, reset
├── style.css       # Component styles, layout, responsive
├── app.js          # Monte Carlo engine + UI logic
└── README.md
```

## Getting Started

### Run Locally

No build step required. Just open `index.html` in a browser:

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/rent-vs-buy-calculator.git
cd rent-vs-buy-calculator

# Open in browser (macOS)
open index.html

# Or serve locally
npx serve .
```

### Deploy to Vercel

This is a static site — deploy directly:

1. Push to GitHub
2. Import the repository in [Vercel](https://vercel.com)
3. No build command or framework needed — Vercel serves static files automatically

## Supported Zip Codes (Market Data)

The simulated market data lookup includes pre-loaded data for:

| City | Zip | Median Home Price | Avg Rent |
|---|---|---|---|
| San Francisco | 94105 | $1,200,000 | $4,200 |
| New York City | 10001 | $1,450,000 | $5,000 |
| Chicago | 60601 | $560,000 | $2,800 |
| Miami | 33101 | $620,000 | $3,100 |
| Seattle | 98101 | $850,000 | $3,600 |
| Austin | 78701 | $680,000 | $2,900 |
| Atlanta | 30301 | $420,000 | $2,200 |
| Denver | 80202 | $620,000 | $2,700 |
| Boston | 02101 | $950,000 | $4,000 |
| Phoenix | 85001 | $390,000 | $1,900 |
| Portland | 97201 | $590,000 | $2,600 |
| Nashville | 37201 | $480,000 | $2,400 |
| Raleigh | 27601 | $390,000 | $1,800 |
| Salt Lake City | 84101 | $520,000 | $2,300 |
| Minneapolis | 55401 | $360,000 | $1,900 |
| Las Vegas | 89101 | $380,000 | $1,800 |
| Orlando | 32801 | $360,000 | $2,000 |
| Pittsburgh | 15201 | $280,000 | $1,600 |
| Detroit | 48201 | $240,000 | $1,500 |
| Honolulu | 96801 | $780,000 | $3,200 |

For unlisted zip codes, the calculator retains the current input values.

## Design System

Built on the **Nexus Design System** with:

- Warm beige surfaces (light mode) / dark neutral surfaces (dark mode)
- Hydra Teal (`#01696f`) primary accent for "buy" data
- Costa Orange (`#da7101`) accent for "rent" data
- Fluid type scale with `clamp()` for responsive text
- 4px spacing grid for consistent rhythm
- WCAG AA contrast compliance
- All text on dark backgrounds uses white/light colors for strong contrast

## License

MIT License. See [LICENSE](LICENSE) for details.

## Disclaimer

This calculator is for educational purposes only and does not constitute financial advice. All projections are estimates based on user inputs and simplified assumptions. Actual results will vary. Consult a qualified financial advisor before making any real estate or investment decisions.
