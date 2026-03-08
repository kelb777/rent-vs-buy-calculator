/* ============================================================
   app.js — Rent vs. Buy Calculator
   Monte Carlo Simulation Engine + UI
   ============================================================ */

'use strict';

// ─────────────────────────────────────────────
// THEME TOGGLE
// ─────────────────────────────────────────────
(function initTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector('[data-theme-toggle]');
  const SUN_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`;
  const MOON_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

  let theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);
  if (toggle) toggle.innerHTML = theme === 'dark' ? SUN_ICON : MOON_ICON;

  if (toggle) {
    toggle.addEventListener('click', () => {
      theme = theme === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', theme);
      toggle.innerHTML = theme === 'dark' ? SUN_ICON : MOON_ICON;
      toggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
      if (chartCumulative) updateChartColors();
    });
  }
})();

// ─────────────────────────────────────────────
// ZIP CODE MARKET DATA LOOKUP
// ─────────────────────────────────────────────
const MARKET_DATA = {
  '94105': { homePrice: 1200000, monthlyRent: 4200, propertyTax: 1.2 },  // San Francisco
  '10001': { homePrice: 1450000, monthlyRent: 5000, propertyTax: 1.0 },  // New York City
  '60601': { homePrice: 560000,  monthlyRent: 2800, propertyTax: 2.1 },  // Chicago
  '33101': { homePrice: 620000,  monthlyRent: 3100, propertyTax: 1.0 },  // Miami
  '98101': { homePrice: 850000,  monthlyRent: 3600, propertyTax: 1.0 },  // Seattle
  '78701': { homePrice: 680000,  monthlyRent: 2900, propertyTax: 2.2 },  // Austin
  '30301': { homePrice: 420000,  monthlyRent: 2200, propertyTax: 1.1 },  // Atlanta
  '80202': { homePrice: 620000,  monthlyRent: 2700, propertyTax: 0.6 },  // Denver
  '02101': { homePrice: 950000,  monthlyRent: 4000, propertyTax: 1.1 },  // Boston
  '85001': { homePrice: 390000,  monthlyRent: 1900, propertyTax: 0.7 },  // Phoenix
  '97201': { homePrice: 590000,  monthlyRent: 2600, propertyTax: 1.1 },  // Portland
  '37201': { homePrice: 480000,  monthlyRent: 2400, propertyTax: 0.7 },  // Nashville
  '27601': { homePrice: 390000,  monthlyRent: 1800, propertyTax: 0.9 },  // Raleigh
  '84101': { homePrice: 520000,  monthlyRent: 2300, propertyTax: 0.6 },  // Salt Lake City
  '55401': { homePrice: 360000,  monthlyRent: 1900, propertyTax: 1.1 },  // Minneapolis
  '89101': { homePrice: 380000,  monthlyRent: 1800, propertyTax: 0.7 },  // Las Vegas
  '32801': { homePrice: 360000,  monthlyRent: 2000, propertyTax: 1.0 },  // Orlando
  '15201': { homePrice: 280000,  monthlyRent: 1600, propertyTax: 1.5 },  // Pittsburgh
  '48201': { homePrice: 240000,  monthlyRent: 1500, propertyTax: 2.5 },  // Detroit
  '96801': { homePrice: 780000,  monthlyRent: 3200, propertyTax: 0.3 },  // Honolulu
};

// ─────────────────────────────────────────────
// DEFAULTS
// ─────────────────────────────────────────────
const DEFAULTS = {
  zip: '94105',
  radius: 10,
  homePrice: 850000,
  monthlyRent: 3500,
  downPayment: 20,
  mortgageRate: 6.5,
  loanTerm: 30,
  closingCosts: 3.0,
  propertyTax: 1.2,
  homeInsurance: 2400,
  maintenance: 1.0,
  hoa: 0,
  rentGrowth: 3.5,
  appreciation: 3.5,
  investmentReturn: 7.0,
  inflation: 2.5,
  taxBracket: 24,
  filingStatus: 'single',
};

const STANDARD_DEDUCTION = {
  single: 14600,
  married: 29200,
};

// ─────────────────────────────────────────────
// DOM REFERENCES
// ─────────────────────────────────────────────
const $ = (id) => document.getElementById(id);

const inputs = {
  zip:              $('input-zip'),
  radius:           $('input-radius'),
  homePrice:        $('input-home-price'),
  monthlyRent:      $('input-monthly-rent'),
  downPayment:      $('input-down-payment'),
  mortgageRate:     $('input-mortgage-rate'),
  loanTerm:         $('input-loan-term'),
  closingCosts:     $('input-closing-costs'),
  propertyTax:      $('input-property-tax'),
  homeInsurance:    $('input-home-insurance'),
  maintenance:      $('input-maintenance'),
  hoa:              $('input-hoa'),
  rentGrowth:       $('input-rent-growth'),
  appreciation:     $('input-appreciation'),
  investmentReturn: $('input-investment-return'),
  inflation:        $('input-inflation'),
  taxBracket:       $('input-tax-bracket'),
  filingStatus:     $('input-filing-status'),
};

const displays = {
  radius:           $('display-radius'),
  downPayment:      $('display-down-payment'),
  mortgageRate:     $('display-mortgage-rate'),
  closingCosts:     $('display-closing-costs'),
  propertyTax:      $('display-property-tax'),
  maintenance:      $('display-maintenance'),
  rentGrowth:       $('display-rent-growth'),
  appreciation:     $('display-appreciation'),
  investmentReturn: $('display-investment-return'),
  inflation:        $('display-inflation'),
  taxBracket:       $('display-tax-bracket'),
};

// ─────────────────────────────────────────────
// SLIDER DISPLAY SYNC
// ─────────────────────────────────────────────
function syncDisplays() {
  displays.radius.textContent          = `${inputs.radius.value} mi`;
  displays.downPayment.textContent     = `${parseFloat(inputs.downPayment.value).toFixed(1)}%`;
  displays.mortgageRate.textContent    = `${parseFloat(inputs.mortgageRate.value).toFixed(2)}%`;
  displays.closingCosts.textContent    = `${parseFloat(inputs.closingCosts.value).toFixed(1)}%`;
  displays.propertyTax.textContent     = `${parseFloat(inputs.propertyTax.value).toFixed(2)}%`;
  displays.maintenance.textContent     = `${parseFloat(inputs.maintenance.value).toFixed(1)}%`;
  displays.rentGrowth.textContent      = `${parseFloat(inputs.rentGrowth.value).toFixed(1)}%`;
  displays.appreciation.textContent    = `${parseFloat(inputs.appreciation.value).toFixed(1)}%`;
  displays.investmentReturn.textContent= `${parseFloat(inputs.investmentReturn.value).toFixed(1)}%`;
  displays.inflation.textContent       = `${parseFloat(inputs.inflation.value).toFixed(1)}%`;
  displays.taxBracket.textContent      = `${inputs.taxBracket.value}%`;
}

Object.values(inputs).forEach(el => {
  if (el) el.addEventListener('input', syncDisplays);
});
syncDisplays();

// ─────────────────────────────────────────────
// COLLAPSIBLE INPUT GROUPS
// ─────────────────────────────────────────────
document.querySelectorAll('.input-group-header').forEach(header => {
  const group = header.closest('.input-group');
  const body  = group.querySelector('.input-group-body');

  // Set initial max-height
  body.style.maxHeight = body.scrollHeight + 'px';

  const toggle = () => {
    const isCollapsed = group.classList.toggle('collapsed');
    header.setAttribute('aria-expanded', !isCollapsed);
    if (!isCollapsed) {
      body.style.maxHeight = body.scrollHeight + 'px';
    }
  };

  header.addEventListener('click', toggle);
  header.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
});

// ─────────────────────────────────────────────
// COLLAPSIBLE TABLE
// ─────────────────────────────────────────────
const tableSection = $('table-section');
const tableHeader  = tableSection ? tableSection.querySelector('.table-section-header') : null;
if (tableHeader) {
  tableHeader.addEventListener('click', () => {
    tableSection.classList.toggle('collapsed');
    const isCollapsed = tableSection.classList.contains('collapsed');
    tableHeader.setAttribute('aria-expanded', !isCollapsed);
  });
  tableHeader.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tableHeader.click(); }
  });
}

// ─────────────────────────────────────────────
// RESET TO DEFAULTS
// ─────────────────────────────────────────────
$('btn-reset').addEventListener('click', () => {
  inputs.zip.value             = DEFAULTS.zip;
  inputs.radius.value          = DEFAULTS.radius;
  inputs.homePrice.value       = DEFAULTS.homePrice;
  inputs.monthlyRent.value     = DEFAULTS.monthlyRent;
  inputs.downPayment.value     = DEFAULTS.downPayment;
  inputs.mortgageRate.value    = DEFAULTS.mortgageRate;
  inputs.loanTerm.value        = DEFAULTS.loanTerm;
  inputs.closingCosts.value    = DEFAULTS.closingCosts;
  inputs.propertyTax.value     = DEFAULTS.propertyTax;
  inputs.homeInsurance.value   = DEFAULTS.homeInsurance;
  inputs.maintenance.value     = DEFAULTS.maintenance;
  inputs.hoa.value             = DEFAULTS.hoa;
  inputs.rentGrowth.value      = DEFAULTS.rentGrowth;
  inputs.appreciation.value    = DEFAULTS.appreciation;
  inputs.investmentReturn.value= DEFAULTS.investmentReturn;
  inputs.inflation.value       = DEFAULTS.inflation;
  inputs.taxBracket.value      = DEFAULTS.taxBracket;
  inputs.filingStatus.value    = DEFAULTS.filingStatus;
  syncDisplays();
  clearValidation();
});

// ─────────────────────────────────────────────
// FETCH MARKET DATA (simulated)
// ─────────────────────────────────────────────
$('btn-fetch').addEventListener('click', async () => {
  const zip = inputs.zip.value.trim();
  const fetchBtn = $('btn-fetch');
  const loadingEl = $('fetch-loading');
  const historicalCard = $('historical-card');
  const historicalText = $('historical-card-text');

  fetchBtn.disabled = true;
  loadingEl.classList.add('visible');
  historicalCard.classList.remove('visible');

  await delay(1500);

  loadingEl.classList.remove('visible');
  fetchBtn.disabled = false;

  const data = MARKET_DATA[zip];
  if (data) {
    inputs.homePrice.value     = data.homePrice;
    inputs.monthlyRent.value   = data.monthlyRent;
    inputs.propertyTax.value   = data.propertyTax;
    syncDisplays();
    historicalText.textContent = `96 months of property data loaded for ${zip}`;
  } else {
    historicalText.textContent = `No specific data for ${zip} — using current values`;
  }
  historicalCard.classList.add('visible');
});

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─────────────────────────────────────────────
// INPUT VALIDATION
// ─────────────────────────────────────────────
function validateInputs() {
  let valid = true;
  clearValidation();

  const checks = [
    { el: inputs.homePrice,      min: 50000,  max: 10000000, label: 'Home Price' },
    { el: inputs.monthlyRent,    min: 100,    max: 50000,    label: 'Monthly Rent' },
    { el: inputs.homeInsurance,  min: 0,      max: 100000,   label: 'Home Insurance' },
    { el: inputs.hoa,            min: 0,      max: 20000,    label: 'HOA' },
  ];

  checks.forEach(({ el, min, max }) => {
    const val = parseFloat(el.value);
    if (isNaN(val) || val < min || val > max) {
      el.classList.add('invalid');
      valid = false;
    }
  });

  return valid;
}

function clearValidation() {
  document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
}

// ─────────────────────────────────────────────
// NORMAL DISTRIBUTION (Box-Muller Transform)
// ─────────────────────────────────────────────
function randomNormal(mean, stddev) {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + z * stddev;
}

// ─────────────────────────────────────────────
// PERCENTILE HELPER
// ─────────────────────────────────────────────
function percentile(arr, p) {
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

// ─────────────────────────────────────────────
// MORTGAGE PAYMENT CALCULATOR
// ─────────────────────────────────────────────
function calcMonthlyPayment(principal, annualRate, termYears) {
  const r = (annualRate / 100) / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
}

// ─────────────────────────────────────────────
// REMAINING LOAN BALANCE
// ─────────────────────────────────────────────
function remainingBalance(principal, annualRate, termYears, yearsElapsed) {
  const r = (annualRate / 100) / 12;
  const n = termYears * 12;
  const k = yearsElapsed * 12;
  if (r === 0) return principal * (1 - k / n);
  const numerator   = Math.pow(1 + r, n) - Math.pow(1 + r, k);
  const denominator = Math.pow(1 + r, n) - 1;
  return principal * (numerator / denominator);
}

// ─────────────────────────────────────────────
// ANNUAL INTEREST PAID IN YEAR
// ─────────────────────────────────────────────
function annualInterestPaid(principal, annualRate, termYears, year) {
  // Sum up monthly interest for each month in the year
  const r = (annualRate / 100) / 12;
  const n = termYears * 12;
  const monthlyPayment = calcMonthlyPayment(principal, annualRate, termYears);
  let balance = remainingBalance(principal, annualRate, termYears, year - 1);
  let totalInterest = 0;
  for (let m = 0; m < 12; m++) {
    if (year * 12 - 12 + m >= n) break;
    const interestPayment = balance * r;
    totalInterest += interestPayment;
    balance -= (monthlyPayment - interestPayment);
  }
  return totalInterest;
}

// ─────────────────────────────────────────────
// SINGLE SIMULATION ITERATION
// ─────────────────────────────────────────────
function runIteration(params) {
  const {
    homePrice, monthlyRent, downPaymentPct, mortgageRate, loanTerm,
    closingCostsPct, propertyTaxRate, homeInsurance, maintenanceRate,
    hoa, rentGrowthMean, appreciationMean, investmentReturnMean,
    inflationMean, taxBracket, filingStatus
  } = params;

  const downPayment    = homePrice * (downPaymentPct / 100);
  const loanAmount     = homePrice - downPayment;
  const closingCosts   = homePrice * (closingCostsPct / 100);
  const monthlyPayment = calcMonthlyPayment(loanAmount, mortgageRate, loanTerm);
  const stdDeduction   = STANDARD_DEDUCTION[filingStatus] || 14600;

  // Buyer's opportunity cost: the down payment + closing costs could have been invested
  // We track this by adding it to the investment portfolio for the renter
  const initialInvestment = downPayment + closingCosts;

  // Year-by-year state
  let homeValue          = homePrice;
  let investBalance      = initialInvestment; // renter invests down payment equivalent
  let rentMonthly        = monthlyRent;
  let insuranceAnnual    = homeInsurance;
  let hoaMonthly         = hoa;
  let cumulativeBuyCost  = closingCosts + downPayment; // down + closing up front
  let cumulativeRentCost = 0;

  const yearlyResults = [];

  for (let yr = 1; yr <= 30; yr++) {
    // Sample stochastic rates
    const appRate    = randomNormal(appreciationMean    / 100, 0.05);
    const rentRate   = randomNormal(rentGrowthMean      / 100, 0.02);
    const invRate    = randomNormal(investmentReturnMean/ 100, 0.15);
    const infRate    = randomNormal(inflationMean       / 100, 0.01);

    // Home appreciates
    homeValue *= (1 + appRate);

    // Inflation grows: insurance, hoa
    if (yr > 1) {
      insuranceAnnual *= (1 + Math.max(infRate, 0));
      hoaMonthly      *= (1 + Math.max(infRate, 0));
    }

    // ---- BUYING COSTS THIS YEAR ----
    const annualMortgage   = monthlyPayment * 12;
    const annualPropertyTax= homeValue * (propertyTaxRate / 100);
    const annualMaintenance= homeValue * (maintenanceRate / 100);
    const annualHOA        = hoaMonthly * 12;
    const annualInterest   = annualInterestPaid(loanAmount, mortgageRate, loanTerm, yr);

    // Mortgage interest deduction: only if itemizing makes sense
    const potentialItemized = annualInterest + annualPropertyTax;
    const deductionBenefit  = potentialItemized > stdDeduction
      ? (potentialItemized - stdDeduction) * (taxBracket / 100)
      : 0;

    const totalBuyCostYear = annualMortgage + annualPropertyTax + insuranceAnnual
                           + annualMaintenance + annualHOA - deductionBenefit;

    cumulativeBuyCost += totalBuyCostYear;

    // ---- RENTING COSTS THIS YEAR ----
    if (yr > 1) rentMonthly *= (1 + Math.max(rentRate, 0));
    const annualRent = rentMonthly * 12;
    cumulativeRentCost += annualRent;

    // ---- RENTER INVESTS THE DIFFERENCE ----
    // Monthly net cash difference between buying and renting
    const buyMonthly  = totalBuyCostYear / 12;
    const rentMonthlyEff = annualRent / 12;
    const extraSavings = buyMonthly - rentMonthlyEff; // positive = buy costs more, renter invests this

    // Invest the savings monthly at the sampled rate
    investBalance *= (1 + Math.max(invRate, 0));
    if (extraSavings > 0) {
      // Renter invests the monthly difference throughout the year (approximate as lump sum at year end)
      investBalance += extraSavings * 12;
    } else {
      // Buyer saves money monthly — they invest this surplus
      // (in this model the buyer pays less; that's accounted for separately via equity)
      // We don't reduce renter's portfolio here to avoid double-counting
    }

    // ---- NET WORTH ----
    const loanBalance  = yr <= loanTerm ? remainingBalance(loanAmount, mortgageRate, loanTerm, yr) : 0;
    const homeEquity   = homeValue - loanBalance;
    const sellingCosts = homeValue * 0.06;
    const buyNetWorth  = homeEquity - sellingCosts;
    const rentNetWorth = investBalance;
    const netBenefit   = buyNetWorth - rentNetWorth;

    yearlyResults.push({
      year:            yr,
      monthlyMortgage: monthlyPayment,
      monthlyRent:     rentMonthly,
      homeEquity,
      investBalance,
      cumulativeBuyCost,
      cumulativeRentCost,
      buyNetWorth,
      rentNetWorth,
      netBenefit,
    });
  }

  return yearlyResults;
}

// ─────────────────────────────────────────────
// MONTE CARLO: RUN ALL ITERATIONS
// ─────────────────────────────────────────────
async function runMonteCarlo(params, onProgress) {
  const N_ITERATIONS = 1000;
  const CHUNK_SIZE   = 100;

  // allResults[yr][iteration] = { netBenefit, buyNetWorth, rentNetWorth, cumBuy, cumRent, ...}
  const allNetBenefit    = Array.from({ length: 30 }, () => []);
  const allBuyNetWorth   = Array.from({ length: 30 }, () => []);
  const allRentNetWorth  = Array.from({ length: 30 }, () => []);
  const allCumBuy        = Array.from({ length: 30 }, () => []);
  const allCumRent       = Array.from({ length: 30 }, () => []);
  const allHomeEquity    = Array.from({ length: 30 }, () => []);
  const allInvBalance    = Array.from({ length: 30 }, () => []);
  const allMonthlyRent   = Array.from({ length: 30 }, () => []);

  let done = 0;

  while (done < N_ITERATIONS) {
    const chunk = Math.min(CHUNK_SIZE, N_ITERATIONS - done);

    for (let i = 0; i < chunk; i++) {
      const result = runIteration(params);
      result.forEach((yr, idx) => {
        allNetBenefit[idx].push(yr.netBenefit);
        allBuyNetWorth[idx].push(yr.buyNetWorth);
        allRentNetWorth[idx].push(yr.rentNetWorth);
        allCumBuy[idx].push(yr.cumulativeBuyCost);
        allCumRent[idx].push(yr.cumulativeRentCost);
        allHomeEquity[idx].push(yr.homeEquity);
        allInvBalance[idx].push(yr.investBalance);
        allMonthlyRent[idx].push(yr.monthlyRent);
      });
    }

    done += chunk;
    if (onProgress) onProgress(done / N_ITERATIONS);

    // Yield to browser
    await new Promise(r => requestAnimationFrame(r));
  }

  // Compute percentiles for each year
  const summary = [];
  for (let yr = 0; yr < 30; yr++) {
    summary.push({
      year:              yr + 1,
      netBenefit_p10:    percentile(allNetBenefit[yr], 10),
      netBenefit_p25:    percentile(allNetBenefit[yr], 25),
      netBenefit_p50:    percentile(allNetBenefit[yr], 50),
      netBenefit_p75:    percentile(allNetBenefit[yr], 75),
      netBenefit_p90:    percentile(allNetBenefit[yr], 90),
      buyNetWorth_p50:   percentile(allBuyNetWorth[yr], 50),
      rentNetWorth_p50:  percentile(allRentNetWorth[yr], 50),
      cumBuy_p10:        percentile(allCumBuy[yr], 10),
      cumBuy_p50:        percentile(allCumBuy[yr], 50),
      cumBuy_p90:        percentile(allCumBuy[yr], 90),
      cumRent_p10:       percentile(allCumRent[yr], 10),
      cumRent_p50:       percentile(allCumRent[yr], 50),
      cumRent_p90:       percentile(allCumRent[yr], 90),
      homeEquity_p50:    percentile(allHomeEquity[yr], 50),
      investBalance_p50: percentile(allInvBalance[yr], 50),
      monthlyRent_p50:   percentile(allMonthlyRent[yr], 50),
    });
  }

  // Year 10 distribution for histogram
  const yr10NetBenefit = allNetBenefit[9].slice();

  // Probability buy wins at year 10
  const probBuyWins10 = allNetBenefit[9].filter(v => v > 0).length / N_ITERATIONS;

  // Net worth difference at year 30 (median)
  const nwDiff30 = percentile(allNetBenefit[29], 50);

  return { summary, yr10NetBenefit, probBuyWins10, nwDiff30 };
}

// ─────────────────────────────────────────────
// NUMBER FORMATTING
// ─────────────────────────────────────────────
function fmtDollar(val) {
  const abs = Math.abs(val);
  const prefix = val < 0 ? '-$' : '$';
  return prefix + Math.round(abs).toLocaleString('en-US');
}

function fmtDollarShort(val) {
  const abs = Math.abs(val);
  const prefix = val < 0 ? '-$' : '$';
  if (abs >= 1e6) return `${prefix}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${prefix}${(abs / 1e3).toFixed(0)}K`;
  return `${prefix}${Math.round(abs).toLocaleString('en-US')}`;
}

function fmtPct(val) {
  return `${(val * 100).toFixed(1)}%`;
}

// ─────────────────────────────────────────────
// CHART INSTANCES
// ─────────────────────────────────────────────
let chartCumulative    = null;
let chartDistribution  = null;

function getCSSVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function getChartColors() {
  return {
    buy:      getCSSVar('--chart-buy'),
    buyFill:  getCSSVar('--chart-buy-fill'),
    rent:     getCSSVar('--chart-rent'),
    rentFill: getCSSVar('--chart-rent-fill'),
    grid:     getCSSVar('--chart-grid'),
    text:     getCSSVar('--chart-text'),
    bg:       getCSSVar('--chart-bg'),
  };
}

function getChartDefaults() {
  const c = getChartColors();
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 600, easing: 'easeInOutQuart' },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: getCSSVar('--color-text'),
        titleColor: getCSSVar('--color-text-inverse'),
        bodyColor: getCSSVar('--color-text-inverse'),
        borderColor: getCSSVar('--color-border'),
        borderWidth: 1,
        padding: 10,
        cornerRadius: 6,
        callbacks: {
          label: (ctx) => {
            const val = ctx.parsed.y;
            return ` ${ctx.dataset.label}: ${fmtDollar(val)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid:  { color: c.grid },
        ticks: { color: c.text, font: { family: "'DM Sans', sans-serif", size: 11 } },
        border: { color: getCSSVar('--color-border') },
      },
      y: {
        grid:  { color: c.grid },
        ticks: {
          color: c.text,
          font:  { family: "'DM Sans', sans-serif", size: 11 },
          callback: (v) => fmtDollarShort(v),
        },
        border: { color: getCSSVar('--color-border') },
      }
    }
  };
}

function updateChartColors() {
  if (!chartCumulative && !chartDistribution) return;
  const c = getChartColors();
  const textColor = c.text;

  const updateScale = (chart) => {
    if (!chart) return;
    if (chart.options.scales) {
      ['x', 'y'].forEach(axis => {
        if (chart.options.scales[axis]) {
          chart.options.scales[axis].grid.color  = c.grid;
          chart.options.scales[axis].ticks.color = textColor;
          chart.options.scales[axis].border.color = getCSSVar('--color-border');
        }
      });
    }
    chart.options.plugins.tooltip.backgroundColor = getCSSVar('--color-text');
    chart.options.plugins.tooltip.titleColor       = getCSSVar('--color-text-inverse');
    chart.options.plugins.tooltip.bodyColor        = getCSSVar('--color-text-inverse');
    chart.update('none');
  };

  if (chartCumulative) {
    chartCumulative.data.datasets[0].borderColor       = c.buy;
    chartCumulative.data.datasets[0].backgroundColor   = c.buyFill;
    chartCumulative.data.datasets[1].borderColor       = c.buyFill;
    chartCumulative.data.datasets[1].backgroundColor   = c.buyFill;
    chartCumulative.data.datasets[2].borderColor       = c.buyFill;
    chartCumulative.data.datasets[2].backgroundColor   = c.buyFill;
    chartCumulative.data.datasets[3].borderColor       = c.rent;
    chartCumulative.data.datasets[3].backgroundColor   = c.rentFill;
    chartCumulative.data.datasets[4].borderColor       = c.rentFill;
    chartCumulative.data.datasets[4].backgroundColor   = c.rentFill;
    chartCumulative.data.datasets[5].borderColor       = c.rentFill;
    chartCumulative.data.datasets[5].backgroundColor   = c.rentFill;
    updateScale(chartCumulative);
  }

  if (chartDistribution) {
    updateScale(chartDistribution);
  }
}

// ─────────────────────────────────────────────
// BUILD CUMULATIVE COST CHART
// ─────────────────────────────────────────────
function buildCumulativeChart(summary, breakevenYear) {
  const c = getChartColors();
  const labels = summary.map(s => `Yr ${s.year}`);

  const buyP50  = summary.map(s => s.cumBuy_p50);
  const buyP10  = summary.map(s => s.cumBuy_p10);
  const buyP90  = summary.map(s => s.cumBuy_p90);
  const rentP50 = summary.map(s => s.cumRent_p50);
  const rentP10 = summary.map(s => s.cumRent_p10);
  const rentP90 = summary.map(s => s.cumRent_p90);

  if (chartCumulative) {
    chartCumulative.destroy();
    chartCumulative = null;
  }

  const ctx = document.getElementById('chart-cumulative').getContext('2d');
  const opts = getChartDefaults();

  // Breakeven annotation as plugin
  const breakevenPlugin = {
    id: 'breakevenLine',
    afterDraw(chart) {
      if (!breakevenYear || breakevenYear < 1 || breakevenYear > 30) return;
      const { ctx: c2, chartArea, scales } = chart;
      const x = scales.x.getPixelForValue(breakevenYear - 1);
      c2.save();
      c2.strokeStyle = getCSSVar('--color-text-muted');
      c2.lineWidth = 1.5;
      c2.setLineDash([5, 5]);
      c2.beginPath();
      c2.moveTo(x, chartArea.top);
      c2.lineTo(x, chartArea.bottom);
      c2.stroke();
      c2.setLineDash([]);
      // Label
      c2.fillStyle = getCSSVar('--color-text-muted');
      c2.font = `600 10px 'DM Sans', sans-serif`;
      c2.textAlign = 'center';
      const label = `Breakeven Yr ${breakevenYear}`;
      const lw = c2.measureText(label).width + 12;
      const lh = 18;
      const lx = x - lw / 2;
      const ly = chartArea.top + 6;
      c2.fillStyle = getCSSVar('--color-surface');
      c2.strokeStyle = getCSSVar('--color-border');
      c2.lineWidth = 1;
      c2.setLineDash([]);
      c2.beginPath();
      if (c2.roundRect) {
        c2.roundRect(lx, ly, lw, lh, 4);
      } else {
        c2.rect(lx, ly, lw, lh);
      }
      c2.fill();
      c2.stroke();
      c2.fillStyle = getCSSVar('--color-text-muted');
      c2.font = `500 10px 'DM Sans', sans-serif`;
      c2.textAlign = 'center';
      c2.fillText(label, x, ly + lh / 2 + 4);
      c2.restore();
    }
  };

  opts.plugins.tooltip.callbacks = {
    title: (items) => `Year ${items[0].label.replace('Yr ', '')}`,
    label: (ctx) => {
      const labels = ['Buy (median)', 'Buy (10th %ile)', 'Buy (90th %ile)', 'Rent (median)', 'Rent (10th %ile)', 'Rent (90th %ile)'];
      return ` ${labels[ctx.datasetIndex]}: ${fmtDollar(ctx.parsed.y)}`;
    },
    filter: (item) => item.datasetIndex === 0 || item.datasetIndex === 3,
  };

  chartCumulative = new Chart(ctx, {
    type: 'line',
    plugins: [breakevenPlugin],
    data: {
      labels,
      datasets: [
        {
          label: 'Buy (median)',
          data: buyP50,
          borderColor: c.buy,
          backgroundColor: 'transparent',
          borderWidth: 2.5,
          tension: 0.3,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: c.buy,
          order: 1,
        },
        {
          label: 'Buy P10',
          data: buyP10,
          borderColor: 'transparent',
          backgroundColor: c.buyFill,
          borderWidth: 0,
          tension: 0.3,
          pointRadius: 0,
          fill: false,
          order: 2,
        },
        {
          label: 'Buy P90',
          data: buyP90,
          borderColor: 'transparent',
          backgroundColor: c.buyFill,
          borderWidth: 0,
          tension: 0.3,
          pointRadius: 0,
          fill: '-1',  // Fill between P10 and P90
          order: 2,
        },
        {
          label: 'Rent (median)',
          data: rentP50,
          borderColor: c.rent,
          backgroundColor: 'transparent',
          borderWidth: 2.5,
          tension: 0.3,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: c.rent,
          order: 1,
        },
        {
          label: 'Rent P10',
          data: rentP10,
          borderColor: 'transparent',
          backgroundColor: c.rentFill,
          borderWidth: 0,
          tension: 0.3,
          pointRadius: 0,
          fill: false,
          order: 2,
        },
        {
          label: 'Rent P90',
          data: rentP90,
          borderColor: 'transparent',
          backgroundColor: c.rentFill,
          borderWidth: 0,
          tension: 0.3,
          pointRadius: 0,
          fill: '-1',
          order: 2,
        },
      ]
    },
    options: opts,
  });
}

// ─────────────────────────────────────────────
// BUILD DISTRIBUTION CHART
// ─────────────────────────────────────────────
function buildDistributionChart(yr10Data) {
  const c = getChartColors();

  if (chartDistribution) {
    chartDistribution.destroy();
    chartDistribution = null;
  }

  // Build histogram bins
  const sorted = [...yr10Data].sort((a, b) => a - b);
  const minVal = sorted[0];
  const maxVal = sorted[sorted.length - 1];
  const N_BINS = 30;
  const binSize = (maxVal - minVal) / N_BINS;

  const bins = [];
  for (let i = 0; i < N_BINS; i++) {
    bins.push({
      min: minVal + i * binSize,
      max: minVal + (i + 1) * binSize,
      count: 0,
    });
  }

  yr10Data.forEach(val => {
    const idx = Math.min(Math.floor((val - minVal) / binSize), N_BINS - 1);
    if (idx >= 0) bins[idx].count++;
  });

  const labels     = bins.map(b => fmtDollarShort((b.min + b.max) / 2));
  const counts     = bins.map(b => b.count);
  const barColors  = bins.map(b => (b.max <= 0 ? c.rent : c.buy));
  // Bars straddling zero: use teal if midpoint > 0
  const midpoints  = bins.map(b => (b.min + b.max) / 2);
  const bgColors   = midpoints.map(m => m < 0 ? c.rent : c.buy);

  const ctx = document.getElementById('chart-distribution').getContext('2d');
  const opts = getChartDefaults();

  // Zero-line plugin
  const zeroPlugin = {
    id: 'zeroLine',
    afterDraw(chart) {
      const { ctx: c2, chartArea, scales } = chart;
      // Find x position of $0
      const zeroX = scales.x.getPixelForValue(
        bins.findIndex(b => b.min <= 0 && b.max >= 0)
      );
      if (!zeroX) return;
      c2.save();
      c2.strokeStyle = getCSSVar('--color-text');
      c2.lineWidth   = 1.5;
      c2.setLineDash([4, 4]);
      c2.beginPath();
      c2.moveTo(zeroX, chartArea.top);
      c2.lineTo(zeroX, chartArea.bottom);
      c2.stroke();
      c2.setLineDash([]);
      // Label
      c2.fillStyle   = getCSSVar('--color-text');
      c2.font        = `500 10px 'DM Sans', sans-serif`;
      c2.textAlign   = 'center';
      c2.fillText('Breakeven', zeroX, chartArea.top + 14);
      c2.restore();
    }
  };

  opts.scales.x.ticks.maxTicksLimit = 8;
  opts.scales.y.title = {
    display: true,
    text: 'Simulation Count',
    color: getCSSVar('--chart-text'),
    font: { family: "'DM Sans', sans-serif", size: 11 }
  };
  opts.plugins.tooltip.callbacks = {
    title: (items) => {
      const b = bins[items[0].dataIndex];
      return `${fmtDollarShort(b.min)} to ${fmtDollarShort(b.max)}`;
    },
    label: (ctx) => ` ${ctx.parsed.y} simulations`,
  };

  chartDistribution = new Chart(ctx, {
    type: 'bar',
    plugins: [zeroPlugin],
    data: {
      labels,
      datasets: [{
        label: 'Outcome Count',
        data: counts,
        backgroundColor: bgColors,
        borderRadius: 2,
        borderSkipped: false,
      }]
    },
    options: {
      ...opts,
      plugins: {
        ...opts.plugins,
        legend: { display: false }
      }
    },
  });
}

// ─────────────────────────────────────────────
// POPULATE TABLE
// ─────────────────────────────────────────────
function populateTable(summary, monthlyPayment) {
  const tbody = $('table-body');
  tbody.innerHTML = '';

  summary.forEach(row => {
    const diff = row.netBenefit_p50;
    const diffClass = diff >= 0 ? 'positive' : 'negative';
    const diffStr   = diff >= 0 ? `+${fmtDollarShort(diff)}` : fmtDollarShort(diff);

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>Yr ${row.year}</td>
      <td>${fmtDollar(monthlyPayment)}</td>
      <td>${fmtDollar(row.monthlyRent_p50)}</td>
      <td>${fmtDollar(row.homeEquity_p50)}</td>
      <td>${fmtDollar(row.investBalance_p50)}</td>
      <td>${fmtDollar(row.cumBuy_p50)}</td>
      <td>${fmtDollar(row.cumRent_p50)}</td>
      <td class="${diffClass}">${diffStr}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Add monthlyRent_p50 to summary
function enrichSummaryWithRent(summary, params) {
  let rent = params.monthlyRent;
  summary.forEach((row, i) => {
    if (i > 0) rent *= (1 + params.rentGrowthMean / 100);
    row.monthlyRent_p50 = rent;
  });
  return summary;
}

// ─────────────────────────────────────────────
// UPDATE KPI CARDS
// ─────────────────────────────────────────────
function updateKPIs(summary, probBuyWins10, nwDiff30, params, monthlyPayment) {
  // Breakeven year
  let breakevenYear = null;
  for (const row of summary) {
    if (row.netBenefit_p50 > 0) {
      breakevenYear = row.year;
      break;
    }
  }

  const beEl = $('kpi-breakeven-val');
  const prEl = $('kpi-prob-val');
  const dfEl = $('kpi-diff-val');
  const moEl = $('kpi-monthly-val');

  beEl.textContent = breakevenYear ? `Year ${breakevenYear}` : 'Never (30yr)';
  beEl.className   = 'kpi-value ' + (breakevenYear ? 'buy-positive' : '');

  prEl.textContent = `${(probBuyWins10 * 100).toFixed(0)}%`;
  prEl.className   = 'kpi-value ' + (probBuyWins10 >= 0.5 ? 'buy-positive' : 'rent-positive');

  dfEl.textContent = (nwDiff30 >= 0 ? '+' : '') + fmtDollarShort(nwDiff30);
  dfEl.className   = 'kpi-value ' + (nwDiff30 >= 0 ? 'buy-positive' : 'rent-positive');

  // Monthly cost difference year 1
  const downPayment    = params.homePrice * (params.downPaymentPct / 100);
  const loanAmount     = params.homePrice - downPayment;
  const annualPropTax  = params.homePrice * (params.propertyTaxRate / 100);
  const annualMaint    = params.homePrice * (params.maintenanceRate / 100);
  const totalBuyMonthly= monthlyPayment + (annualPropTax / 12) + (params.homeInsurance / 12) + (annualMaint / 12) + params.hoa;
  const monthlyDiff    = totalBuyMonthly - params.monthlyRent;

  if (monthlyDiff > 0) {
    moEl.textContent = `+${fmtDollarShort(monthlyDiff)}/mo`;
    moEl.className   = 'kpi-value rent-positive';
    $('kpi-monthly-sub').textContent = 'more than renting per month';
  } else if (monthlyDiff < 0) {
    moEl.textContent = `${fmtDollarShort(monthlyDiff)}/mo`;
    moEl.className   = 'kpi-value buy-positive';
    $('kpi-monthly-sub').textContent = 'less than renting per month';
  } else {
    moEl.textContent = 'Equal';
    moEl.className   = 'kpi-value';
    $('kpi-monthly-sub').textContent = 'same as renting';
  }

  return breakevenYear;
}

// ─────────────────────────────────────────────
// ANIMATE KPI CARDS IN
// ─────────────────────────────────────────────
function animateKPIs() {
  const cards = document.querySelectorAll('.kpi-card');
  cards.forEach((card, i) => {
    card.classList.remove('animate-in');
    setTimeout(() => {
      requestAnimationFrame(() => card.classList.add('animate-in'));
    }, i * 80);
  });
}

// ─────────────────────────────────────────────
// MAIN RUN SIMULATION
// ─────────────────────────────────────────────
async function runSimulation() {
  if (!validateInputs()) return;

  const btnRun      = $('btn-run');
  const progressWrap= $('progress-wrap');
  const progressFill= $('progress-fill');
  const progressPct = $('progress-pct');
  const emptyState  = $('empty-state');
  const resultsContent = $('results-content');

  // Disable button, show progress
  btnRun.disabled = true;
  btnRun.innerHTML = `<div class="spinner"></div> Running…`;
  progressWrap.classList.add('visible');
  progressFill.style.width = '0%';
  progressPct.textContent  = '0%';

  const params = {
    homePrice:          parseFloat(inputs.homePrice.value),
    monthlyRent:        parseFloat(inputs.monthlyRent.value),
    downPaymentPct:     parseFloat(inputs.downPayment.value),
    mortgageRate:       parseFloat(inputs.mortgageRate.value),
    loanTerm:           parseInt(inputs.loanTerm.value),
    closingCostsPct:    parseFloat(inputs.closingCosts.value),
    propertyTaxRate:    parseFloat(inputs.propertyTax.value),
    homeInsurance:      parseFloat(inputs.homeInsurance.value),
    maintenanceRate:    parseFloat(inputs.maintenance.value),
    hoa:                parseFloat(inputs.hoa.value),
    rentGrowthMean:     parseFloat(inputs.rentGrowth.value),
    appreciationMean:   parseFloat(inputs.appreciation.value),
    investmentReturnMean: parseFloat(inputs.investmentReturn.value),
    inflationMean:      parseFloat(inputs.inflation.value),
    taxBracket:         parseFloat(inputs.taxBracket.value),
    filingStatus:       inputs.filingStatus.value,
  };

  // Compute monthly payment (deterministic)
  const downPayment    = params.homePrice * (params.downPaymentPct / 100);
  const loanAmount     = params.homePrice - downPayment;
  const monthlyPayment = calcMonthlyPayment(loanAmount, params.mortgageRate, params.loanTerm);

  // Progress animation: smoothly fill bar during simulation
  let animProgress = 0;
  let simulationProgress = 0;

  const animateProgress = () => {
    if (animProgress < simulationProgress) {
      animProgress = Math.min(animProgress + 0.008, simulationProgress);
      const pct = Math.round(animProgress * 100);
      progressFill.style.width = `${pct}%`;
      progressPct.textContent  = `${pct}%`;
    }
    if (animProgress < 1) requestAnimationFrame(animateProgress);
  };
  requestAnimationFrame(animateProgress);

  // Run Monte Carlo
  const { summary, yr10NetBenefit, probBuyWins10, nwDiff30 } = await runMonteCarlo(
    params,
    (p) => { simulationProgress = p; }
  );

  // Finalize progress
  simulationProgress = 1;
  animProgress       = 1;
  progressFill.style.width = '100%';
  progressPct.textContent  = '100%';

  // Brief pause for animation
  await delay(200);

  // Enrich summary with rent
  enrichSummaryWithRent(summary, params);

  // Show results
  emptyState.style.display = 'none';
  resultsContent.style.display = 'flex';

  // KPIs
  const breakevenYear = updateKPIs(summary, probBuyWins10, nwDiff30, params, monthlyPayment);
  animateKPIs();

  // Charts
  await delay(50);
  buildCumulativeChart(summary, breakevenYear);
  buildDistributionChart(yr10NetBenefit);

  // Table
  populateTable(summary, monthlyPayment);

  // Reset button
  btnRun.disabled = false;
  btnRun.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg> Run Simulation`;
  progressWrap.classList.remove('visible');

  // Smooth scroll to results
  setTimeout(() => {
    $('results-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

$('btn-run').addEventListener('click', runSimulation);

// ─────────────────────────────────────────────
// RESIZE: redraw charts on window resize
// ─────────────────────────────────────────────
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (chartCumulative)   chartCumulative.resize();
    if (chartDistribution) chartDistribution.resize();
  }, 200);
});
