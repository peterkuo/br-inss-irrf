'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "br-inss-irrf",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BR",
    "jurisdiction": "Brazil (Receita Federal & Ministério da Previdência Social)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Ministério da Previdência Social (Portaria Interministerial MPS/MF nº 13/2026) & Receita Federal do Brasil (Lei nº 15.270/2025)",
    "officialUrl": "https://www.gov.br/previdencia/pt-br",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Sao_Paulo",
    "sources": [
      "Portaria Interministerial MPS/MF nº 13/2026 — 2026 INSS Progressive Table (Min Wage R$ 1,621.00; Ceiling R$ 8,475.55; Max R$ 988.09; 7.5%/9%/12%/14%).",
      "Lei nº 15.270/2025 (Receita Federal do Brasil) — 2026 IRRF Full Exemption <= R$ 5,000.00 (max reducer R$ 312.89), Linear Taper R$ 5,000.01–R$ 7,350.00 (978.62 - 0.133145 * gross), plus Legal Deductions vs. Desconto Simplificado R$ 607.20 and R$ 189.59/dependent."
    ],
    "exclusions": [
      "Does not include employer FGTS (8%), Vale-Transporte (VT), Vale-Refeição (VR), 13th salary (13º salário), vacation bonus (1/3 férias), or union dues.",
      "Applies to CLT monthly salaried employees (not MEI, autônomo/contribuinte individual, or pró-labore)."
    ],
    "assumptions": [
      "All BRL amounts are computed in exact integer centavos (1 BRL = 100 centavos) with HALF_UP rounding to 2 decimal places (zero IEEE-754 float drift).",
      "Automatically compares Legal Deductions (INSS + dependents * R$ 189.59 + other legal deductions) vs. Desconto Simplificado (R$ 607.20) and selects whichever yields lower IRRF."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "br-inss-irrf-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "br2026"
    }
  ],
  "format": {
    "currency": "BRL",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossMonthlySalaryBrl",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "5000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "dependents",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "otherDeductionsBrl",
      "type": "money",
      "min": "0",
      "max": "5000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxYear",
      "type": "enum",
      "options": [
        "2026",
        "2025"
      ],
      "default": "2026",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "br2026": {
      "zero": "0",
      "one": "1",
      "thousand": "1000",
      "tenThousand": "10000",
      "million": "1000000",
      "inssRate1": "75",
      "inssRate2": "90",
      "inssRate3": "120",
      "inssRate4": "140",
      "inss2026B1": "162100",
      "inss2026B2": "290284",
      "inss2026B3": "435427",
      "inss2026B4": "847555",
      "inss2026D2": "2432",
      "inss2026D3": "11140",
      "inss2026D4": "19849",
      "inss2025B1": "151800",
      "inss2025B2": "279388",
      "inss2025B3": "419083",
      "inss2025B4": "815741",
      "inss2025D2": "2277",
      "inss2025D3": "10659",
      "inss2025D4": "19040",
      "irrfB1": "242880",
      "irrfB2": "282665",
      "irrfB3": "375105",
      "irrfB4": "466468",
      "irrfRate2": "75",
      "irrfRate3": "150",
      "irrfRate4": "225",
      "irrfRate5": "275",
      "irrfD2": "18216",
      "irrfD3": "39416",
      "irrfD4": "67549",
      "irrfD5": "90873",
      "dependentValue": "18959",
      "simplifiedDiscount": "60720",
      "exemptCeiling5000": "500000",
      "taperCeiling7350": "735000",
      "maxExemptReducer": "31289",
      "taperIntercept": "97862",
      "taperSlopeNum": "133145",
      "validYearTable": {
        "2025": "1",
        "2026": "1"
      },
      "is2026Table": {
        "2025": "0",
        "2026": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "guardGross",
      "op": "round.clamp",
      "args": [
        "$in.grossMonthlySalaryBrl"
      ],
      "hardMin": "0",
      "hardMax": "10000000",
      "errorField": "grossMonthlySalaryBrl"
    },
    {
      "id": "guardDependents",
      "op": "round.clamp",
      "args": [
        "$in.dependents"
      ],
      "hardMin": "0",
      "hardMax": "20",
      "errorField": "dependents"
    },
    {
      "id": "guardOtherDeductions",
      "op": "round.clamp",
      "args": [
        "$in.otherDeductionsBrl"
      ],
      "hardMin": "0",
      "hardMax": "5000000",
      "errorField": "otherDeductionsBrl"
    },
    {
      "id": "yearValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validYearTable",
        "$in.taxYear"
      ]
    },
    {
      "id": "guardYear",
      "op": "round.clamp",
      "args": [
        "$n.yearValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "taxYear"
    },
    {
      "id": "is2026Num",
      "op": "lookup.exact",
      "args": [
        "$p.is2026Table",
        "$in.taxYear"
      ],
      "requires": [
        "$n.guardYear"
      ]
    },
    {
      "id": "is2026",
      "op": "logic.eq",
      "args": [
        "$n.is2026Num",
        "$p.one"
      ]
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "simpDedVal",
      "op": "math.add",
      "args": [
        "$p.simplifiedDiscount",
        "$p.zero"
      ]
    },
    {
      "id": "grossGtZero",
      "op": "logic.gt",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.zero"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "safeGross",
      "op": "math.max",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.one"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "inssB1",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026B1",
        "$p.inss2025B1"
      ]
    },
    {
      "id": "inssB2",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026B2",
        "$p.inss2025B2"
      ]
    },
    {
      "id": "inssB3",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026B3",
        "$p.inss2025B3"
      ]
    },
    {
      "id": "inssB4",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026B4",
        "$p.inss2025B4"
      ]
    },
    {
      "id": "inssD2",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026D2",
        "$p.inss2025D2"
      ]
    },
    {
      "id": "inssD3",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026D3",
        "$p.inss2025D3"
      ]
    },
    {
      "id": "inssD4",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$p.inss2026D4",
        "$p.inss2025D4"
      ]
    },
    {
      "id": "inssCappedGrossBrl",
      "op": "math.min",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.inssB4"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "isInssCapped",
      "op": "logic.gt",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.inssB4"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "inInssB1",
      "op": "logic.lte",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB1"
      ]
    },
    {
      "id": "inInssB2",
      "op": "logic.lte",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB2"
      ]
    },
    {
      "id": "inInssB3",
      "op": "logic.lte",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB3"
      ]
    },
    {
      "id": "inssRate12",
      "op": "logic.if",
      "args": [
        "$n.inInssB1",
        "$p.inssRate1",
        "$p.inssRate2"
      ]
    },
    {
      "id": "inssRate34",
      "op": "logic.if",
      "args": [
        "$n.inInssB3",
        "$p.inssRate3",
        "$p.inssRate4"
      ]
    },
    {
      "id": "inssActiveRate",
      "op": "logic.if",
      "args": [
        "$n.inInssB2",
        "$n.inssRate12",
        "$n.inssRate34"
      ]
    },
    {
      "id": "inssDed12",
      "op": "logic.if",
      "args": [
        "$n.inInssB1",
        "$p.zero",
        "$n.inssD2"
      ]
    },
    {
      "id": "inssDed34",
      "op": "logic.if",
      "args": [
        "$n.inInssB3",
        "$n.inssD3",
        "$n.inssD4"
      ]
    },
    {
      "id": "inssActiveDed",
      "op": "logic.if",
      "args": [
        "$n.inInssB2",
        "$n.inssDed12",
        "$n.inssDed34"
      ]
    },
    {
      "id": "inssTimesRate",
      "op": "math.mulDivRound",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssActiveRate",
        "$p.thousand"
      ]
    },
    {
      "id": "inssSubDed",
      "op": "math.sub",
      "args": [
        "$n.inssTimesRate",
        "$n.inssActiveDed"
      ]
    },
    {
      "id": "inssBrl",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.inssSubDed"
      ]
    },
    {
      "id": "s1Base",
      "op": "math.min",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB1"
      ]
    },
    {
      "id": "inssSlice1Brl",
      "op": "math.mulDivRound",
      "args": [
        "$n.s1Base",
        "$p.inssRate1",
        "$p.thousand"
      ]
    },
    {
      "id": "s2Top",
      "op": "math.min",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB2"
      ]
    },
    {
      "id": "s2Diff",
      "op": "math.sub",
      "args": [
        "$n.s2Top",
        "$n.inssB1"
      ]
    },
    {
      "id": "s2Base",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.s2Diff"
      ]
    },
    {
      "id": "inssSlice2Brl",
      "op": "math.mulDivRound",
      "args": [
        "$n.s2Base",
        "$p.inssRate2",
        "$p.thousand"
      ]
    },
    {
      "id": "s3Top",
      "op": "math.min",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB3"
      ]
    },
    {
      "id": "s3Diff",
      "op": "math.sub",
      "args": [
        "$n.s3Top",
        "$n.inssB2"
      ]
    },
    {
      "id": "s3Base",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.s3Diff"
      ]
    },
    {
      "id": "inssSlice3Brl",
      "op": "math.mulDivRound",
      "args": [
        "$n.s3Base",
        "$p.inssRate3",
        "$p.thousand"
      ]
    },
    {
      "id": "s4Diff",
      "op": "math.sub",
      "args": [
        "$n.inssCappedGrossBrl",
        "$n.inssB3"
      ]
    },
    {
      "id": "s4Base",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.s4Diff"
      ]
    },
    {
      "id": "inssSlice4Brl",
      "op": "math.mulDivRound",
      "args": [
        "$n.s4Base",
        "$p.inssRate4",
        "$p.thousand"
      ]
    },
    {
      "id": "dependentDeductionBrl",
      "op": "math.mul",
      "args": [
        "$in.dependents",
        "$p.dependentValue"
      ],
      "requires": [
        "$n.guardDependents"
      ]
    },
    {
      "id": "legalDeductionBrl",
      "op": "agg.sum",
      "args": [
        "$n.inssBrl",
        "$n.dependentDeductionBrl",
        "$in.otherDeductionsBrl"
      ],
      "requires": [
        "$n.guardOtherDeductions"
      ]
    },
    {
      "id": "simplifiedDeductionBrl",
      "op": "logic.if",
      "args": [
        "$n.grossGtZero",
        "$n.simpDedVal",
        "$n.zeroVal"
      ]
    },
    {
      "id": "legalBaseRaw",
      "op": "math.sub",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.legalDeductionBrl"
      ]
    },
    {
      "id": "legalBaseBrl",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.legalBaseRaw"
      ]
    },
    {
      "id": "simpBaseRaw",
      "op": "math.sub",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.simplifiedDeductionBrl"
      ]
    },
    {
      "id": "simplifiedBaseBrl",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.simpBaseRaw"
      ]
    },
    {
      "id": "legInB1",
      "op": "logic.lte",
      "args": [
        "$n.legalBaseBrl",
        "$p.irrfB1"
      ]
    },
    {
      "id": "legInB2",
      "op": "logic.lte",
      "args": [
        "$n.legalBaseBrl",
        "$p.irrfB2"
      ]
    },
    {
      "id": "legInB3",
      "op": "logic.lte",
      "args": [
        "$n.legalBaseBrl",
        "$p.irrfB3"
      ]
    },
    {
      "id": "legInB4",
      "op": "logic.lte",
      "args": [
        "$n.legalBaseBrl",
        "$p.irrfB4"
      ]
    },
    {
      "id": "legRate12",
      "op": "logic.if",
      "args": [
        "$n.legInB1",
        "$p.zero",
        "$p.irrfRate2"
      ]
    },
    {
      "id": "legRate45",
      "op": "logic.if",
      "args": [
        "$n.legInB4",
        "$p.irrfRate4",
        "$p.irrfRate5"
      ]
    },
    {
      "id": "legRate345",
      "op": "logic.if",
      "args": [
        "$n.legInB3",
        "$p.irrfRate3",
        "$n.legRate45"
      ]
    },
    {
      "id": "legIrrfRate",
      "op": "logic.if",
      "args": [
        "$n.legInB2",
        "$n.legRate12",
        "$n.legRate345"
      ]
    },
    {
      "id": "legDed12",
      "op": "logic.if",
      "args": [
        "$n.legInB1",
        "$p.zero",
        "$p.irrfD2"
      ]
    },
    {
      "id": "legDed45",
      "op": "logic.if",
      "args": [
        "$n.legInB4",
        "$p.irrfD4",
        "$p.irrfD5"
      ]
    },
    {
      "id": "legDed345",
      "op": "logic.if",
      "args": [
        "$n.legInB3",
        "$p.irrfD3",
        "$n.legDed45"
      ]
    },
    {
      "id": "legIrrfDed",
      "op": "logic.if",
      "args": [
        "$n.legInB2",
        "$n.legDed12",
        "$n.legDed345"
      ]
    },
    {
      "id": "legTimesRate",
      "op": "math.mulDivRound",
      "args": [
        "$n.legalBaseBrl",
        "$n.legIrrfRate",
        "$p.thousand"
      ]
    },
    {
      "id": "legSubDed",
      "op": "math.sub",
      "args": [
        "$n.legTimesRate",
        "$n.legIrrfDed"
      ]
    },
    {
      "id": "legalTableIrrfBrl",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.legSubDed"
      ]
    },
    {
      "id": "simpInB1",
      "op": "logic.lte",
      "args": [
        "$n.simplifiedBaseBrl",
        "$p.irrfB1"
      ]
    },
    {
      "id": "simpInB2",
      "op": "logic.lte",
      "args": [
        "$n.simplifiedBaseBrl",
        "$p.irrfB2"
      ]
    },
    {
      "id": "simpInB3",
      "op": "logic.lte",
      "args": [
        "$n.simplifiedBaseBrl",
        "$p.irrfB3"
      ]
    },
    {
      "id": "simpInB4",
      "op": "logic.lte",
      "args": [
        "$n.simplifiedBaseBrl",
        "$p.irrfB4"
      ]
    },
    {
      "id": "simpRate12",
      "op": "logic.if",
      "args": [
        "$n.simpInB1",
        "$p.zero",
        "$p.irrfRate2"
      ]
    },
    {
      "id": "simpRate45",
      "op": "logic.if",
      "args": [
        "$n.simpInB4",
        "$p.irrfRate4",
        "$p.irrfRate5"
      ]
    },
    {
      "id": "simpRate345",
      "op": "logic.if",
      "args": [
        "$n.simpInB3",
        "$p.irrfRate3",
        "$n.simpRate45"
      ]
    },
    {
      "id": "simpIrrfRate",
      "op": "logic.if",
      "args": [
        "$n.simpInB2",
        "$n.simpRate12",
        "$n.simpRate345"
      ]
    },
    {
      "id": "simpDed12",
      "op": "logic.if",
      "args": [
        "$n.simpInB1",
        "$p.zero",
        "$p.irrfD2"
      ]
    },
    {
      "id": "simpDed45",
      "op": "logic.if",
      "args": [
        "$n.simpInB4",
        "$p.irrfD4",
        "$p.irrfD5"
      ]
    },
    {
      "id": "simpDed345",
      "op": "logic.if",
      "args": [
        "$n.simpInB3",
        "$p.irrfD3",
        "$n.simpDed45"
      ]
    },
    {
      "id": "simpIrrfDed",
      "op": "logic.if",
      "args": [
        "$n.simpInB2",
        "$n.simpDed12",
        "$n.simpDed345"
      ]
    },
    {
      "id": "simpTimesRate",
      "op": "math.mulDivRound",
      "args": [
        "$n.simplifiedBaseBrl",
        "$n.simpIrrfRate",
        "$p.thousand"
      ]
    },
    {
      "id": "simpSubDed",
      "op": "math.sub",
      "args": [
        "$n.simpTimesRate",
        "$n.simpIrrfDed"
      ]
    },
    {
      "id": "simplifiedTableIrrfBrl",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.simpSubDed"
      ]
    },
    {
      "id": "grossLte5000",
      "op": "logic.lte",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.exemptCeiling5000"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "grossLte7350",
      "op": "logic.lte",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.taperCeiling7350"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "taperSlope",
      "op": "math.mulDivRound",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$p.taperSlopeNum",
        "$p.million"
      ],
      "requires": [
        "$n.guardGross"
      ]
    },
    {
      "id": "taperDiff",
      "op": "math.sub",
      "args": [
        "$p.taperIntercept",
        "$n.taperSlope"
      ]
    },
    {
      "id": "taperRaw",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.taperDiff"
      ]
    },
    {
      "id": "reducer2026Mid",
      "op": "logic.if",
      "args": [
        "$n.grossLte7350",
        "$n.taperRaw",
        "$p.zero"
      ]
    },
    {
      "id": "reducer2026Cap",
      "op": "logic.if",
      "args": [
        "$n.grossLte5000",
        "$p.maxExemptReducer",
        "$n.reducer2026Mid"
      ]
    },
    {
      "id": "activeReducerCap",
      "op": "logic.if",
      "args": [
        "$n.is2026",
        "$n.reducer2026Cap",
        "$p.zero"
      ]
    },
    {
      "id": "legalReducerBrl",
      "op": "math.min",
      "args": [
        "$n.legalTableIrrfBrl",
        "$n.activeReducerCap"
      ]
    },
    {
      "id": "simplifiedReducerBrl",
      "op": "math.min",
      "args": [
        "$n.simplifiedTableIrrfBrl",
        "$n.activeReducerCap"
      ]
    },
    {
      "id": "legalFinalIrrfBrl",
      "op": "math.sub",
      "args": [
        "$n.legalTableIrrfBrl",
        "$n.legalReducerBrl"
      ]
    },
    {
      "id": "simplifiedFinalIrrfBrl",
      "op": "math.sub",
      "args": [
        "$n.simplifiedTableIrrfBrl",
        "$n.simplifiedReducerBrl"
      ]
    },
    {
      "id": "simpLtLegal",
      "op": "logic.lt",
      "args": [
        "$n.simplifiedFinalIrrfBrl",
        "$n.legalFinalIrrfBrl"
      ]
    },
    {
      "id": "simpEqLegal",
      "op": "logic.eq",
      "args": [
        "$n.simplifiedFinalIrrfBrl",
        "$n.legalFinalIrrfBrl"
      ]
    },
    {
      "id": "simpDedGtLegal",
      "op": "logic.gt",
      "args": [
        "$n.simplifiedDeductionBrl",
        "$n.legalDeductionBrl"
      ]
    },
    {
      "id": "tiePrefSimp",
      "op": "logic.and",
      "args": [
        "$n.simpEqLegal",
        "$n.simpDedGtLegal"
      ]
    },
    {
      "id": "useSimplified",
      "op": "logic.or",
      "args": [
        "$n.simpLtLegal",
        "$n.tiePrefSimp"
      ]
    },
    {
      "id": "irrfBrl",
      "op": "math.min",
      "args": [
        "$n.legalFinalIrrfBrl",
        "$n.simplifiedFinalIrrfBrl"
      ]
    },
    {
      "id": "maxIrrfBrl",
      "op": "math.max",
      "args": [
        "$n.legalFinalIrrfBrl",
        "$n.simplifiedFinalIrrfBrl"
      ]
    },
    {
      "id": "irrfSavingsBrl",
      "op": "math.sub",
      "args": [
        "$n.maxIrrfBrl",
        "$n.irrfBrl"
      ]
    },
    {
      "id": "totalDiscountsBrl",
      "op": "math.add",
      "args": [
        "$n.inssBrl",
        "$n.irrfBrl"
      ]
    },
    {
      "id": "netRaw",
      "op": "math.sub",
      "args": [
        "$in.grossMonthlySalaryBrl",
        "$n.totalDiscountsBrl"
      ]
    },
    {
      "id": "netSalaryBrl",
      "op": "math.max",
      "args": [
        "$p.zero",
        "$n.netRaw"
      ]
    },
    {
      "id": "inssEffBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.inssBrl",
        "$p.tenThousand",
        "$n.safeGross"
      ]
    },
    {
      "id": "inssEffectiveBps",
      "op": "logic.if",
      "args": [
        "$n.grossGtZero",
        "$n.inssEffBpsRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "effDiscBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalDiscountsBrl",
        "$p.tenThousand",
        "$n.safeGross"
      ]
    },
    {
      "id": "effectiveDiscountBps",
      "op": "logic.if",
      "args": [
        "$n.grossGtZero",
        "$n.effDiscBpsRaw",
        "$n.zeroVal"
      ]
    }
  ],
  "outputs": [
    {
      "id": "grossBrl",
      "ref": "$in.grossMonthlySalaryBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssCappedGrossBrl",
      "ref": "$n.inssCappedGrossBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssSlice1Brl",
      "ref": "$n.inssSlice1Brl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssSlice2Brl",
      "ref": "$n.inssSlice2Brl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssSlice3Brl",
      "ref": "$n.inssSlice3Brl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssSlice4Brl",
      "ref": "$n.inssSlice4Brl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssBrl",
      "ref": "$n.inssBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "inssEffectiveBps",
      "ref": "$n.inssEffectiveBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "isInssCapped",
      "ref": "$n.isInssCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "dependentDeductionBrl",
      "ref": "$n.dependentDeductionBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "legalDeductionBrl",
      "ref": "$n.legalDeductionBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "simplifiedDeductionBrl",
      "ref": "$n.simplifiedDeductionBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "legalBaseBrl",
      "ref": "$n.legalBaseBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "simplifiedBaseBrl",
      "ref": "$n.simplifiedBaseBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "legalTableIrrfBrl",
      "ref": "$n.legalTableIrrfBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "simplifiedTableIrrfBrl",
      "ref": "$n.simplifiedTableIrrfBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "legalReducerBrl",
      "ref": "$n.legalReducerBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "simplifiedReducerBrl",
      "ref": "$n.simplifiedReducerBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "legalFinalIrrfBrl",
      "ref": "$n.legalFinalIrrfBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "simplifiedFinalIrrfBrl",
      "ref": "$n.simplifiedFinalIrrfBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "useSimplified",
      "ref": "$n.useSimplified",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "irrfBrl",
      "ref": "$n.irrfBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "irrfSavingsBrl",
      "ref": "$n.irrfSavingsBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalDiscountsBrl",
      "ref": "$n.totalDiscountsBrl",
      "type": "money",
      "primary": false
    },
    {
      "id": "netSalaryBrl",
      "ref": "$n.netSalaryBrl",
      "type": "money",
      "primary": true
    },
    {
      "id": "effectiveDiscountBps",
      "ref": "$n.effectiveDiscountBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
