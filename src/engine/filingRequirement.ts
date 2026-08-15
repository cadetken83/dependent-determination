import { getThresholds } from './taxYear';
import type { FilingStatus } from './filingStatus';

// ---- Types ----

export type { FilingStatus };

export type FilingTrigger =
  | 'gross-income-threshold'  // Table 1: income meets or exceeds threshold
  | 'mfs-income'              // MFS: income ≥ $5
  | 'mfs-spouse-itemizes'     // MFS: spouse itemizes deductions
  | 'se-income'               // net SE earnings ≥ $400
  | 'aptc'                    // advance premium tax credit received
  | 'msa-hsa-distribution'    // Archer MSA, Medicare Advantage MSA, or HSA distribution received
  | 'dependent-unearned'      // Table 2: unearned income test
  | 'dependent-earned'        // Table 2: earned income test
  | 'dependent-gross';        // Table 2: gross income formula test

export type ShouldFileReason = 'withholding' | 'estimated-tax';
export type ShouldFileMention = 'eitc' | 'ctc' | 'aotc';

export interface FilingRequirementInputs {
  taxYear: number;
  filingStatus: FilingStatus;
  isDependent: boolean;
  subjectAge65OrOlder: boolean;
  subjectIsBlind: boolean;
  spouseAge65OrOlder?: boolean;    // MFJ only
  spouseIsBlind?: boolean;         // MFJ only
  spouseItemizes?: boolean;        // MFS only

  // Non-dependent income (Table 1 path)
  // Either grossIncome (non-SS path) or the three SS-path fields must be provided
  grossIncome?: number;
  ssBenefits?: number;             // total SS/RRB benefits received
  otherIncome?: number;            // non-SS gross income
  taxExemptInterest?: number;      // for combined-income formula

  // Dependent income (Table 2 path)
  earnedIncome?: number;
  unearnedIncome?: number;

  // Special triggers (applicable to both paths)
  hasSeIncome?: boolean;           // net SE earnings ≥ $400
  receivedAptc?: boolean;
  msaHsaDistribution?: boolean;    // any Archer MSA, Medicare Advantage MSA, or HSA distribution received

  // Advisory (only evaluated when mustFile === false)
  hadWithholding?: boolean;
  madeEstimatedPayments?: boolean;
}

export interface FilingRequirementResult {
  mustFile: boolean;
  triggeringRule?: FilingTrigger;
  // Other special triggers also satisfied alongside triggeringRule (e.g. APTC received in
  // addition to qualifying SE income) — noted in the result rather than silently dropped.
  additionalTriggeringRules?: FilingTrigger[];
  threshold?: number;
  incomeCompared?: number;
  // Advisory — only present when mustFile === false
  shouldFileReasons?: ShouldFileReason[];
  shouldFileMentions?: ShouldFileMention[];
}

// ---- SS taxability computation ----

function computeTaxableSS(
  ssBenefits: number,
  otherIncome: number,
  taxExemptInterest: number,
  filingStatus: FilingStatus,
  thresholds: ReturnType<typeof getThresholds>,
): number {
  const { ssCombinedSingleTier1, ssCombinedSingleTier2, ssCombinedMfjTier1, ssCombinedMfjTier2 } =
    thresholds.filingRequirement;

  const combined = otherIncome + taxExemptInterest + ssBenefits * 0.5;

  // MFS: no tier buffers — goes straight to 85% (all combined income triggers taxability)
  if (filingStatus === 'mfs') {
    return Math.min(0.85 * ssBenefits, Math.max(0, 0.85 * combined));
  }

  const tier1 = filingStatus === 'mfj' ? ssCombinedMfjTier1 : ssCombinedSingleTier1;
  const tier2 = filingStatus === 'mfj' ? ssCombinedMfjTier2 : ssCombinedSingleTier2;

  if (combined <= tier1) return 0;

  if (combined <= tier2) {
    return Math.min(0.5 * ssBenefits, 0.5 * (combined - tier1));
  }

  // Above tier2: 85% rate on the excess, plus the 50% portion from the tier1→tier2 band
  const tier1Band = Math.min(0.5 * ssBenefits, 0.5 * (tier2 - tier1));
  return Math.min(0.85 * ssBenefits, 0.85 * (combined - tier2) + tier1Band);
}

// ---- Threshold computations ----

function computeNonDependentThreshold(
  filingStatus: FilingStatus,
  subjectAge65OrOlder: boolean,
  subjectIsBlind: boolean,
  spouseAge65OrOlder: boolean,
  spouseIsBlind: boolean,
  thresholds: ReturnType<typeof getThresholds>,
): number {
  if (filingStatus === 'mfs') return 5;

  const { baseStdSingle, baseStdMfj, baseStdHoh, baseStdQss, additionalSingleHoh, additionalMfjQss } =
    thresholds.filingRequirement;

  let base: number;
  let additionalPerCondition: number;

  switch (filingStatus) {
    case 'single':
      base = baseStdSingle;
      additionalPerCondition = additionalSingleHoh;
      break;
    case 'mfj':
      base = baseStdMfj;
      additionalPerCondition = additionalMfjQss;
      break;
    case 'hoh':
      base = baseStdHoh;
      additionalPerCondition = additionalSingleHoh;
      break;
    case 'qss':
      base = baseStdQss;
      additionalPerCondition = additionalMfjQss;
      break;
  }

  let conditionCount = (subjectAge65OrOlder ? 1 : 0) + (subjectIsBlind ? 1 : 0);
  if (filingStatus === 'mfj') {
    conditionCount += (spouseAge65OrOlder ? 1 : 0) + (spouseIsBlind ? 1 : 0);
  }

  return base + additionalPerCondition * conditionCount;
}

// ---- Main engine ----

export function determineFilingRequirement(inputs: FilingRequirementInputs): FilingRequirementResult {
  const thresholds = getThresholds(inputs.taxYear);

  // Special triggers checked first (apply to all paths). Any combination can be true at
  // once — report the rest as additional triggers rather than discarding them.
  const activeSpecialTriggers: FilingTrigger[] = [];
  if (inputs.hasSeIncome === true) activeSpecialTriggers.push('se-income');
  if (inputs.receivedAptc === true) activeSpecialTriggers.push('aptc');
  if (inputs.msaHsaDistribution === true) activeSpecialTriggers.push('msa-hsa-distribution');

  if (activeSpecialTriggers.length > 0) {
    const [triggeringRule, ...additionalTriggeringRules] = activeSpecialTriggers;
    return {
      mustFile: true,
      triggeringRule,
      additionalTriggeringRules: additionalTriggeringRules.length > 0 ? additionalTriggeringRules : undefined,
    };
  }

  if (inputs.isDependent) {
    return evaluateDependent(inputs, thresholds);
  }
  return evaluateNonDependent(inputs, thresholds);
}

function evaluateNonDependent(
  inputs: FilingRequirementInputs,
  thresholds: ReturnType<typeof getThresholds>,
): FilingRequirementResult {
  const { filingStatus, subjectAge65OrOlder, subjectIsBlind } = inputs;
  const spouseAge65OrOlder = inputs.spouseAge65OrOlder ?? false;
  const spouseIsBlind = inputs.spouseIsBlind ?? false;

  // Compute effective gross income (with SS taxability if applicable)
  let effectiveGross: number;
  if (inputs.ssBenefits !== undefined && inputs.ssBenefits > 0) {
    const other = inputs.otherIncome ?? 0;
    const taxExempt = inputs.taxExemptInterest ?? 0;
    const taxableSS = computeTaxableSS(inputs.ssBenefits, other, taxExempt, filingStatus, thresholds);
    effectiveGross = other + taxableSS;
  } else {
    effectiveGross = inputs.grossIncome ?? 0;
  }

  if (filingStatus === 'mfs') {
    // MFS: threshold is $5 regardless of age/blindness
    if (effectiveGross >= 5) {
      return { mustFile: true, triggeringRule: 'mfs-income', threshold: 5, incomeCompared: effectiveGross };
    }
    // Income < $5: still must file if spouse itemizes
    if (inputs.spouseItemizes === true) {
      return { mustFile: true, triggeringRule: 'mfs-spouse-itemizes', threshold: 5, incomeCompared: effectiveGross };
    }
    return buildNotRequired(inputs);
  }

  const threshold = computeNonDependentThreshold(
    filingStatus,
    subjectAge65OrOlder,
    subjectIsBlind,
    spouseAge65OrOlder,
    spouseIsBlind,
    thresholds,
  );

  if (effectiveGross >= threshold) {
    return { mustFile: true, triggeringRule: 'gross-income-threshold', threshold, incomeCompared: effectiveGross };
  }

  return buildNotRequired(inputs);
}

function evaluateDependent(
  inputs: FilingRequirementInputs,
  thresholds: ReturnType<typeof getThresholds>,
): FilingRequirementResult {
  const {
    filingStatus,
    subjectAge65OrOlder,
    subjectIsBlind,
  } = inputs;
  const spouseAge65OrOlder = inputs.spouseAge65OrOlder ?? false;
  const spouseIsBlind = inputs.spouseIsBlind ?? false;

  const isMarried = filingStatus === 'mfj' || filingStatus === 'mfs';
  const {
    depUnearnedBase,
    depEarnedBase,
    depEarnedCap,
    depEarnedAddon,
    additionalSingleHoh,
    additionalMfjQss,
  } = thresholds.filingRequirement;

  const additionalPerCondition = isMarried ? additionalMfjQss : additionalSingleHoh;
  let conditionCount = (subjectAge65OrOlder ? 1 : 0) + (subjectIsBlind ? 1 : 0);
  if (isMarried) {
    conditionCount += (spouseAge65OrOlder ? 1 : 0) + (spouseIsBlind ? 1 : 0);
  }
  const additionalTotal = additionalPerCondition * conditionCount;

  // Compute income figures (SS can contribute to unearned income)
  let earnedIncome = inputs.earnedIncome ?? 0;
  let unearnedIncome = inputs.unearnedIncome ?? 0;

  if (inputs.ssBenefits !== undefined && inputs.ssBenefits > 0) {
    // For dependents, SS appears as unearned income; other income is also unearned here
    const other = inputs.otherIncome ?? 0;
    const taxExempt = inputs.taxExemptInterest ?? 0;
    const taxableSS = computeTaxableSS(inputs.ssBenefits, other, taxExempt, filingStatus, thresholds);
    unearnedIncome += taxableSS + other;
  }

  const grossIncome = earnedIncome + unearnedIncome;

  // Test 1: unearned income
  const unearnedThreshold = depUnearnedBase + additionalTotal;
  if (unearnedIncome > unearnedThreshold) {
    return {
      mustFile: true,
      triggeringRule: 'dependent-unearned',
      threshold: unearnedThreshold,
      incomeCompared: unearnedIncome,
    };
  }

  // Test 2: earned income
  const earnedThreshold = depEarnedBase + additionalTotal;
  if (earnedIncome > earnedThreshold) {
    return {
      mustFile: true,
      triggeringRule: 'dependent-earned',
      threshold: earnedThreshold,
      incomeCompared: earnedIncome,
    };
  }

  // Test 3: gross income formula
  const grossThreshold = Math.max(depUnearnedBase, Math.min(earnedIncome, depEarnedCap) + depEarnedAddon) + additionalTotal;
  if (grossIncome > grossThreshold) {
    return {
      mustFile: true,
      triggeringRule: 'dependent-gross',
      threshold: grossThreshold,
      incomeCompared: grossIncome,
    };
  }

  return buildNotRequired(inputs);
}

function buildNotRequired(inputs: FilingRequirementInputs): FilingRequirementResult {
  const shouldFileReasons: ShouldFileReason[] = [];
  if (inputs.hadWithholding === true) shouldFileReasons.push('withholding');
  if (inputs.madeEstimatedPayments === true) shouldFileReasons.push('estimated-tax');

  return {
    mustFile: false,
    shouldFileReasons: shouldFileReasons.length > 0 ? shouldFileReasons : undefined,
    shouldFileMentions: ['eitc', 'ctc', 'aotc'],
  };
}
