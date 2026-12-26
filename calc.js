'use strict';

// Brazil progressive INSS & IRRF net salary engine (2025 & 2026 official tables).
// Sources:
// - 2026 INSS: Portaria Interministerial MPS/MF nº 13/2026 (Salário mínimo R$ 1.621,00; Teto R$ 8.475,55)
// - 2025 INSS: Portaria Interministerial MPS/MF nº 6/2025 (Salário mínimo R$ 1.518,00; Teto R$ 8.157,41)
// - IRRF (May 2025–2026): Receita Federal progressive table + Desconto Simplificado R$ 607,20 + Dependente R$ 189,59
// - 2026 Exemption & Transition Reducer: Lei nº 15.270/2025 (0 IRRF up to R$ 5.000,00; linear taper up to R$ 7.350,00)

const CHART_MIN = 1500;
const CHART_MAX = 15000;
const CHART_STEP = 250;

const TAX_TABLES = Object.freeze({
  '2026': Object.freeze({
    year: '2026',
    minWage: 1621.00,
    inssCeiling: 8475.55,
    inssBrackets: Object.freeze([
      Object.freeze({ upTo: 1621.00, rate: 0.075, deduct: 0.00 }),
      Object.freeze({ upTo: 2902.84, rate: 0.090, deduct: 24.32 }),
      Object.freeze({ upTo: 4354.27, rate: 0.120, deduct: 111.40 }),
      Object.freeze({ upTo: 8475.55, rate: 0.140, deduct: 198.49 })
    ]),
    irrfBrackets: Object.freeze([
      Object.freeze({ upTo: 2428.80, rate: 0.000, deduct: 0.00 }),
      Object.freeze({ upTo: 2826.65, rate: 0.075, deduct: 182.16 }),
      Object.freeze({ upTo: 3751.05, rate: 0.150, deduct: 394.16 }),
      Object.freeze({ upTo: 4664.68, rate: 0.225, deduct: 675.49 }),
      Object.freeze({ upTo: Infinity, rate: 0.275, deduct: 908.73 })
    ]),
    simplifiedDiscount: 607.20,
    dependentValue: 189.59,
    lei15270: true
  }),
  '2025': Object.freeze({
    year: '2025',
    minWage: 1518.00,
    inssCeiling: 8157.41,
    inssBrackets: Object.freeze([
      Object.freeze({ upTo: 1518.00, rate: 0.075, deduct: 0.00 }),
      Object.freeze({ upTo: 2793.88, rate: 0.090, deduct: 22.77 }),
      Object.freeze({ upTo: 4190.83, rate: 0.120, deduct: 106.59 }),
      Object.freeze({ upTo: 8157.41, rate: 0.140, deduct: 190.40 })
    ]),
    irrfBrackets: Object.freeze([
      Object.freeze({ upTo: 2428.80, rate: 0.000, deduct: 0.00 }),
      Object.freeze({ upTo: 2826.65, rate: 0.075, deduct: 182.16 }),
      Object.freeze({ upTo: 3751.05, rate: 0.150, deduct: 394.16 }),
      Object.freeze({ upTo: 4664.68, rate: 0.225, deduct: 675.49 }),
      Object.freeze({ upTo: Infinity, rate: 0.275, deduct: 908.73 })
    ]),
    simplifiedDiscount: 607.20,
    dependentValue: 189.59,
    lei15270: false
  })
});

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const taxYear = input.taxYear === '2025' ? '2025' : '2026';
  const grossSalary = round2(clampNumber(input.grossSalary, 0, 100000, 6000));
  const dependents = Math.round(clampNumber(input.dependents, 0, 20, 0));
  const otherDeductions = round2(clampNumber(input.otherDeductions, 0, 50000, 0));
  return { taxYear, grossSalary, dependents, otherDeductions };
}

function computeINSS(gross, table) {
  const g = Math.max(0, round2(Number(gross) || 0));
  const cappedGross = Math.min(g, table.inssCeiling);
  const slices = [];
  let prevTop = 0;
  let activeRate = 0;
  let activeDeduct = 0;

  for (const b of table.inssBrackets) {
    const sliceBase = Math.max(0, round2(Math.min(cappedGross, b.upTo) - prevTop));
    const sliceTax = round2(sliceBase * b.rate);
    slices.push({
      from: prevTop === 0 ? 0 : round2(prevTop + 0.01),
      upTo: b.upTo,
      rate: b.rate,
      base: sliceBase,
      amount: sliceTax,
      active: cappedGross > prevTop
    });
    if (cappedGross > prevTop) {
      activeRate = b.rate;
      activeDeduct = b.deduct;
    }
    prevTop = b.upTo;
  }

  const total = g <= 0 ? 0 : Math.max(0, round2(cappedGross * activeRate - activeDeduct));
  const effectiveRate = g > 0 ? total / g : 0;
  return {
    total,
    effectiveRate,
    marginalRate: activeRate,
    capped: g > table.inssCeiling,
    ceiling: table.inssCeiling,
    slices
  };
}

function computeTableIRRF(base, table) {
  const b = Math.max(0, round2(base));
  for (const row of table.irrfBrackets) {
    if (b <= row.upTo) {
      const tax = Math.max(0, round2(b * row.rate - row.deduct));
      return { base: b, rate: row.rate, deduct: row.deduct, tax };
    }
  }
  const last = table.irrfBrackets[table.irrfBrackets.length - 1];
  return {
    base: b,
    rate: last.rate,
    deduct: last.deduct,
    tax: Math.max(0, round2(b * last.rate - last.deduct))
  };
}

function computeLei15270Reducer(gross, tableTax, table) {
  if (!table.lei15270 || tableTax <= 0) return 0;
  if (gross <= 5000) return Math.min(312.89, tableTax);
  if (gross <= 7350) {
    const red = Math.max(0, round2(978.62 - 0.133145 * gross));
    return Math.min(tableTax, red);
  }
  return 0;
}

function evaluateSalary(config = {}) {
  const cfg = normalizeConfig(config);
  const table = TAX_TABLES[cfg.taxYear];
  const gross = cfg.grossSalary;
  const inss = computeINSS(gross, table);

  const dependentDeduction = round2(cfg.dependents * table.dependentValue);
  const legalDeduction = round2(inss.total + dependentDeduction + cfg.otherDeductions);
  const simplifiedDeduction = gross > 0 ? table.simplifiedDiscount : 0;

  const legalBase = Math.max(0, round2(gross - legalDeduction));
  const simplifiedBase = Math.max(0, round2(gross - simplifiedDeduction));

  const legalRaw = computeTableIRRF(legalBase, table);
  const simplifiedRaw = computeTableIRRF(simplifiedBase, table);

  const legalReducer = computeLei15270Reducer(gross, legalRaw.tax, table);
  const simplifiedReducer = computeLei15270Reducer(gross, simplifiedRaw.tax, table);

  const legalFinalTax = Math.max(0, round2(legalRaw.tax - legalReducer));
  const simplifiedFinalTax = Math.max(0, round2(simplifiedRaw.tax - simplifiedReducer));

  const legalOption = {
    deduction: legalDeduction,
    base: legalBase,
    rate: legalRaw.rate,
    tableTax: legalRaw.tax,
    reducer: legalReducer,
    tax: legalFinalTax
  };
  const simplifiedOption = {
    deduction: simplifiedDeduction,
    base: simplifiedBase,
    rate: simplifiedRaw.rate,
    tableTax: simplifiedRaw.tax,
    reducer: simplifiedReducer,
    tax: simplifiedFinalTax
  };

  // Pick the lower resulting tax; on tie, prefer legal deductions if >= simplified, else simplified.
  const useSimplified = simplifiedOption.tax < legalOption.tax ||
    (simplifiedOption.tax === legalOption.tax && simplifiedDeduction > legalDeduction);
  const chosen = useSimplified ? simplifiedOption : legalOption;
  const other = useSimplified ? legalOption : simplifiedOption;
  const savings = round2(Math.max(0, other.tax - chosen.tax));

  const irrf = chosen.tax;
  const totalDiscounts = round2(inss.total + irrf);
  const net = Math.max(0, round2(gross - totalDiscounts));
  const effectiveDiscountRate = gross > 0 ? totalDiscounts / gross : 0;
  const netRatio = gross > 0 ? net / gross : 1;

  return {
    config: cfg,
    table,
    gross,
    inss,
    irrf,
    irrfMethod: irrf === 0 ? 'exempt' : (useSimplified ? 'simplificado' : 'legal'),
    irrfChosenKey: useSimplified ? 'simplificado' : 'legal',
    legalOption,
    simplifiedOption,
    dependentDeduction,
    savings,
    totalDiscounts,
    net,
    effectiveDiscountRate,
    netRatio
  };
}

function computeSalaryCurve(config = {}) {
  const cfg = normalizeConfig(config);
  const points = [];
  for (let g = CHART_MIN; g <= CHART_MAX; g += CHART_STEP) {
    const ev = evaluateSalary({ ...cfg, grossSalary: g });
    points.push({
      gross: g,
      net: ev.net,
      inss: ev.inss.total,
      irrf: ev.irrf,
      method: ev.irrfChosenKey
    });
  }
  return points;
}

if (typeof module !== 'undefined') {
  module.exports = {
    CHART_MIN,
    CHART_MAX,
    CHART_STEP,
    TAX_TABLES,
    round2,
    normalizeConfig,
    computeINSS,
    computeTableIRRF,
    evaluateSalary,
    computeSalaryCurve
  };
}
