# CLAUDE.md — Rent vs Buy Calculator

*Last updated: 03-11-26*

Monte Carlo rent-vs-buy simulator with 1,000 iterations, stochastic growth modeling (Box-Muller transform), and interactive Chart.js visualizations. Static SPA, no build step.

## Dev Commands

```bash
open index.html                    # open directly in browser
python3 -m http.server 8000       # or local dev server
```

## Project Structure

```
rent-vs-buy-calculator/
├── index.html       # markup + 18 configurable input parameters
├── app.js           # Monte Carlo engine + UI (46KB)
├── style.css        # main styles (18KB)
└── base.css         # Nexus design system base (8KB)
```

## Architecture Notes

- Full amortization math with remaining balance tracking
- Tax-aware: mortgage interest deduction, itemized vs standard
- Market data lookup for 20+ US cities
- Stochastic growth: home appreciation (±5%), rent (±2%), investments (±15%), inflation (±1%)
- Year-by-year table with 10th–90th percentile confidence bands
- 4 KPI cards: breakeven, probability, net worth, monthly cost
- Nexus design system (beige/warm darks, teal/orange accents, 4px grid)

## Gotchas

- No build step — Chart.js v4.4 loaded from CDN
- WCAG AA contrast compliance
- Unlisted zip codes retain current input values (no error)
- No deployment config yet — Vercel-ready as static site
