'use strict';

// Official Brazilian Correios PAC/SEDEX domestic parcel constants (2025–2026 model).
const CORREIOS_LIMITS = Object.freeze({
  minDimsCm: [15, 10, 1], // Sorted descending: L >= 15, W >= 10, H >= 1
  maxSideCm: 100,
  specialSideCm: 70,
  maxSumCm: 200,
  maxWeightKg: 30,
  cubicDivisor: 6000,
  specialFeeRefBrl: 22.6
});

const EXEMPTION_RULES = Object.freeze({
  exempt5: 5,
  exempt10: 10,
  always: 0
});

const BOX_PRESETS = Object.freeze({
  p: { length: 24, width: 16, height: 12 },
  m: { length: 36, width: 27, height: 18 },
  g: { length: 50, width: 40, height: 30 },
  long70: { length: 75, width: 20, height: 20 }
});

function clampNum(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function normalizeInput(input = {}) {
  const rule = Object.hasOwn(EXEMPTION_RULES, input.exemptionRule)
    ? input.exemptionRule
    : 'exempt5';
  return {
    schemaVersion: 1,
    length: roundTo(clampNum(input.length, 0.5, 300, 36), 1),
    width: roundTo(clampNum(input.width, 0.5, 300, 27), 1),
    height: roundTo(clampNum(input.height, 0.5, 300, 18), 1),
    actualWeight: roundTo(clampNum(input.actualWeight, 0.1, 100, 2), 2),
    exemptionRule: rule
  };
}

function evaluateCorreios(input = {}) {
  const cfg = normalizeInput(input);
  const sortedDims = [cfg.length, cfg.width, cfg.height].sort((a, b) => b - a);
  const maxSide = sortedDims[0];
  const sumDims = roundTo(cfg.length + cfg.width + cfg.height, 1);
  const volumeCm3 = cfg.length * cfg.width * cfg.height;
  const volumeLiters = roundTo(volumeCm3 / 1000, 2);
  const cubicWeight = roundTo(volumeCm3 / CORREIOS_LIMITS.cubicDivisor, 2);

  const exemptionThresholdKg = EXEMPTION_RULES[cfg.exemptionRule];
  const cubicExempted = exemptionThresholdKg > 0 && cubicWeight <= exemptionThresholdKg;
  const billedWeight = cubicExempted
    ? cfg.actualWeight
    : Math.max(cfg.actualWeight, cubicWeight);
  const cubicApplies = !cubicExempted && cubicWeight > cfg.actualWeight;
  const weightDelta = roundTo(Math.max(0, billedWeight - cfg.actualWeight), 2);

  const belowMin =
    sortedDims[0] < CORREIOS_LIMITS.minDimsCm[0] ||
    sortedDims[1] < CORREIOS_LIMITS.minDimsCm[1] ||
    sortedDims[2] < CORREIOS_LIMITS.minDimsCm[2];
  const sideOver100 = maxSide > CORREIOS_LIMITS.maxSideCm;
  const sumOver200 = sumDims > CORREIOS_LIMITS.maxSumCm;
  const weightOver30 =
    cfg.actualWeight > CORREIOS_LIMITS.maxWeightKg ||
    billedWeight > CORREIOS_LIMITS.maxWeightKg;
  const overLimit = sideOver100 || sumOver200 || weightOver30;
  const hasSpecialSideFee = maxSide > CORREIOS_LIMITS.specialSideCm;

  let status = 'ok';
  if (overLimit) status = 'over';
  else if (belowMin) status = 'below';
  else if (hasSpecialSideFee) status = 'fee';

  return {
    config: cfg,
    sortedDims,
    maxSide,
    sumDims,
    volumeLiters,
    cubicWeight,
    exemptionThresholdKg,
    cubicExempted,
    cubicApplies,
    billedWeight: roundTo(billedWeight, 2),
    weightDelta,
    belowMin,
    sideOver100,
    sumOver200,
    weightOver30,
    overLimit,
    hasSpecialSideFee,
    headroomTo70: roundTo(CORREIOS_LIMITS.specialSideCm - maxSide, 1),
    headroomTo100: roundTo(CORREIOS_LIMITS.maxSideCm - maxSide, 1),
    headroomTo200: roundTo(CORREIOS_LIMITS.maxSumCm - sumDims, 1),
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    CORREIOS_LIMITS,
    EXEMPTION_RULES,
    BOX_PRESETS,
    normalizeInput,
    evaluateCorreios
  };
}
