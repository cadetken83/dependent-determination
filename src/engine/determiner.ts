// ---- Citizenship ----

export type CitizenshipStatus =
  | 'us-citizen'
  | 'us-national'
  | 'us-resident-alien'
  | 'canada-mexico-resident'
  | 'none';

// ---- Relationships ----

export type QCRelationship =
  | 'child'
  | 'stepchild'
  | 'foster-child'
  | 'sibling'
  | 'step-sibling'
  | 'half-sibling'
  | 'descendant-of-above'
  | 'none';

export type QRRelationship =
  | 'child'
  | 'stepchild'
  | 'foster-child'
  | 'grandchild'
  | 'sibling'
  | 'step-sibling'
  | 'half-sibling'
  | 'niece-nephew'
  | 'parent'
  | 'stepparent'
  | 'grandparent'
  | 'aunt-uncle'
  | 'in-law'
  | 'other-relative'
  | 'member-of-household'
  | 'none';

// ---- Age ----

export type QCAgeBranch = 'under-19' | 'under-24-student' | 'disabled' | 'none';

// ---- Support ----

export type SupportTier = 'all' | 'most' | 'unclear' | 'self-partial' | 'self';

export interface SupportAnswer {
  tier: SupportTier;
  taxpayerPct?: number;
  subjectPct?: number;
}

export type QRSupportTier = 'all' | 'most' | 'a3' | 'a4' | 'self';

export interface QRSupportAnswer {
  tier: QRSupportTier;
  taxpayerPct?: number;
  subjectPct?: number;
}

// ---- QC ----

export type QCFailReason =
  | 'joint-return'
  | 'relationship'
  | 'age'
  | 'residency'
  | 'support';

export interface QCInputs {
  relationship: QCRelationship;
  ageBranch: QCAgeBranch;
  livedWithTaxpayer: boolean;
  form8332Present: boolean;
  support: SupportAnswer;
  filedJointReturn: boolean;
  filedOnlyForRefund: boolean;
}

export interface QCResult {
  passed: boolean;
  failReason?: QCFailReason;
}

// ---- QR ----

export interface QRInputs {
  relationship: QRRelationship;
  livedFullYear: boolean;
  grossIncome: number;
  grossIncomeLimit: number;
  support: QRSupportAnswer;
  filedJointReturn: boolean;
  filedOnlyForRefund: boolean;
}

export type QRFailReason =
  | 'joint-return'
  | 'relationship'
  | 'household'
  | 'gross-income'
  | 'support-subject'
  | 'support-taxpayer';

export interface QRResult {
  passed: boolean;
  msaSituation: boolean;
  // True when othersPct >= 50: a single "other" contributor may cover >50% and
  // qualify for QR outright, meaning MSA may not apply despite the 10-50% window.
  msaAmbiguous?: boolean;
  failReason?: QRFailReason;
}

// ---- Final ----

export type FinalResultType = 'qc' | 'qr' | 'neither' | 'msa';

export interface FinalResult {
  type: FinalResultType;
  qcResult: QCResult;
  qrResult?: QRResult;
  showCompetingClaimerCallout: boolean;
}

// ---- Relationship mapping ----

export function toQCRelationship(r: QRRelationship): QCRelationship {
  switch (r) {
    case 'child':
    case 'stepchild':
    case 'foster-child':
    case 'sibling':
    case 'step-sibling':
    case 'half-sibling':
      return r;
    case 'grandchild':
    case 'niece-nephew':
      return 'descendant-of-above';
    default:
      return 'none';
  }
}

// ---- Evaluation ----

function isQCSupportPassed(support: SupportAnswer): boolean {
  switch (support.tier) {
    case 'all':
    case 'most':
      return true;
    case 'self':
    case 'self-partial':
      return false;
    case 'unclear': {
      const { subjectPct } = support;
      if (subjectPct === undefined) return false;
      return subjectPct <= 50;
    }
  }
}

function isJointReturnPassed(
  filedJointReturn: boolean,
  filedOnlyForRefund: boolean,
): boolean {
  return !filedJointReturn || filedOnlyForRefund;
}

export function evaluateQC(inputs: QCInputs): QCResult {
  if (!isJointReturnPassed(inputs.filedJointReturn, inputs.filedOnlyForRefund)) {
    return { passed: false, failReason: 'joint-return' };
  }
  if (inputs.relationship === 'none') {
    return { passed: false, failReason: 'relationship' };
  }
  if (inputs.ageBranch === 'none') {
    return { passed: false, failReason: 'age' };
  }
  if (!inputs.livedWithTaxpayer && !inputs.form8332Present) {
    return { passed: false, failReason: 'residency' };
  }
  if (!isQCSupportPassed(inputs.support)) {
    return { passed: false, failReason: 'support' };
  }
  return { passed: true };
}

type QRSupportOutcome = 'pass' | 'msa' | 'msa-ambiguous' | 'fail-subject' | 'fail-taxpayer';

function evaluateQRSupport(support: QRSupportAnswer): QRSupportOutcome {
  switch (support.tier) {
    case 'all':
    case 'most':
      return 'pass';
    case 'self':
      return 'fail-subject';
    case 'a4':
      return 'fail-subject';
    case 'a3': {
      const { taxpayerPct, subjectPct } = support;
      if (taxpayerPct === undefined || subjectPct === undefined) return 'fail-subject';
      if (subjectPct > 50) return 'fail-subject';
      if (taxpayerPct <= 10) return 'fail-taxpayer';
      // If the aggregate of all other contributors is >= 50%, one of them may
      // qualify for QR outright — MSA would not apply in that case.
      const othersPct = 100 - taxpayerPct - subjectPct;
      if (othersPct >= 50) return 'msa-ambiguous';
      return 'msa';
    }
  }
}

export function evaluateQR(inputs: QRInputs): QRResult {
  if (!isJointReturnPassed(inputs.filedJointReturn, inputs.filedOnlyForRefund)) {
    return { passed: false, msaSituation: false, failReason: 'joint-return' };
  }
  if (inputs.relationship === 'none') {
    return { passed: false, msaSituation: false, failReason: 'relationship' };
  }
  if (inputs.grossIncome >= inputs.grossIncomeLimit) {
    return { passed: false, msaSituation: false, failReason: 'gross-income' };
  }
  if ((inputs.relationship === 'member-of-household' || inputs.relationship === 'other-relative') && !inputs.livedFullYear) {
    return { passed: false, msaSituation: false, failReason: 'household' };
  }
  const supportOutcome = evaluateQRSupport(inputs.support);
  if (supportOutcome === 'fail-subject') {
    return { passed: false, msaSituation: false, failReason: 'support-subject' };
  }
  if (supportOutcome === 'fail-taxpayer') {
    return { passed: false, msaSituation: false, failReason: 'support-taxpayer' };
  }
  if (supportOutcome === 'msa') {
    return { passed: false, msaSituation: true };
  }
  if (supportOutcome === 'msa-ambiguous') {
    return { passed: false, msaSituation: true, msaAmbiguous: true };
  }
  return { passed: true, msaSituation: false };
}

export function determineFinalResult(
  qcInputs: QCInputs,
  qrInputs: QRInputs,
): FinalResult {
  const qcResult = evaluateQC(qcInputs);

  if (qcResult.passed) {
    return { type: 'qc', qcResult, showCompetingClaimerCallout: false };
  }

  const qrResult = evaluateQR(qrInputs);

  // Competing-claimer callout: only when QC failed due to residency (subject lived
  // elsewhere — another taxpayer they lived with might be able to claim them).
  // Not shown for age (can't be QC for anyone), joint-return (universal disqualifier
  // that blocks all claimers), or support (subject self-supports >50%, same for all).
  const subjectIsQCEligible = toQCRelationship(qrInputs.relationship) !== 'none';
  const showCompetingClaimerCallout = subjectIsQCEligible && qcResult.failReason === 'residency';

  if (qrResult.msaSituation) {
    return { type: 'msa', qcResult, qrResult, showCompetingClaimerCallout };
  }
  if (qrResult.passed) {
    return { type: 'qr', qcResult, qrResult, showCompetingClaimerCallout };
  }
  return { type: 'neither', qcResult, qrResult, showCompetingClaimerCallout };
}
