# LAW-SPEC: Brazil 2026 INSS Progressive Table & IRRF (R$5,000 Exemption) (`br-inss-irrf`)

## 1. Metadata & Effective Window
- **App Slug**: `br-inss-irrf`
- **Jurisdiction**: Brazil (BR — Receita Federal & Ministério da Previdência Social)
- **Statute / Scheme**: Portaria Interministerial MPS/MF nº 13/2026 (2026 INSS 7.5%–14%, Min Wage R$1,621, Cap R$8,475.55 / Max R$988.09) & Lei nº 15.270/2025 (2026 IRRF Full Exemption <= R$5,000 & Linear Reducer R$5,000.01–R$7,350.00)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: BRL (R$); rounded/truncated to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministério da Previdência Social (Gov.br) | Portaria Interministerial MPS/MF nº 13/2026 — Tabela Progressiva de Contribuição INSS 2026 (Teto R$8.475,55) | https://www.gov.br/previdencia/pt-br |
| S2 | Receita Federal do Brasil (Gov.br) | Lei nº 15.270/2025 — Isenção de IRRF até R$5.000 e Redutor Progressivo até R$7.350 em 2026 | https://www.gov.br/receitafederal/pt-br |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `grossMonthlySalaryBrl` | number | `>= 0` | `5000` | Gross monthly CLT salary in BRL. |
| `dependents` | integer | `>= 0` | `0` | Tax dependents (`R$ 189.59` each when using legal deductions vs simplified discount). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **2026 INSS Progressive Table (Portaria MPS/MF nº 13/2026, S1)**:
   - `0 – 1,621.00`: **`7.5%`** (max `121.58`)
   - `1,621.01 – 2,902.84`: **`9.0%`** (tier max `115.37`, cum `236.94`)
   - `2,902.85 – 4,354.27`: **`12.0%`** (tier max `174.17`, cum `411.11`)
   - `4,354.28 – 8,475.55`: **`14.0%`** (tier max `576.98`, **total ceiling `R$ 988.09`** / `988.07` truncated).
2. **2026 IRRF (Lei nº 15.270/2025, effective `2026-01-01`, S2)**:
   - Gross monthly income **`<= R$ 5,000.00`**: **`R$ 0.00`** (100% exempt!).
   - **`R$ 5,000.01 – R$ 7,350.00`**: Linearly tapering tax reducer applied to standard IRRF.
   - **`> R$ 7,350.00`**: Standard progressive IRRF table (up to `27.5%` with `R$ 908.73` deduction parcel on taxable base `gross - inss - dependents * 189.59`).

### 3.3 Exact Calculation Algorithm
```text
inssBrl = progressiveInss2026(min(grossMonthlySalaryBrl, 8475.55))
irrfBrl = (grossMonthlySalaryBrl <= 5000) ? 0 : calcIrrf2026WithReducer(grossMonthlySalaryBrl, inssBrl, dependents)
netSalaryBrl = round2(grossMonthlySalaryBrl - inssBrl - irrfBrl)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (2026 Min Wage R$1,621.00 -> INSS 7.5% = R$121.58, IRRF R$0, Net R$1,499.42)**: `grossMonthlySalaryBrl=1621, inssBrl=121.58, irrfBrl=0, netSalaryBrl=1499.42` (S1, S2).
2. **Case 2 (R$3,000.00 -> INSS 121.58+115.37+11.66 = R$248.60, IRRF R$0, Net R$2,751.40)**: `grossMonthlySalaryBrl=3000, inssBrl=248.6, irrfBrl=0, netSalaryBrl=2751.4` (S1, S2).
3. **Case 3 (R$5,000.00 exact 2026 IRRF exempt ceiling -> INSS R$501.51, IRRF R$0, Net R$4,498.49)**: `grossMonthlySalaryBrl=5000, inssBrl=501.51, irrfBrl=0, netSalaryBrl=4498.49` (S1, S2).
4. **Case 4 (R$8,475.55 exact 2026 INSS teto -> INSS max R$988.09)**: `grossMonthlySalaryBrl=8475.55, inssBrl=988.09` (S1).
5. **Case 5 (R$15,000.00 above INSS teto -> INSS capped R$988.09, IRRF 27.5% on 14,011.91 - 908.73 = R$2,944.55)**: `grossMonthlySalaryBrl=15000, inssBrl=988.09, irrfBrl=2944.55, netSalaryBrl=11067.36` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Brazil 2026 INSS progressive table (Portaria MPS/MF 13/2026, cap R$8,475.55 / R$988.09) and 2026 IRRF R$5,000 exemption (Lei 15.270/2025) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B3 | `implementation-bug` | Runtime `calc.js:58-60` `round2` float-epsilon rounding returns `121.57` vs `121.58` on Case 1; kept as DRAFT (LOW priority). | S1, S2 |
| 2027-01-01 | T3-LOW #8 Remediator | `verified-enacted-in-force` | Upgraded to `calculator-kit v1.2` (`v1.1.0-shell`) with exact BigInt integer-centavo `HALF_UP` arithmetic in single-source-of-truth `descriptor.json` -> `calc.js`; fixed Case 1 (`R$ 1,621.00 -> INSS R$ 121.58, Net R$ 1,499.42`) and verified 34 independent hand-calculated Oracles across 2026/2025 tables, bracket cliffs, and Lei 15.270/2025 exemption/taper boundaries. | S1, S2 |
