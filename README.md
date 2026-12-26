# BR INSS & IRRF Net Salary (`br-inss-irrf`)

**Live App**: https://peterkuo.github.io/br-inss-irrf/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Brazilian CLT net salary calculator (`BR` region only). Computes progressive INSS contributions (7.5%–14% up to the official ceiling) and automatically compares **Deduções Legais** (INSS + dependents + other legal deductions) against **Desconto Simplificado** (R$ 607.20) for IRRF withholding under 2025 and 2026 official tables.

> **Disclaimer**: For local calculation reference only — not official legal, tax, or financial advice. Uses official Portaria Interministerial MPS/MF nº 13/2026 (2026 INSS: min. R$ 1,621.00, ceiling R$ 8,475.55), Portaria MPS/MF nº 6/2025 (2025 INSS: min. R$ 1,518.00, ceiling R$ 8,157.41), Receita Federal IRRF brackets with R$ 607.20 Desconto Simplificado and R$ 189.59/dependent, and Lei nº 15.270/2025 (2026 exemption up to R$ 5,000 and transition taper to R$ 7,350).

## Features

- **Instant CLT Net Salary Readout**: Enter monthly gross salary, IRRF dependents, and optional other legal deductions (e.g., court-ordered alimony) with one-tap presets and responsive sliders.
- **Legal Deductions vs. Desconto Simplificado**: Side-by-side comparison showing exact deduction totals, IRRF taxable base, and tax due under both methods, automatically applying whichever produces lower withholding.
- **Progressive INSS Slice Breakdown**: Clear 4-bracket breakdown (7.5%, 9%, 12%, 14%) with ceiling cap indicator.
- **2026 vs. 2025 Table Toggle**: Compare the 2026 Lei nº 15.270/2025 exemption/reducer against the May 2025 baseline.
- **100% Local & Offline**: All preferences and inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Portuguese (`pt`) and English (`en`) UI per `(A)`-class region-specific rules (`BR`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/br-inss-irrf/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
