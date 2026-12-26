'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-inss-irrf.language';
const stateKey = 'br-inss-irrf.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  taxYear: '2026',
  grossSalary: 6000,
  dependents: 0,
  otherDeductions: 0
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

const brlFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatBRL(amount) {
  return 'R$ ' + brlFormatter.format(Math.max(0, Number(amount) || 0));
}

function formatBRLShort(amount) {
  return 'R$ ' + Math.round(amount).toLocaleString('pt-BR');
}

function formatPct(ratio) {
  return (ratio * 100).toFixed(1).replace('.', ',');
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'br-inss-irrf', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(result) {
  const svg = el('curveSvg');
  if (!svg) return;
  const W = 640;
  const H = 220;
  const pad = { top: 26, right: 20, bottom: 26, left: 56 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const minG = CHART_MIN;
  const maxG = CHART_MAX;
  const minN = 1000;
  const maxN = 15000;

  const xOf = g => pad.left + ((Math.min(maxG, Math.max(minG, g)) - minG) / (maxG - minG)) * plotW;
  const yOf = n => pad.top + (1 - (Math.min(maxN, Math.max(minN, n)) - minN) / (maxN - minN)) * plotH;

  const nodes = [];
  const curve = computeSalaryCurve(state);

  // Horizontal gridlines
  for (const val of [2500, 5000, 7500, 10000, 12500, 15000]) {
    const y = yOf(val);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 10.5
    }, (val / 1000).toFixed(val % 1000 ? 1 : 0) + 'k'));
  }

  // X-axis labels
  for (const val of [1500, 3000, 5000, 7500, 10000, 12500, 15000]) {
    const x = xOf(val);
    nodes.push(svgEl('text', {
      x, y: H - 7, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 10.5
    }, (val / 1000).toFixed(val % 1000 ? 1 : 0) + 'k'));
  }

  // 100% gross diagonal reference
  nodes.push(svgEl('line', {
    x1: xOf(minG), y1: yOf(minG), x2: xOf(maxG), y2: yOf(maxG),
    stroke: '#b7b4a6', 'stroke-width': 1.2, 'stroke-dasharray': '4 4'
  }));

  // Reference marker: 2026 R$ 5,000 IRRF exemption threshold (when 2026) & INSS ceiling
  if (result.table.lei15270) {
    const x5k = xOf(5000);
    nodes.push(svgEl('line', {
      x1: x5k, y1: pad.top, x2: x5k, y2: H - pad.bottom,
      stroke: '#8a5a14', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
    }));
    nodes.push(svgEl('text', {
      x: x5k, y: 15, 'text-anchor': 'middle', fill: '#8a5a14', 'font-size': 10.5, 'font-weight': 600
    }, 'IRRF R$ 5k'));
  }

  const xCap = xOf(result.table.inssCeiling);
  nodes.push(svgEl('line', {
    x1: xCap, y1: pad.top, x2: xCap, y2: H - pad.bottom,
    stroke: '#1d5c45', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
  }));
  nodes.push(svgEl('text', {
    x: xCap, y: 15, 'text-anchor': 'middle', fill: '#1d5c45', 'font-size': 10.5, 'font-weight': 600
  }, 'Teto INSS'));

  // Net salary polyline
  const pts = curve.map(p => `${xOf(p.gross).toFixed(1)},${yOf(p.net).toFixed(1)}`).join(' ');
  nodes.push(svgEl('polyline', {
    fill: 'none', stroke: '#1d5c45', 'stroke-width': 2.6,
    'stroke-linejoin': 'round', points: pts
  }));

  // Active salary marker dot (clamped within chart bounds)
  const gx = Math.min(maxG, Math.max(minG, result.gross));
  const dotEval = evaluateSalary({ ...state, grossSalary: gx });
  const cx = xOf(gx);
  const cy = yOf(dotEval.net);
  nodes.push(svgEl('line', {
    x1: cx, y1: pad.top, x2: cx, y2: H - pad.bottom,
    stroke: '#252f28', 'stroke-width': 1, 'stroke-opacity': 0.28
  }));
  nodes.push(svgEl('circle', {
    cx, cy, r: 5.5,
    fill: '#fffef9', stroke: '#1d5c45', 'stroke-width': 2.5
  }));

  svg.replaceChildren(...nodes);
}

function renderSlices(result) {
  const container = el('inssSlices');
  if (!container) return;
  const rows = result.inss.slices.map(s => {
    const row = document.createElement('div');
    row.className = 'slice-row';
    row.dataset.active = String(s.active);

    const rangeCell = document.createElement('span');
    rangeCell.className = 'num';
    rangeCell.textContent = `${formatBRLShort(s.from)} – ${formatBRLShort(s.upTo)}`;

    const rateCell = document.createElement('span');
    rateCell.textContent = (s.rate * 100).toFixed(1).replace('.0', '').replace('.', ',') + '%';

    const baseCell = document.createElement('span');
    baseCell.textContent = formatBRL(s.base);

    const amtCell = document.createElement('span');
    amtCell.textContent = formatBRL(s.amount);

    row.append(rangeCell, rateCell, baseCell, amtCell);
    return row;
  });
  container.replaceChildren(...rows);
}

function render() {
  const t = messages[currentLang()];
  const result = evaluateSalary(state);
  state = result.config;

  // Hero card
  const pill = el('statusPill');
  const statusLabels = {
    exempt: t.statusExempt,
    simplificado: t.statusSimplificado,
    legal: t.statusLegal
  };
  pill.dataset.status = result.irrfMethod;
  pill.textContent = statusLabels[result.irrfMethod];

  el('netValue').textContent = formatBRL(result.net);
  const discPct = formatPct(result.effectiveDiscountRate);
  const netPct = formatPct(result.netRatio);
  el('netSub').textContent = `${t.effectiveDiscount.replace('{pct}', discPct)} · ${t.netShare.replace('{pct}', netPct)}`;
  el('heroInss').textContent = '−' + formatBRL(result.inss.total);
  el('heroIrrf').textContent = result.irrf > 0 ? '−' + formatBRL(result.irrf) : formatBRL(0);
  el('heroSavings').textContent = formatBRL(result.savings);

  // Year segmented toggle + presets
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.taxYear));
  }
  el('presetMinVal').textContent = formatBRLShort(result.table.minWage);
  el('presetTetoVal').textContent = formatBRLShort(result.table.inssCeiling);
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const pVal = btn.dataset.preset === 'min' ? result.table.minWage
      : btn.dataset.preset === 'teto' ? result.table.inssCeiling
      : Number(btn.dataset.preset);
    btn.setAttribute('aria-pressed', String(Math.abs(state.grossSalary - pVal) < 0.01));
  }

  // Inputs sync
  const grossEl = el('gross');
  if (document.activeElement !== grossEl) grossEl.value = String(state.grossSalary);
  el('grossRange').value = String(Math.min(15000, Math.max(1500, state.grossSalary)));

  const depEl = el('dependents');
  if (document.activeElement !== depEl) depEl.value = String(state.dependents);

  const otherEl = el('otherDed');
  if (document.activeElement !== otherEl) otherEl.value = String(state.otherDeductions);

  // Legal vs Simplificado comparison cards
  const legalWins = result.irrfChosenKey === 'legal';
  el('cardLegal').dataset.active = String(legalWins);
  el('cardSimp').dataset.active = String(!legalWins);
  el('badgeLegal').hidden = !legalWins;
  el('badgeSimp').hidden = legalWins;

  el('legalDed').textContent = formatBRL(result.legalOption.deduction);
  el('legalBase').textContent = formatBRL(result.legalOption.base);
  el('legalTax').textContent = formatBRL(result.legalOption.tax);

  el('simpDed').textContent = formatBRL(result.simplifiedOption.deduction);
  el('simpBase').textContent = formatBRL(result.simplifiedOption.base);
  el('simpTax').textContent = formatBRL(result.simplifiedOption.tax);

  // INSS tag & slices
  el('inssTag').textContent = result.inss.capped
    ? t.inssCapTag
    : t.inssActiveTag.replace('{pct}', formatPct(result.inss.effectiveRate));
  renderSlices(result);

  renderChart(result);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, taxYear: btn.dataset.year });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const table = TAX_TABLES[state.taxYear];
    const p = btn.dataset.preset;
    const val = p === 'min' ? table.minWage : p === 'teto' ? table.inssCeiling : Number(p);
    state = normalizeConfig({ ...state, grossSalary: val });
    saveState();
    render();
  };
}

function updateGross(next) {
  state = normalizeConfig({ ...state, grossSalary: next });
  saveState();
  render();
}

el('grossDown').onclick = () => updateGross(Math.max(0, state.grossSalary - 250));
el('grossUp').onclick = () => updateGross(state.grossSalary + 250);
el('gross').oninput = () => {
  const v = Number(el('gross').value);
  if (Number.isFinite(v) && v >= 0) updateGross(v);
};
el('gross').onblur = () => { el('gross').value = String(state.grossSalary); };
el('grossRange').oninput = () => updateGross(Number(el('grossRange').value));

function updateDeps(next) {
  state = normalizeConfig({ ...state, dependents: next });
  saveState();
  render();
}
el('depDown').onclick = () => updateDeps(state.dependents - 1);
el('depUp').onclick = () => updateDeps(state.dependents + 1);
el('dependents').oninput = () => {
  const v = Number(el('dependents').value);
  if (Number.isFinite(v) && v >= 0) updateDeps(v);
};
el('dependents').onblur = () => { el('dependents').value = String(state.dependents); };

function updateOther(next) {
  state = normalizeConfig({ ...state, otherDeductions: next });
  saveState();
  render();
}
el('otherDown').onclick = () => updateOther(Math.max(0, state.otherDeductions - 100));
el('otherUp').onclick = () => updateOther(state.otherDeductions + 100);
el('otherDed').oninput = () => {
  const v = Number(el('otherDed').value);
  if (Number.isFinite(v) && v >= 0) updateOther(v);
};
el('otherDed').onblur = () => { el('otherDed').value = String(state.otherDeductions); };

// Scrub chart to inspect gross salaries directly
function scrubSvg(clientX) {
  const svg = el('curveSvg');
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  if (!rect.width) return;
  const svgX = ((clientX - rect.left) / rect.width) * 640;
  const ratio = Math.max(0, Math.min(1, (svgX - 56) / (640 - 56 - 20)));
  const gross = Math.round((CHART_MIN + ratio * (CHART_MAX - CHART_MIN)) / 50) * 50;
  updateGross(gross);
}
el('curveSvg').addEventListener('pointerdown', e => scrubSvg(e.clientX));

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateSalary(state);
  const methodLabel = res.irrfChosenKey === 'legal' ? t.legalTitle : t.simpTitle;
  const text = t.summaryTemplate
    .replace('{year}', state.taxYear)
    .replace('{gross}', formatBRL(res.gross))
    .replace('{deps}', String(state.dependents))
    .replace('{inss}', formatBRL(res.inss.total))
    .replace('{method}', methodLabel)
    .replace('{irrf}', formatBRL(res.irrf))
    .replace('{net}', formatBRL(res.net));
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
