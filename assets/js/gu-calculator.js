// HG-Tech Interactive RT/CR Geometric Unsharpness (Ug) Calculator
// Formula: Ug = F * OFD / SOD   |   M = SFD / SOD   |   SFD = SOD + OFD

const CODE_PRESETS = {
  'asme-under2': { label: 'ASME Sec. V Art. 2 (t < 2 in / 50 mm)', maxIn: 0.020 },
  'asme-2to3':   { label: 'ASME Sec. V Art. 2 (2–3 in / 50–75 mm)', maxIn: 0.030 },
  'asme-3to4':   { label: 'ASME Sec. V Art. 2 (3–4 in / 75–100 mm)', maxIn: 0.040 },
  'asme-over4':  { label: 'ASME Sec. V Art. 2 (t > 4 in / 100 mm)', maxIn: 0.070 },
  'astm-e1742':  { label: 'ASTM E1742 Aerospace (Class 1 / Critical)', maxIn: 0.008 },
  'aws-d11':     { label: 'AWS D1.1 Structural Steel (General)', maxIn: 0.020 },
  'api-1104':    { label: 'API 1104 Pipeline Welds (Typical)', maxIn: 0.020 },
  'custom':      { label: 'Custom Code Limit', maxIn: 0.020 },
};

const IN_TO_MM = 25.4;

const state = {
  unit: 'in', // 'in' | 'mm'
  mode: 'sod', // 'sod' (SOD & OFD) | 'sfd' (SFD & OFD)
};

const els = {
  unitBtns: document.querySelectorAll('[data-unit]'),
  modeBtns: document.querySelectorAll('[data-mode]'),
  focal: document.getElementById('calc-focal'),
  distPrimary: document.getElementById('calc-dist-primary'),
  distPrimaryLabel: document.getElementById('calc-dist-primary-label'),
  ofd: document.getElementById('calc-ofd'),
  preset: document.getElementById('calc-preset'),
  customLimitWrap: document.getElementById('calc-custom-limit-wrap'),
  customLimit: document.getElementById('calc-custom-limit'),
  unitTags: document.querySelectorAll('[data-unit-label]'),
  ugValue: document.getElementById('out-ug'),
  ugAlt: document.getElementById('out-ug-alt'),
  statusBadge: document.getElementById('out-status'),
  magValue: document.getElementById('out-mag'),
  sfdValue: document.getElementById('out-sfd'),
  sodValue: document.getElementById('out-sod'),
  minSodValue: document.getElementById('out-min-sod'),
  marginNote: document.getElementById('out-margin-note'),
  printBtn: document.getElementById('calc-print-btn'),
  resetBtn: document.getElementById('calc-reset-btn'),
};

function fmt(num, digits = 4) {
  if (!Number.isFinite(num)) return '—';
  return num.toFixed(digits);
}

function getLimitInCurrentUnit() {
  const key = els.preset.value;
  if (key === 'custom') {
    const val = parseFloat(els.customLimit.value);
    return Number.isFinite(val) && val > 0 ? val : 0.02;
  }
  const maxIn = CODE_PRESETS[key]?.maxIn ?? 0.02;
  return state.unit === 'in' ? maxIn : maxIn * IN_TO_MM;
}

function recalculate() {
  const F = parseFloat(els.focal.value);
  const primaryDist = parseFloat(els.distPrimary.value);
  const OFD = parseFloat(els.ofd.value);
  const limit = getLimitInCurrentUnit();

  els.customLimitWrap.hidden = els.preset.value !== 'custom';

  const SOD = state.mode === 'sod' ? primaryDist : primaryDist - OFD;
  const SFD = state.mode === 'sod' ? primaryDist + OFD : primaryDist;

  if (!Number.isFinite(F) || !Number.isFinite(OFD) || !Number.isFinite(SOD) || F <= 0 || OFD < 0 || SOD <= 0) {
    els.ugValue.textContent = 'Invalid input';
    els.ugAlt.textContent = 'Ensure F > 0, OFD ≥ 0, and SOD > 0';
    els.statusBadge.textContent = 'CHECK VALUES';
    els.statusBadge.className = 'status-badge status-fail';
    els.magValue.textContent = '—';
    els.sfdValue.textContent = '—';
    els.sodValue.textContent = '—';
    els.minSodValue.textContent = '—';
    els.marginNote.textContent = 'Adjust source-to-object and focal spot values.';
    return;
  }

  const Ug = (F * OFD) / SOD;
  const M = SFD / SOD;
  const minSod = limit > 0 ? (F * OFD) / limit : 0;
  const pass = Ug <= limit + 1e-9;
  const otherUnit = state.unit === 'in' ? 'mm' : 'in';
  const ugOther = state.unit === 'in' ? Ug * IN_TO_MM : Ug / IN_TO_MM;
  const limitOther = state.unit === 'in' ? limit * IN_TO_MM : limit / IN_TO_MM;

  els.ugValue.textContent = `${fmt(Ug, 4)} ${state.unit}`;
  els.ugAlt.textContent = `= ${fmt(ugOther, 4)} ${otherUnit}  (Limit: ${fmt(limit, 4)} ${state.unit} / ${fmt(limitOther, 3)} ${otherUnit})`;

  els.statusBadge.textContent = pass ? 'PASSES CODE' : 'EXCEEDS LIMIT';
  els.statusBadge.className = `status-badge ${pass ? 'status-pass' : 'status-fail'}`;

  els.magValue.textContent = `${fmt(M, 3)}×`;
  els.sfdValue.textContent = `${fmt(SFD, 2)} ${state.unit}`;
  els.sodValue.textContent = `${fmt(SOD, 2)} ${state.unit}`;
  els.minSodValue.textContent = `${fmt(minSod, 2)} ${state.unit}`;

  const pct = limit > 0 ? ((limit - Ug) / limit) * 100 : 0;
  els.marginNote.textContent = pass
    ? `Within governing limit by ${Math.abs(pct).toFixed(1)}% headroom (min required SFD: ${fmt(minSod + OFD, 2)} ${state.unit}).`
    : `Exceeds code limit by ${Math.abs(pct).toFixed(1)}%. Increase SOD to at least ${fmt(minSod, 2)} ${state.unit} or reduce focal spot F.`;
}

function setUnit(nextUnit) {
  if (nextUnit === state.unit) return;
  const factor = nextUnit === 'mm' ? IN_TO_MM : 1 / IN_TO_MM;
  [els.focal, els.distPrimary, els.ofd, els.customLimit].forEach((input) => {
    const v = parseFloat(input.value);
    if (Number.isFinite(v)) {
      input.value = (v * factor).toFixed(nextUnit === 'mm' ? 2 : 3);
    }
  });
  state.unit = nextUnit;
  els.unitBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unit === nextUnit)));
  els.unitTags.forEach((el) => {
    el.textContent = nextUnit;
  });
  recalculate();
}

function setMode(nextMode) {
  if (nextMode === state.mode) return;
  const primary = parseFloat(els.distPrimary.value) || 0;
  const ofd = parseFloat(els.ofd.value) || 0;
  if (nextMode === 'sfd') {
    els.distPrimary.value = (primary + ofd).toFixed(state.unit === 'mm' ? 2 : 3);
    els.distPrimaryLabel.textContent = 'SFD — Source-to-Film / Detector';
  } else {
    els.distPrimary.value = Math.max(0.1, primary - ofd).toFixed(state.unit === 'mm' ? 2 : 3);
    els.distPrimaryLabel.textContent = 'SOD — Source-to-Object Distance';
  }
  state.mode = nextMode;
  els.modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === nextMode)));
  recalculate();
}

if (els.focal) {
  els.unitBtns.forEach((b) => b.addEventListener('click', () => setUnit(b.dataset.unit)));
  els.modeBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  [els.focal, els.distPrimary, els.ofd, els.preset, els.customLimit].forEach((input) => {
    input.addEventListener('input', recalculate);
    input.addEventListener('change', recalculate);
  });

  els.printBtn?.addEventListener('click', () => window.print());
  els.resetBtn?.addEventListener('click', () => {
    state.unit = 'in';
    state.mode = 'sod';
    els.unitBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.unit === 'in')));
    els.modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === 'sod')));
    els.unitTags.forEach((el) => (el.textContent = 'in'));
    els.distPrimaryLabel.textContent = 'SOD — Source-to-Object Distance';
    els.focal.value = '0.125';
    els.distPrimary.value = '34.0';
    els.ofd.value = '1.5';
    els.preset.value = 'asme-under2';
    els.customLimit.value = '0.020';
    recalculate();
  });

  recalculate();
}
