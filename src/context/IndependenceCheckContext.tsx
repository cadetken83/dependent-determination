import { createContext, useContext, useReducer, type ReactNode } from 'react';
import { toQCRelationship } from '../engine/determiner';
import type { QCAgeBranch, QRRelationship, QRSupportTier } from '../engine/determiner';
import type { QCCustodyAuth, ParentRelationshipStatus, CustodyType } from './DependentDeterminationContext';
import { getThresholds } from '../engine/taxYear';

// ---- Step IDs ----

export type ICStepId =
  | 'pre-check'
  | 'p1-support'
  | 'claimer-relationship'
  | 'user-age'
  | 'parent-relationship'
  | 'parent-custody'
  | 'non-custodial-eligibility'
  | 'parent-agi-comparison'
  | 'qc-residency'
  | 'qr-gross-income'
  | 'qr-household'
  | 'qr-support'
  | 'results';

// ---- State ----

export interface ICState {
  taxYear: number;
  stepIndex: number;
  // Pre-check (citizenship + marriage/MFJ)
  citizenshipQualifies: boolean | null;
  p1IsMarried: boolean | null;
  p1FiledMFJ: boolean | null;
  p1FiledOnlyForRefund: boolean | null;
  // Phase 1
  p1ProvidedOwnSupport: 'more-than-half' | 'half-or-less' | 'unsure' | null;
  p1SelfSupportPct:    number | null;
  p1ClaimerSupportPct: number | null;
  // Phase 2 — claimer
  claimerRelationship: QRRelationship | null;
  claimerIsHouseholdEmployee: boolean | null;
  // Phase 2 — user
  userAgeBranch: QCAgeBranch | null;
  claimerOlderThanUser: boolean | null;
  // Phase 2 — parent path (when claimer is parent)
  parentRelationship: ParentRelationshipStatus | null;
  custodyType: CustodyType | null;
  icNonCustodialJointSupport: boolean | null;
  icNonCustodialChildResided: boolean | null;
  parentAGIComparison: 'claimer-higher' | 'other-higher' | null;
  // Phase 2 — QC path
  qcResidencyAnswer: 'yes' | 'no' | 'shared' | null;
  qcCustodyAuth: QCCustodyAuth | null;
  // Phase 2 — QR path (QC support derived from Phase 1, not stored)
  qrGrossIncome: number | null;
  qrLivedFullYear: boolean | null;
  qrSupportTier: QRSupportTier | null;
  qrSupportClaimerPct: number | null;
  qrSupportUserPct: number | null;
}

function initialState(taxYear: number): ICState {
  return {
    taxYear,
    stepIndex: 0,
    citizenshipQualifies: null,
    p1IsMarried: null,
    p1FiledMFJ: null,
    p1FiledOnlyForRefund: null,
    p1ProvidedOwnSupport: null,
    p1SelfSupportPct: null,
    p1ClaimerSupportPct: null,
    claimerRelationship: null,
    claimerIsHouseholdEmployee: null,
    userAgeBranch: null,
    claimerOlderThanUser: null,
    parentRelationship: null,
    custodyType: null,
    icNonCustodialJointSupport: null,
    icNonCustodialChildResided: null,
    parentAGIComparison: null,
    qcResidencyAnswer: null,
    qcCustodyAuth: null,
    qrGrossIncome: null,
    qrLivedFullYear: null,
    qrSupportTier: null,
    qrSupportClaimerPct: null,
    qrSupportUserPct: null,
  };
}

// ---- Step visibility ----

const clearQCPath: Partial<ICState> = {
  parentRelationship: null,
  custodyType: null,
  parentAGIComparison: null,
  qcResidencyAnswer: null,
  qcCustodyAuth: null,
};

const clearParentPath: Partial<ICState> = {
  custodyType: null,
  parentAGIComparison: null,
  qcResidencyAnswer: null,
  qcCustodyAuth: null,
};

const clearCustodyPath: Partial<ICState> = {
  icNonCustodialJointSupport: null,
  icNonCustodialChildResided: null,
  parentAGIComparison: null,
  qcResidencyAnswer: null,
  qcCustodyAuth: null,
};

const clearQRPath: Partial<ICState> = {
  qrGrossIncome: null,
  qrLivedFullYear: null,
  qrSupportTier: null,
  qrSupportClaimerPct: null,
  qrSupportUserPct: null,
};

const clearPhase2: Partial<ICState> = {
  claimerRelationship: null,
  claimerIsHouseholdEmployee: null,
  userAgeBranch: null,
  claimerOlderThanUser: null,
  ...clearQCPath,
  ...clearQRPath,
};

function getQRSteps(state: ICState): ICStepId[] {
  const { grossIncomeLimit } = getThresholds(state.taxYear);
  const steps: ICStepId[] = ['qr-gross-income'];

  if (state.qrGrossIncome === null) return steps;
  if (state.qrGrossIncome >= grossIncomeLimit) return [...steps, 'results'];

  if (
    state.claimerRelationship === 'member-of-household' ||
    state.claimerRelationship === 'other-relative'
  ) {
    steps.push('qr-household');
    if (state.qrLivedFullYear === null) return steps;
    if (!state.qrLivedFullYear) return [...steps, 'results'];
  }

  steps.push('qr-support');
  if (state.qrSupportTier === null) return steps;
  if (state.qrSupportTier === 'a3' && state.qrSupportClaimerPct === null) return steps;

  return [...steps, 'results'];
}

export function getVisibleSteps(state: ICState): ICStepId[] {
  // Pre-check: citizenship + marriage/MFJ (all on one screen)
  const steps: ICStepId[] = ['pre-check'];
  if (state.citizenshipQualifies === null) return steps;
  if (!state.citizenshipQualifies) return [...steps, 'results'];

  if (state.p1IsMarried === null) return steps;
  if (state.p1IsMarried === true) {
    if (state.p1FiledMFJ === null) return steps;
    if (state.p1FiledMFJ === true) {
      if (state.p1FiledOnlyForRefund === null) return steps;
      if (!state.p1FiledOnlyForRefund) return [...steps, 'results'];
    }
  }

  // Phase 1
  steps.push('p1-support');
  if (state.p1ProvidedOwnSupport === null) return steps;
  if (state.p1ProvidedOwnSupport === 'more-than-half') return [...steps, 'results'];
  if (state.p1ProvidedOwnSupport === 'unsure') {
    if (state.p1SelfSupportPct === null) return steps;
    if (state.p1SelfSupportPct > 50) return [...steps, 'results'];
  }

  // Phase 2
  steps.push('claimer-relationship');
  if (state.claimerRelationship === null) return steps;
  if (state.claimerRelationship === 'none') return [...steps, 'results'];

  if (state.claimerRelationship === 'member-of-household') {
    // Employee check is inline on the claimer-relationship screen
    if (state.claimerIsHouseholdEmployee === null) return steps;
    if (state.claimerIsHouseholdEmployee) return [...steps, 'results'];
  }

  // Not QC-eligible → go straight to QR
  if (toQCRelationship(state.claimerRelationship) === 'none') {
    return [...steps, ...getQRSteps(state)];
  }

  steps.push('user-age');
  if (state.userAgeBranch === null) return steps;

  if (state.userAgeBranch !== 'none') {
    if (state.userAgeBranch !== 'disabled') {
      // Comparison is inline on the user-age screen
      if (state.claimerOlderThanUser === null) return steps;
      if (!state.claimerOlderThanUser) {
        // Claimer is not older than user → QC age test fails → QR
        return [...steps, ...getQRSteps(state)];
      }
    }

    // 'child' means the claimer is the user's parent (from claimer's view, user is their child)
    if (state.claimerRelationship === 'child') {
      steps.push('parent-relationship');
      if (state.parentRelationship === null) return steps;

      if (state.parentRelationship === 'married-joint' || state.parentRelationship === 'deceased') {
        // Joint filers / deceased: use residency screen; 'no' goes to QR (no Form 8332 path)
        steps.push('qc-residency');
        if (state.qcResidencyAnswer === null) return steps;
        if (state.qcResidencyAnswer !== 'yes') return [...steps, ...getQRSteps(state)];
      } else {
        // Separate-returns path
        steps.push('parent-custody');
        if (state.custodyType === null) return steps;

        if (state.custodyType === 'custodial') {
          // Claimer is custodial — residency implied
        } else if (state.custodyType === 'non-custodial') {
          steps.push('non-custodial-eligibility');
          if (state.icNonCustodialJointSupport === null) return steps;
          if (!state.icNonCustodialJointSupport) return [...steps, ...getQRSteps(state)];
          if (state.icNonCustodialChildResided === null) return steps;
          if (!state.icNonCustodialChildResided) return [...steps, ...getQRSteps(state)];
          if (state.qcCustodyAuth === null) return steps;
          if (state.qcCustodyAuth === 'no') return [...steps, ...getQRSteps(state)];
        } else {
          // shared — AGI tiebreaker
          steps.push('parent-agi-comparison');
          if (state.parentAGIComparison === null) return steps;

          if (state.parentAGIComparison === 'other-higher') {
            // Auth question is inline on the parent-agi-comparison screen
            if (state.qcCustodyAuth === null) return steps;
            if (state.qcCustodyAuth === 'no') return [...steps, ...getQRSteps(state)];
          }
          // 'claimer-higher' — tiebreaker win, residency implied
        }
      }
    } else {
      steps.push('qc-residency');
      if (state.qcResidencyAnswer === null) return steps;
      if (state.qcResidencyAnswer !== 'yes') return [...steps, ...getQRSteps(state)];
    }

    // QC support always passes in IC (Phase 1 established user provides ≤50%)
    return [...steps, 'results'];
  }

  // userAgeBranch === 'none' → QC age test fails → QR
  return [...steps, ...getQRSteps(state)];
}

// ---- Actions ----

type Action =
  | { type: 'SET_CITIZENSHIP_QUALIFIES'; value: boolean }
  | { type: 'SET_P1_IS_MARRIED'; value: boolean }
  | { type: 'SET_P1_PROVIDED_OWN_SUPPORT'; value: 'more-than-half' | 'half-or-less' | 'unsure' }
  | { type: 'SET_P1_SUPPORT_PERCENTAGES'; selfPct: number; claimerPct: number }
  | { type: 'SET_P1_FILED_MFJ'; value: boolean }
  | { type: 'SET_P1_FILED_ONLY_FOR_REFUND'; value: boolean }
  | { type: 'SET_CLAIMER_RELATIONSHIP'; value: QRRelationship }
  | { type: 'SET_CLAIMER_IS_HOUSEHOLD_EMPLOYEE'; value: boolean }
  | { type: 'SET_USER_AGE_BRANCH'; value: QCAgeBranch }
  | { type: 'SET_CLAIMER_OLDER_THAN_USER'; value: boolean }
  | { type: 'SET_PARENT_RELATIONSHIP'; value: ParentRelationshipStatus }
  | { type: 'SET_CUSTODY_TYPE'; value: CustodyType }
  | { type: 'SET_IC_NON_CUSTODIAL_JOINT_SUPPORT'; value: boolean }
  | { type: 'SET_IC_NON_CUSTODIAL_CHILD_RESIDED'; value: boolean }
  | { type: 'SET_PARENT_AGI_COMPARISON'; value: 'claimer-higher' | 'other-higher' }
  | { type: 'SET_QC_RESIDENCY'; value: 'yes' | 'no' | 'shared' }
  | { type: 'SET_QC_CUSTODY_AUTH'; value: QCCustodyAuth }
  | { type: 'SET_QR_GROSS_INCOME'; value: number }
  | { type: 'SET_QR_LIVED_FULL_YEAR'; value: boolean }
  | { type: 'SET_QR_SUPPORT_TIER'; value: QRSupportTier }
  | { type: 'SET_QR_SUPPORT_PERCENTAGES'; claimerPct: number; userPct: number }
  | { type: 'NEXT' }
  | { type: 'BACK' }
  | { type: 'PARTIAL_RESET' };

function reducer(state: ICState, action: Action): ICState {
  switch (action.type) {
    case 'SET_CITIZENSHIP_QUALIFIES':
      return {
        ...state,
        citizenshipQualifies: action.value,
        p1IsMarried: null,
        p1FiledMFJ: null,
        p1FiledOnlyForRefund: null,
        p1ProvidedOwnSupport: null,
        p1SelfSupportPct: null,
        p1ClaimerSupportPct: null,
        ...clearPhase2,
      };
    case 'SET_P1_IS_MARRIED':
      return {
        ...state,
        p1IsMarried: action.value,
        p1FiledMFJ: null,
        p1FiledOnlyForRefund: null,
        p1ProvidedOwnSupport: null,
        p1SelfSupportPct: null,
        p1ClaimerSupportPct: null,
        ...clearPhase2,
      };
    case 'SET_P1_PROVIDED_OWN_SUPPORT':
      return {
        ...state,
        p1ProvidedOwnSupport: action.value,
        p1SelfSupportPct: null,
        p1ClaimerSupportPct: null,
        ...clearPhase2,
      };
    case 'SET_P1_SUPPORT_PERCENTAGES':
      return {
        ...state,
        p1SelfSupportPct: action.selfPct,
        p1ClaimerSupportPct: action.claimerPct,
        ...clearPhase2,
      };
    case 'SET_P1_FILED_MFJ':
      return {
        ...state,
        p1FiledMFJ: action.value,
        p1FiledOnlyForRefund: null,
        ...clearPhase2,
      };
    case 'SET_P1_FILED_ONLY_FOR_REFUND':
      return {
        ...state,
        p1FiledOnlyForRefund: action.value,
        ...clearPhase2,
      };
    case 'SET_CLAIMER_RELATIONSHIP':
      return {
        ...state,
        claimerRelationship: action.value,
        claimerIsHouseholdEmployee: null,
        userAgeBranch: null,
        claimerOlderThanUser: null,
        ...clearQCPath,
        ...clearQRPath,
      };
    case 'SET_CLAIMER_IS_HOUSEHOLD_EMPLOYEE':
      return {
        ...state,
        claimerIsHouseholdEmployee: action.value,
        userAgeBranch: null,
        claimerOlderThanUser: null,
        ...clearQCPath,
        ...clearQRPath,
      };
    case 'SET_USER_AGE_BRANCH':
      return {
        ...state,
        userAgeBranch: action.value,
        claimerOlderThanUser: null,
        ...clearQCPath,
        ...clearQRPath,
      };
    case 'SET_CLAIMER_OLDER_THAN_USER':
      return {
        ...state,
        claimerOlderThanUser: action.value,
        ...clearQCPath,
        ...clearQRPath,
      };
    case 'SET_PARENT_RELATIONSHIP':
      return {
        ...state,
        parentRelationship: action.value,
        ...clearParentPath,
        ...clearQRPath,
      };
    case 'SET_CUSTODY_TYPE':
      return {
        ...state,
        custodyType: action.value,
        ...clearCustodyPath,
        ...clearQRPath,
      };
    case 'SET_IC_NON_CUSTODIAL_JOINT_SUPPORT':
      return {
        ...state,
        icNonCustodialJointSupport: action.value,
        icNonCustodialChildResided: null,
        qcCustodyAuth: null,
        ...clearQRPath,
      };
    case 'SET_IC_NON_CUSTODIAL_CHILD_RESIDED':
      return {
        ...state,
        icNonCustodialChildResided: action.value,
        qcCustodyAuth: null,
        ...clearQRPath,
      };
    case 'SET_PARENT_AGI_COMPARISON':
      return {
        ...state,
        parentAGIComparison: action.value,
        qcResidencyAnswer: null,
        qcCustodyAuth: null,
        ...clearQRPath,
      };
    case 'SET_QC_RESIDENCY':
      return {
        ...state,
        qcResidencyAnswer: action.value,
        qcCustodyAuth: null,
        ...clearQRPath,
      };
    case 'SET_QC_CUSTODY_AUTH':
      return {
        ...state,
        qcCustodyAuth: action.value,
        ...clearQRPath,
      };
    case 'SET_QR_GROSS_INCOME':
      return {
        ...state,
        qrGrossIncome: action.value,
        qrLivedFullYear: null,
        qrSupportTier: null,
        qrSupportClaimerPct: null,
        qrSupportUserPct: null,
      };
    case 'SET_QR_LIVED_FULL_YEAR':
      return { ...state, qrLivedFullYear: action.value };
    case 'SET_QR_SUPPORT_TIER':
      return {
        ...state,
        qrSupportTier: action.value,
        qrSupportClaimerPct: null,
        qrSupportUserPct: null,
      };
    case 'SET_QR_SUPPORT_PERCENTAGES':
      return {
        ...state,
        qrSupportClaimerPct: action.claimerPct,
        qrSupportUserPct: action.userPct,
      };
    case 'NEXT': {
      const steps = getVisibleSteps(state);
      return { ...state, stepIndex: Math.min(state.stepIndex + 1, steps.length - 1) };
    }
    case 'BACK':
      return { ...state, stepIndex: Math.max(0, state.stepIndex - 1) };
    case 'PARTIAL_RESET': {
      // Keeps filer-stable answers (pre-check + self-support).
      // Resets claimerRelationship onward so the user can re-evaluate a different
      // potential claimer without re-answering their own eligibility questions.
      const partialState: ICState = { ...state, ...clearPhase2 };
      const steps = getVisibleSteps(partialState);
      return { ...partialState, stepIndex: steps.length - 1 };
    }
  }
}

// ---- Context ----

interface ICContextValue {
  state: ICState;
  currentStep: ICStepId;
  dispatch: React.Dispatch<Action>;
  next: () => void;
  back: () => void;
  partialRestart: () => void;
}

const ICContext = createContext<ICContextValue | null>(null);

export function IndependenceCheckProvider({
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
    <ICContext.Provider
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
    </ICContext.Provider>
  );
}

export function useIndependenceCheck(): ICContextValue {
  const ctx = useContext(ICContext);
  if (!ctx) throw new Error('useIndependenceCheck used outside provider');
  return ctx;
}
