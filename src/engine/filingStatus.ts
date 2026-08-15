import type { QCAgeBranch, QRRelationship } from './determiner';
import { getThresholds } from './taxYear';

// ---- Types ----

export type MaritalStatus =
  | 'married-spouse-alive'
  | 'spouse-died-this-year'
  | 'spouse-died-prior-year'
  | 'divorced'
  | 'legally-separated'
  | 'never-married';

export type QPRelationshipType =
  | 'qc-eligible'           // child, stepchild, foster child, sibling, step/half-sibling, descendant
  | 'parent'                // biological, adoptive, or stepparent who lives with taxpayer
  | 'other-named-relative'  // grandparent, grandchild, aunt/uncle, niece/nephew, in-law
  | 'none';                 // not related, or related in a way that doesn't qualify a person for HOH

export type HomeCostTier = 'all' | 'most' | 'split' | 'they-paid';

export type FilingStatus = 'single' | 'mfj' | 'mfs' | 'hoh' | 'qss';

export type HOHFailureReason =
  | 'married-not-considered-unmarried'  // spouse in home Jul–Dec, or year-of-death MFJ
  | 'home-costs'                        // taxpayer didn't pay >half own home costs
  | 'no-qualifying-person'              // no live-in QP and no parent exception pursued
  | 'qp-relationship'                   // person's relationship doesn't qualify for HOH
  | 'qp-residency'                      // QP didn't live >half the year
  | 'qp-age'                            // QP doesn't meet any age branch
  | 'qp-self-support'                   // QP provided >half their own support
  | 'qp-joint-return'                   // married QC filed joint return → not taxpayer's dependent
  | 'qp-gross-income'                   // live-in QP gross income over limit
  | 'qp-not-provider'                   // taxpayer didn't provide >half QP's support
  | 'parent-home-costs'                 // taxpayer didn't pay >half of parent's home costs
  | 'parent-gross-income'               // parent gross income over limit
  | 'parent-not-provider';              // taxpayer didn't provide >half parent's support

export type QSSFailureReason =
  | 'outside-window'         // spouse died more than 2 years ago
  | 'no-mfj-year-of-death'   // did not file MFJ in year spouse died
  | 'no-qualifying-child'    // qualifying child did not live with taxpayer all year
  | 'home-costs';            // taxpayer didn't pay >half home costs

export interface HOHOutcome {
  qualifies: boolean;
  reason?: HOHFailureReason;
}

export interface QSSOutcome {
  qualifies: boolean;
  reason?: QSSFailureReason;
}

export interface FilingStatusBreakdown {
  primary: FilingStatus;      // the best status to use
  eligible: FilingStatus[];   // all statuses available, best-to-worst
  hoh: HOHOutcome;            // always present
  qss?: QSSOutcome;           // only when in QSS window (spouse died 1–2 prior years)
  mfj?: true;                 // present iff married (may require spouse cooperation)
  mfs?: true;                 // present iff married
  single?: true;              // present iff not currently married
}

export interface FilingStatusInputs {
  taxYear: number;
  maritalStatus: MaritalStatus;

  // Married-spouse-alive path
  legallySeparated?: boolean;
  spouseInHomeLast6Months?: boolean;       // false = "considered unmarried" → HOH possible
  spouseIsNRA?: boolean;                   // true = non-resident alien → MFS by default

  // Spouse-died-prior-year path
  inQSSWindow?: boolean;                   // true = death was in taxYear-1 or taxYear-2
  filedMFJYearOfDeath?: boolean;
  qssChildLivedAllYear?: boolean;
  qssChildAgeBranch?: QCAgeBranch;         // must meet QC age test
  qssChildProvidedOwnSupport?: boolean;    // true = self-supporting → fails dependency

  // HOH live-in qualifying person
  hasQPCandidate?: boolean;                // someone lived with taxpayer >half the year
  qpRelationshipType?: QPRelationshipType;

  // QC-eligible path
  qpLivedMoreThanHalfYear?: boolean;       // also used for other-named-relative
  qpAgeBranch?: QCAgeBranch;
  qpProvidedOwnSupport?: boolean;          // true = subject provides >50% → fails HOH QP
  qpIsMarried?: boolean;                   // true = QP is married (unmarried QC needs no further check)
  qpFiledJointReturn?: boolean;            // true = married QP filed joint return (not refund-only) → not dependent

  // QR paths (live-in parent and other-named-relative)
  qpGrossIncomeOverLimit?: boolean;
  qpYouProvidedOverHalfSupport?: boolean;

  // Shared: home cost test (HOH live-in paths and QSS)
  homeCostTier?: HomeCostTier;

  // Parent exception path (parent lives separately — no live-in QP)
  hasParentException?: boolean;
  qpParentHomeCostPassed?: boolean;        // taxpayer paid >half cost of parent's home
}

// ---- Relationship mapping ----

export function toQPRelationshipType(r: QRRelationship): QPRelationshipType {
  switch (r) {
    case 'child':
    case 'stepchild':
    case 'foster-child':
    case 'sibling':
    case 'step-sibling':
    case 'half-sibling':
      return 'qc-eligible';
    case 'parent':
    case 'stepparent':
      return 'parent';
    case 'grandchild':
    case 'niece-nephew':
      return 'qc-eligible'; // descendants of child/sibling — QC-eligible under §152(c)(2)
    case 'grandparent':
    case 'aunt-uncle':
    case 'in-law':
      return 'other-named-relative';
    case 'other-relative':
    case 'member-of-household':
    case 'none':
      return 'none';
  }
}

// ---- Helpers ----

export function homeCostPassed(tier: HomeCostTier): boolean {
  return tier === 'all' || tier === 'most';
}

// ---- HOH sub-evaluators ----

export function evaluateQP(inputs: FilingStatusInputs): HOHOutcome {
  if (!inputs.hasQPCandidate || !inputs.qpRelationshipType) {
    return { qualifies: false };
  }

  const type = inputs.qpRelationshipType;

  if (type === 'none') {
    return { qualifies: false, reason: 'qp-relationship' };
  }

  if (type === 'qc-eligible') {
    if (inputs.qpLivedMoreThanHalfYear !== true) return { qualifies: false, reason: 'qp-residency' };

    if (inputs.qpAgeBranch && inputs.qpAgeBranch !== 'none') {
      // QC path: age test passed
      if (inputs.qpProvidedOwnSupport === true) return { qualifies: false, reason: 'qp-self-support' };
      // Married QC must be the taxpayer's dependent — §2(b)(1)(A)(ii).
      // A married QC who files a joint return (not solely to claim a refund) is not a dependent — §152(b)(2).
      if (inputs.qpIsMarried === true && inputs.qpFiledJointReturn === true) {
        return { qualifies: false, reason: 'qp-joint-return' };
      }
      return { qualifies: true };
    }

    // QC age test failed → fall through to QR path (gross income + taxpayer support)
    if (inputs.qpGrossIncomeOverLimit === true) return { qualifies: false, reason: 'qp-gross-income' };
    if (inputs.qpYouProvidedOverHalfSupport !== true) return { qualifies: false, reason: 'qp-not-provider' };
    return { qualifies: true };
  }

  if (type === 'parent') {
    if (inputs.qpGrossIncomeOverLimit === true) return { qualifies: false, reason: 'qp-gross-income' };
    if (inputs.qpYouProvidedOverHalfSupport !== true) return { qualifies: false, reason: 'qp-not-provider' };
    return { qualifies: true };
  }

  if (type === 'other-named-relative') {
    if (inputs.qpLivedMoreThanHalfYear !== true) return { qualifies: false, reason: 'qp-residency' };
    if (inputs.qpGrossIncomeOverLimit === true) return { qualifies: false, reason: 'qp-gross-income' };
    if (inputs.qpYouProvidedOverHalfSupport !== true) return { qualifies: false, reason: 'qp-not-provider' };
    return { qualifies: true };
  }

  return { qualifies: false, reason: 'qp-relationship' };
}

function evaluateParentException(inputs: FilingStatusInputs): HOHOutcome {
  if (inputs.qpParentHomeCostPassed !== true) return { qualifies: false, reason: 'parent-home-costs' };
  if (inputs.qpGrossIncomeOverLimit === true) return { qualifies: false, reason: 'parent-gross-income' };
  if (inputs.qpYouProvidedOverHalfSupport !== true) return { qualifies: false, reason: 'parent-not-provider' };
  return { qualifies: true };
}

function evaluateHOH(inputs: FilingStatusInputs, consideredUnmarried: boolean): HOHOutcome {
  if (!consideredUnmarried) {
    return { qualifies: false, reason: 'married-not-considered-unmarried' };
  }

  // Live-in QP path: check QP first, then home costs
  if (inputs.hasQPCandidate === true) {
    const qpOutcome = evaluateQP(inputs);
    if (!qpOutcome.qualifies) return qpOutcome;
    if (!inputs.homeCostTier || !homeCostPassed(inputs.homeCostTier)) {
      return { qualifies: false, reason: 'home-costs' };
    }
    return { qualifies: true };
  }

  // Parent exception path (home costs checked within the exception itself)
  if (inputs.hasParentException === true) {
    return evaluateParentException(inputs);
  }

  // Wizard exited early because home costs failed before QP/parent was asked
  if (inputs.homeCostTier !== undefined && !homeCostPassed(inputs.homeCostTier)) {
    return { qualifies: false, reason: 'home-costs' };
  }

  return { qualifies: false, reason: 'no-qualifying-person' };
}

function evaluateQSS(inputs: FilingStatusInputs): QSSOutcome {
  if (!inputs.inQSSWindow) return { qualifies: false, reason: 'outside-window' };
  if (!inputs.filedMFJYearOfDeath) return { qualifies: false, reason: 'no-mfj-year-of-death' };
  if (!inputs.qssChildLivedAllYear) return { qualifies: false, reason: 'no-qualifying-child' };
  if (!inputs.qssChildAgeBranch || inputs.qssChildAgeBranch === 'none') {
    return { qualifies: false, reason: 'no-qualifying-child' };
  }
  if (inputs.qssChildProvidedOwnSupport === true) {
    return { qualifies: false, reason: 'no-qualifying-child' };
  }
  if (!inputs.homeCostTier || !homeCostPassed(inputs.homeCostTier)) {
    return { qualifies: false, reason: 'home-costs' };
  }
  return { qualifies: true };
}

// ---- Main function ----

export function determineFilingStatus(inputs: FilingStatusInputs): FilingStatusBreakdown {
  const { maritalStatus } = inputs;

  // Spouse died this year → MFJ for the year of death; HOH not available
  if (maritalStatus === 'spouse-died-this-year') {
    return {
      primary: 'mfj',
      eligible: ['mfj', 'mfs'],
      mfj: true,
      mfs: true,
      hoh: { qualifies: false, reason: 'married-not-considered-unmarried' },
    };
  }

  // Married, spouse alive
  if (maritalStatus === 'married-spouse-alive') {
    // Together all year — MFJ/MFS; HOH not available
    if (!inputs.legallySeparated && inputs.spouseInHomeLast6Months === true) {
      if (inputs.spouseIsNRA) {
        return {
          primary: 'mfs',
          eligible: ['mfs'],
          mfs: true,
          hoh: { qualifies: false, reason: 'married-not-considered-unmarried' },
        };
      }
      return {
        primary: 'mfj',
        eligible: ['mfj', 'mfs'],
        mfj: true,
        mfs: true,
        hoh: { qualifies: false, reason: 'married-not-considered-unmarried' },
      };
    }
    // "Considered unmarried" or legally separated — HOH possible, MFS fallback
    // NRA spouse: MFJ not available (§6013(g) election aside)
    const mfjAvailable = !inputs.spouseIsNRA;
    const hoh = evaluateHOH(inputs, true);
    if (hoh.qualifies) {
      return { primary: 'hoh', eligible: ['hoh', 'mfs'], ...(mfjAvailable ? { mfj: true as const } : {}), mfs: true, hoh };
    }
    return { primary: 'mfs', eligible: ['mfs'], ...(mfjAvailable ? { mfj: true as const } : {}), mfs: true, hoh };
  }

  // Spouse died prior year — evaluate QSS, then HOH, then Single
  if (maritalStatus === 'spouse-died-prior-year') {
    const qss = evaluateQSS(inputs);
    if (qss.qualifies) {
      // QSS conditions satisfy HOH as well (qualifying child all year, home costs paid)
      return {
        primary: 'qss',
        eligible: ['qss', 'hoh', 'single'],
        qss,
        hoh: { qualifies: true },
        single: true,
      };
    }
    const hoh = evaluateHOH(inputs, true);
    if (hoh.qualifies) {
      return { primary: 'hoh', eligible: ['hoh', 'single'], qss, hoh, single: true };
    }
    return { primary: 'single', eligible: ['single'], qss, hoh, single: true };
  }

  // Not married: divorced, legally-separated, never-married — HOH or Single
  const hoh = evaluateHOH(inputs, true);
  if (hoh.qualifies) {
    return { primary: 'hoh', eligible: ['hoh', 'single'], hoh, single: true };
  }
  return { primary: 'single', eligible: ['single'], hoh, single: true };
}

export { getThresholds };
