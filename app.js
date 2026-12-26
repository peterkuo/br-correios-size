'use strict';

const el = id => document.getElementById(id);
const storageKey = 'br-correios-size.language';
const stateKey = 'br-correios-size.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  length: 36,
  width: 27,
  height: 18,
  actualWeight: 2,
  exemptionRule: 'exempt5'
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
    if (!raw) return normalizeInput(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeInput(DEFAULT_STATE);
    return normalizeInput(parsed);
  } catch {
    return normalizeInput(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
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
    const params = new URLSearchParams({ app: 'br-correios-size', v: ver, lang: code });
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

function renderBoxSvg(result) {
  const svg = el('boxSvg');
  if (!svg) return;
  const { length, width, height } = result.config;
  const strokeColor = result.status === 'over' ? '#a63429'
    : (result.status === 'fee' || result.status === 'below') ? '#9a5b13'
    : '#2f5746';
  const fillTop = result.status === 'over' ? '#faeae8'
    : (result.status === 'fee' || result.status === 'below') ? '#fbf2e1'
    : '#e6eee9';
  const fillFront = '#fffef9';
  const fillSide = '#ebe8dd';

  // Proportional visual projection (clamped ratios so extreme boxes remain clear)
  const maxDim = Math.max(length, width, height, 1);
  const scale = 135 / maxDim;
  const pxL = Math.max(36, Math.min(240, length * scale));
  const pxW = Math.max(24, Math.min(130, width * scale * 0.72));
  const pxH = Math.max(18, Math.min(108, height * scale * 0.85));

  const dx = pxW * 0.62;
  const dy = -pxW * 0.36;
  const cx = 320;
  const cy = 114;
  const x0 = cx - (pxL + dx) / 2;
  const y0 = cy + (pxH - dy) / 2;

  // Front face bottom-left (x0, y0)
  const fBL = [x0, y0];
  const fBR = [x0 + pxL, y0];
  const fTR = [x0 + pxL, y0 - pxH];
  const fTL = [x0, y0 - pxH];

  // Back/Right face shifted by (dx, dy)
  const bBR = [fBR[0] + dx, fBR[1] + dy];
  const bTR = [fTR[0] + dx, fTR[1] + dy];
  const bTL = [fTL[0] + dx, fTL[1] + dy];

  const poly = pts => pts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const nodes = [];

  // Ground shadow
  nodes.push(svgEl('polygon', {
    points: poly([[fBL[0] + 4, fBL[1] + 8], [fBR[0] + 4, fBR[1] + 8], [bBR[0] + 6, bBR[1] + 8], [fBL[0] + dx + 4, fBL[1] + dy + 8]]),
    fill: '#252f28', 'fill-opacity': 0.06
  }));

  // Top, Right, Front faces
  nodes.push(svgEl('polygon', {
    points: poly([fTL, fTR, bTR, bTL]),
    fill: fillTop, stroke: strokeColor, 'stroke-width': 2, 'stroke-linejoin': 'round'
  }));
  nodes.push(svgEl('polygon', {
    points: poly([fBR, bBR, bTR, fTR]),
    fill: fillSide, stroke: strokeColor, 'stroke-width': 2, 'stroke-linejoin': 'round'
  }));
  nodes.push(svgEl('polygon', {
    points: poly([fBL, fBR, fTR, fTL]),
    fill: fillFront, stroke: strokeColor, 'stroke-width': 2.2, 'stroke-linejoin': 'round'
  }));

  // Packing tape accent line on top face
  const mid1 = [(fTL[0] + bTL[0]) / 2, (fTL[1] + bTL[1]) / 2];
  const mid2 = [(fTR[0] + bTR[0]) / 2, (fTR[1] + bTR[1]) / 2];
  nodes.push(svgEl('line', {
    x1: mid1[0].toFixed(1), y1: mid1[1].toFixed(1),
    x2: mid2[0].toFixed(1), y2: mid2[1].toFixed(1),
    stroke: strokeColor, 'stroke-width': 1.4, 'stroke-dasharray': '5 4', 'stroke-opacity': 0.5
  }));

  // Dimension callouts
  const labelStyle = { fill: '#252f28', 'font-size': 12, 'font-weight': 700 };
  nodes.push(svgEl('text', {
    x: ((fBL[0] + fBR[0]) / 2).toFixed(1),
    y: (fBL[1] + 22).toFixed(1),
    'text-anchor': 'middle', ...labelStyle
  }, `${length} cm`));

  nodes.push(svgEl('text', {
    x: ((fBR[0] + bBR[0]) / 2 + 12).toFixed(1),
    y: ((fBR[1] + bBR[1]) / 2 + 12).toFixed(1),
    'text-anchor': 'start', ...labelStyle
  }, `${width} cm`));

  nodes.push(svgEl('text', {
    x: (fTL[0] - 10).toFixed(1),
    y: ((fTL[1] + fBL[1]) / 2 + 4).toFixed(1),
    'text-anchor': 'end', ...labelStyle
  }, `${height} cm`));

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = evaluateCorreios(state);
  state = res.config;

  // Status pill
  const statusMap = {
    ok: t.statusOk,
    fee: t.statusFee,
    below: t.statusBelow,
    over: t.statusOver
  };
  const pill = el('statusPill');
  pill.dataset.status = res.status;
  pill.textContent = statusMap[res.status];

  // Primary metric
  el('billedWeightValue').textContent = res.billedWeight.toFixed(2) + ' kg';
  let reason = '';
  if (res.cubicExempted) {
    reason = t.reasonExempt
      .replace('{cubic}', res.cubicWeight.toFixed(2))
      .replace('{limit}', String(res.exemptionThresholdKg));
  } else if (res.cubicApplies) {
    reason = t.reasonCubic
      .replace('{delta}', res.weightDelta.toFixed(2))
      .replace('{actual}', res.config.actualWeight.toFixed(2));
  } else {
    reason = t.reasonActual.replace('{cubic}', res.cubicWeight.toFixed(2));
  }
  el('billingReason').textContent = reason;

  el('heroSubSummary').textContent = t.heroSubSummary
    .replace('{sum}', res.sumDims.toFixed(1))
    .replace('{max}', res.maxSide.toFixed(1));

  // Alerts list
  const alertList = el('limitAlerts');
  const alerts = [];
  if (res.sideOver100) alerts.push({ text: t.alertSideOver100.replace('{max}', res.maxSide.toFixed(1)), danger: true });
  if (res.sumOver200) alerts.push({ text: t.alertSumOver200.replace('{sum}', res.sumDims.toFixed(1)), danger: true });
  if (res.weightOver30) alerts.push({ text: t.alertWeightOver30.replace('{w}', Math.max(res.config.actualWeight, res.billedWeight).toFixed(2)), danger: true });
  if (res.belowMin) alerts.push({ text: t.alertBelowMin, danger: false });
  if (res.hasSpecialSideFee) alerts.push({ text: t.alertSpecial70, danger: false });

  if (alerts.length) {
    alertList.hidden = false;
    alertList.replaceChildren(...alerts.map(a => {
      const li = document.createElement('li');
      li.className = 'alert-item' + (a.danger ? ' is-danger' : '');
      li.textContent = a.text;
      return li;
    }));
  } else {
    alertList.hidden = true;
    alertList.replaceChildren();
  }

  // Preset & Rule buttons
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const p = BOX_PRESETS[btn.dataset.preset];
    const active = p && p.length === state.length && p.width === state.width && p.height === state.height;
    btn.setAttribute('aria-pressed', String(Boolean(active)));
  }
  for (const btn of document.querySelectorAll('[data-rule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.rule === state.exemptionRule));
  }

  // Sync numeric inputs (skip active input so typing isn't overwritten)
  const syncField = (id, val) => {
    const inp = el(id);
    if (document.activeElement !== inp) inp.value = String(val);
  };
  syncField('dimL', state.length);
  syncField('dimW', state.width);
  syncField('dimH', state.height);
  syncField('actualWeight', state.actualWeight);

  // Gauges
  const sidePct = Math.min(100, (res.maxSide / CORREIOS_LIMITS.maxSideCm) * 100);
  const sideState = res.sideOver100 ? 'over' : res.hasSpecialSideFee ? 'fee' : 'ok';
  el('sideVal').textContent = `${res.maxSide.toFixed(1)} cm`;
  const sideFill = el('sideFill');
  sideFill.style.width = `${sidePct.toFixed(1)}%`;
  sideFill.dataset.state = sideState;

  const sumPct = Math.min(100, (res.sumDims / CORREIOS_LIMITS.maxSumCm) * 100);
  const sumState = res.sumOver200 ? 'over' : 'ok';
  el('sumVal').textContent = `${res.sumDims.toFixed(1)} cm`;
  const sumFill = el('sumFill');
  sumFill.style.width = `${sumPct.toFixed(1)}%`;
  sumFill.dataset.state = sumState;

  // Breakdown
  el('bdCubic').textContent = `${res.cubicWeight.toFixed(2)} kg`;
  el('bdActual').textContent = `${res.config.actualWeight.toFixed(2)} kg`;
  el('bdVolume').textContent = `${res.volumeLiters.toFixed(2)} L`;
  el('bdSpecialFee').textContent = res.hasSpecialSideFee ? t.feeYes : t.feeNo;

  renderBoxSvg(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const p = BOX_PRESETS[btn.dataset.preset];
    if (!p) return;
    state = normalizeInput({ ...state, length: p.length, width: p.width, height: p.height });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-rule]')) {
  btn.onclick = () => {
    state = normalizeInput({ ...state, exemptionRule: btn.dataset.rule });
    saveState();
    render();
  };
}

function bindDim(inputId, downId, upId, key, step, minVal) {
  const inp = el(inputId);
  const update = next => {
    state = normalizeInput({ ...state, [key]: next });
    saveState();
    render();
  };
  el(downId).onclick = () => update(Math.max(minVal, state[key] - step));
  el(upId).onclick = () => update(state[key] + step);
  inp.oninput = () => {
    const v = Number(inp.value);
    if (Number.isFinite(v) && v >= minVal) update(v);
  };
  inp.onblur = () => { inp.value = String(state[key]); };
}

bindDim('dimL', 'dimLDown', 'dimLUp', 'length', 5, 0.5);
bindDim('dimW', 'dimWDown', 'dimWUp', 'width', 5, 0.5);
bindDim('dimH', 'dimHDown', 'dimHUp', 'height', 5, 0.5);
bindDim('actualWeight', 'weightDown', 'weightUp', 'actualWeight', 0.5, 0.1);

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateCorreios(state);
  const ruleLabel = state.exemptionRule === 'exempt5' ? t.ruleExempt5
    : state.exemptionRule === 'exempt10' ? t.ruleExempt10
    : t.ruleAlways;
  const statusMap = {
    ok: t.statusOk,
    fee: t.statusFee,
    below: t.statusBelow,
    over: t.statusOver
  };
  const text = t.summaryTemplate
    .replace('{rule}', ruleLabel)
    .replace('{l}', String(res.config.length))
    .replace('{w}', String(res.config.width))
    .replace('{h}', String(res.config.height))
    .replace('{sum}', res.sumDims.toFixed(1))
    .replace('{max}', res.maxSide.toFixed(1))
    .replace('{actual}', res.config.actualWeight.toFixed(2))
    .replace('{cubic}', res.cubicWeight.toFixed(2))
    .replace('{billed}', res.billedWeight.toFixed(2))
    .replace('{status}', statusMap[res.status]);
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
  state = normalizeInput(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeInput(lastUndoSnapshot);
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

// Global keyboard shortcut '?' to open Help when not typing in an input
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

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
