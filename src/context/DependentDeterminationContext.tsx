import { createContext, useContext, useReducer, type ReactNode } from 'react';
import { toQCRelationship } from '../engine/determiner';
import type {
  CitizenshipStatus,
  QCAgeBranch,
  QRRelationship,
  QRSupportTier,
  SupportTier,
} from '../engine/determiner';
import { getThresholds } from '../engine/taxYear';

// ---- Step IDs ----

export type StepId =
  | 'eligibility-to-claim'
  | 'subject-relationship'
  | 'mfj-check'
  | 'age'
  | 'parent-relationship'
  | 'parent-custody'
  | 'non-custodial-joint-support'
  | 'equal-custody-agi'
  | 'qc-residency'
  | 'qc-support'
  | 'qr-gross-income'
  | 'qr-household'
  | 'qr-support'
  | 'results';

// ---- Parent/custody types ----

export type ParentRelationshipStatus =
  | 'married-joint'
  | 'married-separate'
  | 'divorced'
  | 'legally-separated'
  | 'never-married'
  | 'deceased';

export type CustodyType = 'custodial' | 'non-custodial' | 'shared';

// ---- State ----

export type QCCustodyAuth = 'court-order' | 'form8332' | 'no';

export interface DDState {
  taxYear: number;
  stepIndex: number;

  // Eligibility screen (new Screen 1)
  taxpayerIsDependent: boolean | null;
  taxpayerFilingOnlyForRefund: boolean | null;
  subjectCitizenshipStatus: CitizenshipStatus | null;

  // Shared screens
  subjectRelationship: QRRelationship | null;
  subjectIsHouseholdEmployee: boolean | null;
  subjectIsMarried: boolean | null;
  subjectFiledJointReturn: boolean | null;
  filedOnlyForRefund: boolean | null;
  ageBranch: QCAgeBranch | null;
  taxpayerOlderThanSubject: boolean | null;

  // Parent/custody path (child only)
  parentRelationship: ParentRelationshipStatus | null;
  custodyType: CustodyType | null;
  nonCustodialJointSupportOverHalf: boolean | null;
  nonCustodialChildResidedOverHalf: boolean | null;
  agiComparison: 'i-will' | 'they-will' | null;

  // QC path
  qcResidencyAnswer: 'yes' | 'no' | 'shared' | null;
  qcCustodyAuth: QCCustodyAuth | null;
  qcSupportTier: SupportTier | null;
  qcSupportTaxpayerPct: number | null;
  qcSupportSubjectPct: number | null;

  // QR path
  qrLivedFullYear: boolean | null;
  qrGrossIncome: number | null;
  qrSupportTier: QRSupportTier | null;
  qrSupportTaxpayerPct: number | null;
  qrSupportSubjectPct: number | null;
}

function initialState(taxYear: number): DDState {
  return {
    taxYear,
    stepIndex: 0,
    taxpayerIsDependent: null,
    taxpayerFilingOnlyForRefund: null,
    subjectCitizenshipStatus: null,
    subjectRelationship: null,
    subjectIsHouseholdEmployee: null,
    subjectIsMarried: null,
    subjectFiledJointReturn: null,
    filedOnlyForRefund: null,
    ageBranch: null,
    taxpayerOlderThanSubject: null,
    parentRelationship: null,
    custodyType: null,
    nonCustodialJointSupportOverHalf: null,
    nonCustodialChildResidedOverHalf: null,
    agiComparison: null,
    qcResidencyAnswer: null,
    qcCustodyAuth: null,
    qcSupportTier: null,
    qcSupportTaxpayerPct: null,
    qcSupportSubjectPct: null,
    qrLivedFullYear: null,
    qrGrossIncome: null,
    qrSupportTier: null,
    qrSupportTaxpayerPct: null,
    qrSupportSubjectPct: null,
  };
}

// ---- Step visibility ----

const clearQCPath: Partial<DDState> = {
  parentRelationship: null,
  custodyType: null,
  nonCustodialJointSupportOverHalf: null,
  nonCustodialChildResidedOverHalf: null,
  agiComparison: null,
  qcResidencyAnswer: null,
  qcCustodyAuth: null,
  qcSupportTier: null,
  qcSupportTaxpayerPct: null,
  qcSupportSubjectPct: null,
};

const clearQR: Partial<DDState> = {
  qrLivedFullYear: null,
  qrGrossIncome: null,
  qrSupportTier: null,
  qrSupportTaxpayerPct: null,
  qrSupportSubjectPct: null,
};

function getQRSteps(state: DDState): StepId[] {
  const { grossIncomeLimit } = getThresholds(state.taxYear);
  const steps: StepId[] = ['qr-gross-income'];
  if (state.qrGrossIncome === null) return steps;
  if (state.qrGrossIncome >= grossIncomeLimit) return [...steps, 'results'];

  if (state.subjectRelationship === 'member-of-household' || state.subjectRelationship === 'other-relative') {
    steps.push('qr-household');
    if (state.qrLivedFullYear === null) return steps;
    if (!state.qrLivedFullYear) return [...steps, 'results'];
  }

  // If QC support 'unclear' failed, percentages already collected — skip QR support screen
  const qcUnclearFailed =
    state.qcSupportTier === 'unclear' &&
    state.qcSupportSubjectPct !== null &&
    state.qcSupportSubjectPct > 50;

  if (!qcUnclearFailed) {
    steps.push('qr-support');
    if (state.qrSupportTier === null) return steps;
    if (state.qrSupportTier === 'a3' && state.qrSupportTaxpayerPct === null) return steps;
  }

  return [...steps, 'results'];
}

export function getVisibleSteps(state: DDState): StepId[] {
  const steps: StepId[] = ['eligibility-to-claim'];

  if (state.taxpayerIsDependent === null) return steps;
  if (state.taxpayerIsDependent === true) {
    if (state.taxpayerFilingOnlyForRefund === null) return steps;
    if (!state.taxpayerFilingOnlyForRefund) return [...steps, 'results'];
  }
  if (state.subjectCitizenshipStatus === null) return steps;
  if (state.subjectCitizenshipStatus === 'none') return [...steps, 'results'];

  steps.push('mfj-check');
  if (state.subjectIsMarried === null) return steps;
  if (state.subjectIsMarried === true) {
    if (state.subjectFiledJointReturn === null) return steps;
    if (state.subjectFiledJointReturn === true) {
      if (state.filedOnlyForRefund === null) return steps;
      if (!state.filedOnlyForRefund) return [...steps, 'results'];
    }
  }

  steps.push('subject-relationship');
  if (state.subjectRelationship === null) return steps;
  if (state.subjectRelationship === 'none') return [...steps, 'results'];

  if (state.subjectRelationship === 'member-of-household') {
    // Employee check is inline on the subject-relationship screen
    if (state.subjectIsHouseholdEmployee === null) return steps;
    if (state.subjectIsHouseholdEmployee) return [...steps, 'results'];
  }

  if (toQCRelationship(state.subjectRelationship) === 'none') {
    return [...steps, ...getQRSteps(state)];
  }

  steps.push('age');
  if (state.ageBranch === null) return steps;

  if (state.ageBranch !== 'none') {
    // Disabled dependents have no age limit — skip the taxpayer age comparison
    if (state.ageBranch !== 'disabled') {
      if (state.taxpayerOlderThanSubject === null) return steps;
      if (!state.taxpayerOlderThanSubject) {
        return [...steps, ...getQRSteps(state)];
      }
    }

    // QC path
    if (state.subjectRelationship === 'child') {
      steps.push('parent-relationship');
      if (state.parentRelationship === null) return steps;

      if (state.parentRelationship === 'married-joint' || state.parentRelationship === 'deceased') {
        // Joint/deceased: use residency screen; 'no' goes straight to QR (no Form 8332)
        steps.push('qc-residency');
        if (state.qcResidencyAnswer === null) return steps;
        if (state.qcResidencyAnswer !== 'yes') return [...steps, ...getQRSteps(state)];
      } else {
        // Separate-returns path
        steps.push('parent-custody');
        if (state.custodyType === null) return steps;

        if (state.custodyType === 'custodial') {
          // Custodial parent implicitly passes residency — proceed to support
        } else if (state.custodyType === 'non-custodial') {
          steps.push('non-custodial-joint-support');
          if (state.nonCustodialJointSupportOverHalf === null) return steps;
          if (!state.nonCustodialJointSupportOverHalf) return [...steps, ...getQRSteps(state)];
          // Q1=yes: stay on same step until Q2 is answered
          if (state.nonCustodialChildResidedOverHalf === null) return steps;
          if (!state.nonCustodialChildResidedOverHalf) return [...steps, ...getQRSteps(state)];
          // Q2=yes: stay on same step until Q3 (inline auth) is answered
          if (state.qcCustodyAuth === null) return steps;
          if (state.qcCustodyAuth === 'no') return [...steps, ...getQRSteps(state)];
          // authorized — fall through to support
        } else {
          // shared — equal nights, AGI tiebreaker
          steps.push('equal-custody-agi');
          if (state.agiComparison === null) return steps;

          if (state.agiComparison === 'they-will') {
            // Auth question is inline on the equal-custody-agi screen
            if (state.qcCustodyAuth === null) return steps;
            if (state.qcCustodyAuth === 'no') return [...steps, ...getQRSteps(state)];
            // authorized — fall through to support
          }
          // 'i-will' (deemed custodial) or authorized non-custodial — proceed to support
        }
      }
    } else {
      // Non-child QC relationship: existing residency screen, 'no' → QR
      steps.push('qc-residency');
      if (state.qcResidencyAnswer === null) return steps;
      if (state.qcResidencyAnswer !== 'yes') return [...steps, ...getQRSteps(state)];
    }

    steps.push('qc-support');
    if (state.qcSupportTier === null) return steps;

    // 'unclear' stays on screen until percentages are submitted
    if (state.qcSupportTier === 'unclear' && state.qcSupportTaxpayerPct === null) return steps;

    // Subject supports themselves (fully or significantly) — no one can claim them; skip QR
    if (state.qcSupportTier === 'self' || state.qcSupportTier === 'self-partial') {
      return [...steps, 'results'];
    }

    // 'unclear' with subject providing >50% — fail QC and route to QR
    const qcSupportFailed =
      state.qcSupportTier === 'unclear' &&
      state.qcSupportSubjectPct !== null &&
      state.qcSupportSubjectPct > 50;

    if (qcSupportFailed) return [...steps, ...getQRSteps(state)];

    return [...steps, 'results'];
  } else {
    // QR path
    return [...steps, ...getQRSteps(state)];
  }
}

// ---- Actions ----

type Action =
  | { type: 'SET_TAXPAYER_IS_DEPENDENT'; value: boolean }
  | { type: 'SET_TAXPAYER_FILING_ONLY_FOR_REFUND_ELIGIBILITY'; value: boolean }
  | { type: 'SET_SUBJECT_CITIZENSHIP_STATUS'; value: CitizenshipStatus }
  | { type: 'SET_SUBJECT_RELATIONSHIP'; value: QRRelationship }
  | { type: 'SET_SUBJECT_IS_HOUSEHOLD_EMPLOYEE'; value: boolean }
  | { type: 'SET_SUBJECT_IS_MARRIED'; value: boolean }
  | { type: 'SET_SUBJECT_FILED_JOINT_RETURN'; value: boolean }
  | { type: 'SET_FILED_ONLY_FOR_REFUND'; value: boolean }
  | { type: 'SET_AGE_BRANCH'; value: QCAgeBranch }
  | { type: 'SET_TAXPAYER_OLDER_THAN_SUBJECT'; value: boolean }
  | { type: 'SET_PARENT_RELATIONSHIP'; value: ParentRelationshipStatus }
  | { type: 'SET_CUSTODY_TYPE'; value: CustodyType }
  | { type: 'SET_NON_CUSTODIAL_JOINT_SUPPORT'; value: boolean }
  | { type: 'SET_NON_CUSTODIAL_CHILD_RESIDED'; value: boolean }
  | { type: 'SET_AGI_COMPARISON'; value: 'i-will' | 'they-will' }
  | { type: 'SET_QC_RESIDENCY'; value: 'yes' | 'no' | 'shared' }
  | { type: 'SET_QC_CUSTODY_AUTH'; value: QCCustodyAuth }
  | { type: 'SET_QC_SUPPORT_TIER'; value: SupportTier }
  | { type: 'SET_QC_SUPPORT_PERCENTAGES'; taxpayerPct: number; subjectPct: number }
  | { type: 'SET_QR_LIVED_FULL_YEAR'; value: boolean }
  | { type: 'SET_QR_GROSS_INCOME'; value: number }
  | { type: 'SET_QR_SUPPORT_TIER'; value: QRSupportTier }
  | { type: 'SET_QR_SUPPORT_PERCENTAGES'; taxpayerPct: number; subjectPct: number }
  | { type: 'NEXT' }
  | { type: 'BACK' }
  | { type: 'PARTIAL_RESET' };

function reducer(state: DDState, action: Action): DDState {
  switch (action.type) {
    case 'SET_TAXPAYER_IS_DEPENDENT':
      return {
        ...state,
        taxpayerIsDependent: action.value,
        taxpayerFilingOnlyForRefund: null,
        subjectCitizenshipStatus: null,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        subjectIsMarried: null,
        subjectFiledJointReturn: null,
        filedOnlyForRefund: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_TAXPAYER_FILING_ONLY_FOR_REFUND_ELIGIBILITY':
      return {
        ...state,
        taxpayerFilingOnlyForRefund: action.value,
        subjectCitizenshipStatus: null,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        subjectIsMarried: null,
        subjectFiledJointReturn: null,
        filedOnlyForRefund: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_SUBJECT_CITIZENSHIP_STATUS':
      return {
        ...state,
        subjectCitizenshipStatus: action.value,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        subjectIsMarried: null,
        subjectFiledJointReturn: null,
        filedOnlyForRefund: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_SUBJECT_RELATIONSHIP':
      return {
        ...state,
        subjectRelationship: action.value,
        subjectIsHouseholdEmployee: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_SUBJECT_IS_HOUSEHOLD_EMPLOYEE':
      return {
        ...state,
        subjectIsHouseholdEmployee: action.value,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_SUBJECT_IS_MARRIED':
      return {
        ...state,
        subjectIsMarried: action.value,
        subjectFiledJointReturn: null,
        filedOnlyForRefund: null,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_SUBJECT_FILED_JOINT_RETURN':
      return {
        ...state,
        subjectFiledJointReturn: action.value,
        filedOnlyForRefund: null,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_FILED_ONLY_FOR_REFUND':
      return {
        ...state,
        filedOnlyForRefund: action.value,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_AGE_BRANCH':
      return {
        ...state,
        ageBranch: action.value,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_TAXPAYER_OLDER_THAN_SUBJECT':
      return {
        ...state,
        taxpayerOlderThanSubject: action.value,
        ...clearQCPath,
        ...clearQR,
      };
    case 'SET_PARENT_RELATIONSHIP':
      return {
        ...state,
        parentRelationship: action.value,
        custodyType: null,
        nonCustodialJointSupportOverHalf: null,
        nonCustodialChildResidedOverHalf: null,
        agiComparison: null,
        qcResidencyAnswer: null,
        qcCustodyAuth: null,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_CUSTODY_TYPE':
      return {
        ...state,
        custodyType: action.value,
        nonCustodialJointSupportOverHalf: null,
        nonCustodialChildResidedOverHalf: null,
        agiComparison: null,
        qcResidencyAnswer: null,
        qcCustodyAuth: null,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_NON_CUSTODIAL_JOINT_SUPPORT':
      return {
        ...state,
        nonCustodialJointSupportOverHalf: action.value,
        nonCustodialChildResidedOverHalf: null,
        qcCustodyAuth: null,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_NON_CUSTODIAL_CHILD_RESIDED':
      return {
        ...state,
        nonCustodialChildResidedOverHalf: action.value,
        qcCustodyAuth: null,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_AGI_COMPARISON':
      return {
        ...state,
        agiComparison: action.value,
        qcCustodyAuth: null,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_QC_RESIDENCY':
      return {
        ...state,
        qcResidencyAnswer: action.value,
        qcCustodyAuth: null,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_QC_CUSTODY_AUTH':
      return {
        ...state,
        qcCustodyAuth: action.value,
        qcSupportTier: null,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_QC_SUPPORT_TIER':
      return {
        ...state,
        qcSupportTier: action.value,
        qcSupportTaxpayerPct: null,
        qcSupportSubjectPct: null,
        ...clearQR,
      };
    case 'SET_QC_SUPPORT_PERCENTAGES':
      return {
        ...state,
        qcSupportTaxpayerPct: action.taxpayerPct,
        qcSupportSubjectPct: action.subjectPct,
        ...clearQR,
      };
    case 'SET_QR_LIVED_FULL_YEAR':
      return {
        ...state,
        qrLivedFullYear: action.value,
      };
    case 'SET_QR_GROSS_INCOME':
      return {
        ...state,
        qrGrossIncome: action.value,
        qrLivedFullYear: null,
        qrSupportTier: null,
        qrSupportTaxpayerPct: null,
        qrSupportSubjectPct: null,
      };
    case 'SET_QR_SUPPORT_TIER':
      return {
        ...state,
        qrSupportTier: action.value,
        qrSupportTaxpayerPct: null,
        qrSupportSubjectPct: null,
      };
    case 'SET_QR_SUPPORT_PERCENTAGES':
      return {
        ...state,
        qrSupportTaxpayerPct: action.taxpayerPct,
        qrSupportSubjectPct: action.subjectPct,
      };
    case 'NEXT': {
      const steps = getVisibleSteps(state);
      const next = Math.min(state.stepIndex + 1, steps.length - 1);
      return { ...state, stepIndex: next };
    }
    case 'BACK': {
      return { ...state, stepIndex: Math.max(0, state.stepIndex - 1) };
    }
    case 'PARTIAL_RESET': {
      // Keeps filer-stable answers (taxpayerIsDependent, taxpayerFilingOnlyForRefund).
      // Resets everything from subjectCitizenshipStatus onward so the user can
      // re-evaluate a different subject without re-answering eligibility questions.
      return {
        ...state,
        subjectCitizenshipStatus: null,
        subjectRelationship: null,
        subjectIsHouseholdEmployee: null,
        subjectIsMarried: null,
        subjectFiledJointReturn: null,
        filedOnlyForRefund: null,
        ageBranch: null,
        taxpayerOlderThanSubject: null,
        ...clearQCPath,
        ...clearQR,
        stepIndex: 0,
      };
    }
  }
}

// ---- Context ----

interface DDContextValue {
  state: DDState;
  currentStep: StepId;
  dispatch: React.Dispatch<Action>;
  next: () => void;
  back: () => void;
  partialRestart: () => void;
}

const DDContext = createContext<DDContextValue | null>(null);

export function DependentDeterminationProvider({
  taxYear,
  children,
}: {
  taxYear: number;
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, taxYear, initialState);
  const steps = getVisibleSteps(state);
  const currentStep = steps[state.stepIndex] ?? 'results';

  return (
    <DDContext.Provider
      value={{
        state,
        currentStep,
        dispatch,
        next: () => dispatch({ type: 'NEXT' }),
        back: () => dispatch({ type: 'BACK' }),
        partialRestart: () => dispatch({ type: 'PARTIAL_RESET' }),
      }}
    >
      {children}
    </DDContext.Provider>
  );
}

export function useDependentDetermination(): DDContextValue {
  const ctx = useContext(DDContext);
  if (!ctx) throw new Error('useDependentDetermination used outside provider');
  return ctx;
}
