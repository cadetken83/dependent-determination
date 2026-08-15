import { createContext, useContext, useReducer, type ReactNode } from 'react';
import {
  evaluateQP,
  homeCostPassed,
  toQPRelationshipType,
} from '../engine/filingStatus';
import type {
  HomeCostTier,
  MaritalStatus,
} from '../engine/filingStatus';
import type { QCAgeBranch, QRRelationship } from '../engine/determiner';

// ---- Step IDs ----

export type FSStepId =
  | 'marital-status'
  | 'widowed-year'
  | 'spouse-residency'
  | 'marriage-living-situation'
  | 'qss-mfj-year'
  | 'qss-child'
  | 'qss-child-age'
  | 'qss-child-support'
  | 'home-costs'
  | 'qp-check'
  | 'qp-dd-declaration'
  | 'qp-relationship'
  | 'qp-residency'
  | 'qp-age'
  | 'qp-support'
  | 'qp-married'
  | 'qp-joint-return'
  | 'qp-gross-income'
  | 'qp-provider'
  | 'qp-parent-check'
  | 'qp-parent-home-costs'
  | 'results';

// What the user selects on screen 1 (superset of engine MaritalStatus)
export type UIMaritalStatus =
  | 'married'
  | 'widowed'
  | 'divorced'
  | 'legally-separated'
  | 'never-married';

export type LivingSituation =
  | 'together-all-year'
  | 'lived-apart-less-than-half'
  | 'lived-apart-more-than-half-some-jul-dec'
  | 'lived-apart-all-jul-dec';

// ---- State ----

export interface FSState {
  taxYear: number;
  stepIndex: number;

  uiMaritalStatus: UIMaritalStatus | null;  // screen-1 selection
  maritalStatus: MaritalStatus | null;       // resolved engine value

  // Married-spouse-alive path
  spouseIsNRA: boolean | null;
  livingSituation: LivingSituation | null;

  // Spouse-died path
  inQSSWindow: boolean | null;
  filedMFJYearOfDeath: boolean | null;
  qssChildLivedAllYear: boolean | null;
  qssChildAgeBranch: QCAgeBranch | null;
  qssChildProvidedOwnSupport: boolean | null;

  // HOH live-in qualifying person
  hasQPCandidate: boolean | null;            // someone lived with taxpayer >half the year
  qpDeclaredResult: 'qc' | 'qr' | 'none' | null;  // carried-over DD tool result
  qpRelationship: QRRelationship | null;

  // QC-eligible path
  qpLivedMoreThanHalfYear: boolean | null;
  qpAgeBranch: QCAgeBranch | null;
  qpProvidedOwnSupport: boolean | null;
  qpIsMarried: boolean | null;
  qpFiledJointReturn: boolean | null;

  // QR paths
  qpGrossIncomeOverLimit: boolean | null;
  qpYouProvidedOverHalfSupport: boolean | null;

  // Shared: home cost test (live-in QP paths and QSS)
  homeCostTier: HomeCostTier | null;

  // Parent exception path (parent lives separately)
  hasParentException: boolean | null;
  qpParentHomeCostPassed: boolean | null;
}

function initialState(taxYear: number): FSState {
  return {
    taxYear,
    stepIndex: 0,
    uiMaritalStatus: null,
    maritalStatus: null,
    spouseIsNRA: null,
    livingSituation: null,
    inQSSWindow: null,
    filedMFJYearOfDeath: null,
    qssChildLivedAllYear: null,
    qssChildAgeBranch: null,
    qssChildProvidedOwnSupport: null,
    hasQPCandidate: null,
    qpDeclaredResult: null,
    qpRelationship: null,
    qpLivedMoreThanHalfYear: null,
    qpAgeBranch: null,
    qpProvidedOwnSupport: null,
    qpIsMarried: null,
    qpFiledJointReturn: null,
    qpGrossIncomeOverLimit: null,
    qpYouProvidedOverHalfSupport: null,
    homeCostTier: null,
    hasParentException: null,
    qpParentHomeCostPassed: null,
  };
}

// ---- Step visibility helpers ----

const clearQP: Partial<FSState> = {
  hasQPCandidate: null,
  qpDeclaredResult: null,
  qpRelationship: null,
  qpLivedMoreThanHalfYear: null,
  qpAgeBranch: null,
  qpProvidedOwnSupport: null,
  qpIsMarried: null,
  qpFiledJointReturn: null,
  qpGrossIncomeOverLimit: null,
  qpYouProvidedOverHalfSupport: null,
  homeCostTier: null,
  hasParentException: null,
  qpParentHomeCostPassed: null,
};

function qpPassedFromState(state: FSState): boolean {
  return evaluateQP({
    taxYear: state.taxYear,
    maritalStatus: state.maritalStatus ?? 'never-married',
    hasQPCandidate: state.hasQPCandidate ?? false,
    qpRelationshipType: state.qpRelationship !== null ? toQPRelationshipType(state.qpRelationship) : undefined,
    qpLivedMoreThanHalfYear: state.qpLivedMoreThanHalfYear ?? undefined,
    qpAgeBranch: state.qpAgeBranch ?? undefined,
    qpProvidedOwnSupport: state.qpProvidedOwnSupport ?? undefined,
    qpIsMarried: state.qpIsMarried ?? undefined,
    qpFiledJointReturn: state.qpFiledJointReturn ?? undefined,
    qpGrossIncomeOverLimit: state.qpGrossIncomeOverLimit ?? undefined,
    qpYouProvidedOverHalfSupport: state.qpYouProvidedOverHalfSupport ?? undefined,
  }).qualifies;
}

function getHOHSteps(state: FSState, skipHomeCosts = false): FSStepId[] {
  const steps: FSStepId[] = [];

  if (!skipHomeCosts) {
    steps.push('home-costs');
    if (state.homeCostTier === null) return steps;
  }

  if (!state.homeCostTier || !homeCostPassed(state.homeCostTier)) {
    return [...steps, 'results'];
  }

  // Home costs passed — ask whether someone lived with taxpayer >half the year
  steps.push('qp-check');
  if (state.hasQPCandidate === null) return steps;

  if (state.hasQPCandidate === true) {
    // Ask whether user already confirmed this person's status via the DD tool
    steps.push('qp-dd-declaration');
    if (state.qpDeclaredResult === null) return steps;

    if (state.qpDeclaredResult === 'qc') {
      // All QP facts pre-populated from the declaration; go straight to results
      return [...steps, 'results'];
    }

    if (state.qpDeclaredResult === 'qr') {
      // Gross income and support confirmed by QR; still need relationship type
      steps.push('qp-relationship');
      if (state.qpRelationship === null) return steps;
      const qrBucket = toQPRelationshipType(state.qpRelationship);
      if (qrBucket === 'other-named-relative') {
        // HOH requires live-in; QR dependency doesn't — must still confirm
        steps.push('qp-residency');
        if (state.qpLivedMoreThanHalfYear === null) return steps;
      }
      return [...steps, 'results'];
    }

    // qpDeclaredResult === 'none' → full question path
    steps.push('qp-relationship');
    if (state.qpRelationship === null) return steps;
    const qpBucket = toQPRelationshipType(state.qpRelationship);

    if (qpBucket === 'qc-eligible') {
      steps.push('qp-residency');
      if (state.qpLivedMoreThanHalfYear === null) return steps;

      if (state.qpLivedMoreThanHalfYear === true) {
        steps.push('qp-age');
        if (state.qpAgeBranch === null) return steps;

        if (state.qpAgeBranch !== 'none') {
          // QC path: ask self-support, then married status
          steps.push('qp-support');
          if (state.qpProvidedOwnSupport === null) return steps;

          if (state.qpProvidedOwnSupport === false) {
            steps.push('qp-married');
            if (state.qpIsMarried === null) return steps;
            if (state.qpIsMarried === true) {
              steps.push('qp-joint-return');
              if (state.qpFiledJointReturn === null) return steps;
            }
          }
        } else {
          // QC age failed → QR fallback: gross income + taxpayer support
          steps.push('qp-gross-income');
          if (state.qpGrossIncomeOverLimit === null) return steps;

          if (state.qpGrossIncomeOverLimit === false) {
            steps.push('qp-provider');
            if (state.qpYouProvidedOverHalfSupport === null) return steps;
          }
        }
      }
    }

    if (qpBucket === 'parent') {
      steps.push('qp-gross-income');
      if (state.qpGrossIncomeOverLimit === null) return steps;

      if (state.qpGrossIncomeOverLimit === false) {
        steps.push('qp-provider');
        if (state.qpYouProvidedOverHalfSupport === null) return steps;
      }
    }

    if (qpBucket === 'other-named-relative') {
      steps.push('qp-residency');
      if (state.qpLivedMoreThanHalfYear === null) return steps;

      if (state.qpLivedMoreThanHalfYear === true) {
        steps.push('qp-gross-income');
        if (state.qpGrossIncomeOverLimit === null) return steps;

        if (state.qpGrossIncomeOverLimit === false) {
          steps.push('qp-provider');
          if (state.qpYouProvidedOverHalfSupport === null) return steps;
        }
      }
    }

    // qpBucket === 'none' falls through here — not related in a way that
    // qualifies for HOH; go straight to results (engine reports failure).
    return [...steps, 'results'];
  }

  // No live-in QP — try parent exception (parent lives in their own/separate home)
  steps.push('qp-parent-check');
  if (state.hasParentException === null) return steps;

  if (state.hasParentException === false) {
    return [...steps, 'results'];
  }

  // Offer declaration shortcut: QR already confirmed by DD tool → skip GI + support
  steps.push('qp-dd-declaration');
  if (state.qpDeclaredResult === null) return steps;

  // Home upkeep test is HOH-specific — always ask regardless of declaration
  steps.push('qp-parent-home-costs');
  if (state.qpParentHomeCostPassed === null) return steps;

  if (!state.qpParentHomeCostPassed) {
    return [...steps, 'results'];
  }

  if (state.qpDeclaredResult === 'qr') {
    // GI and support confirmed by QR declaration — go straight to results
    return [...steps, 'results'];
  }

  // Dependency tests (GI and support)
  steps.push('qp-gross-income');
  if (state.qpGrossIncomeOverLimit === null) return steps;

  if (state.qpGrossIncomeOverLimit === false) {
    steps.push('qp-provider');
    if (state.qpYouProvidedOverHalfSupport === null) return steps;
  }

  return [...steps, 'results'];
}

export function getVisibleSteps(state: FSState): FSStepId[] {
  const steps: FSStepId[] = ['marital-status'];
  if (state.uiMaritalStatus === null) return steps;

  // Married, spouse alive
  if (state.uiMaritalStatus === 'married') {
    steps.push('spouse-residency');
    if (state.spouseIsNRA === null) return steps;

    steps.push('marriage-living-situation');
    if (state.livingSituation === null) return steps;

    if (state.livingSituation === 'together-all-year' ||
        state.livingSituation === 'lived-apart-less-than-half' ||
        state.livingSituation === 'lived-apart-more-than-half-some-jul-dec') {
      return [...steps, 'results'];
    }

    // lived-apart-all-jul-dec → "considered unmarried" → HOH or MFS
    return [...steps, ...getHOHSteps(state, steps.includes('home-costs'))];
  }

  // Widowed — single screen collects both timing and QSS-window determination
  if (state.uiMaritalStatus === 'widowed') {
    steps.push('widowed-year');
    if (state.maritalStatus === null) return steps;

    // Spouse died this year → MFJ
    if (state.maritalStatus === 'spouse-died-this-year') {
      return [...steps, 'results'];
    }

    // Spouse died prior year — need to know if within QSS window
    if (state.inQSSWindow === null) return steps;

    if (state.inQSSWindow === true) {
      steps.push('qss-mfj-year');
      if (state.filedMFJYearOfDeath === null) return steps;

      if (state.filedMFJYearOfDeath === true) {
        steps.push('qss-child');
        if (state.qssChildLivedAllYear === null) return steps;

        if (state.qssChildLivedAllYear === true) {
          steps.push('qss-child-age');
          if (state.qssChildAgeBranch === null) return steps;

          if (state.qssChildAgeBranch !== 'none') {
            steps.push('qss-child-support');
            if (state.qssChildProvidedOwnSupport === null) return steps;

            if (state.qssChildProvidedOwnSupport === false) {
              steps.push('home-costs');
              if (state.homeCostTier === null) return steps;

              if (homeCostPassed(state.homeCostTier)) {
                return [...steps, 'results']; // QSS
              }
            }
          }
        }
      }
    }

    // Outside QSS window or requirements not met → HOH or Single
    return [...steps, ...getHOHSteps(state, steps.includes('home-costs'))];
  }

  // divorced | legally-separated | never-married → HOH or Single
  return [...steps, ...getHOHSteps(state, steps.includes('home-costs'))];
}

// ---- Derive engine inputs from state ----

export function derivedMarriedInputs(state: FSState): {
  legallySeparated: boolean | undefined;
  spouseInHomeLast6Months: boolean | undefined;
} {
  if (state.uiMaritalStatus !== 'married' || state.livingSituation === null) {
    return { legallySeparated: undefined, spouseInHomeLast6Months: undefined };
  }
  if (state.livingSituation === 'together-all-year' ||
      state.livingSituation === 'lived-apart-less-than-half' ||
      state.livingSituation === 'lived-apart-more-than-half-some-jul-dec') {
    return { legallySeparated: false, spouseInHomeLast6Months: true };
  }
  // lived-apart-all-jul-dec → "considered unmarried"
  return { legallySeparated: false, spouseInHomeLast6Months: false };
}

// ---- Actions ----

type Action =
  | { type: 'SET_UI_MARITAL_STATUS'; value: UIMaritalStatus }
  | { type: 'SET_WIDOWED_YEAR'; value: 'this-year' | 'in-qss-window' | 'outside-qss-window' }
  | { type: 'SET_SPOUSE_IS_NRA'; value: boolean }
  | { type: 'SET_LIVING_SITUATION'; value: LivingSituation }
  | { type: 'SET_FILED_MFJ_YEAR_OF_DEATH'; value: boolean }
  | { type: 'SET_QSS_CHILD_LIVED_ALL_YEAR'; value: boolean }
  | { type: 'SET_QSS_CHILD_AGE_BRANCH'; value: QCAgeBranch }
  | { type: 'SET_QSS_CHILD_PROVIDED_OWN_SUPPORT'; value: boolean }
  | { type: 'SET_HAS_QP_CANDIDATE'; value: boolean }
  | { type: 'SET_QP_DD_DECLARATION'; value: 'qc' | 'qr' | 'none' }
  | { type: 'SET_QP_RELATIONSHIP'; value: QRRelationship }
  | { type: 'SET_QP_LIVED_MORE_THAN_HALF_YEAR'; value: boolean }
  | { type: 'SET_QP_AGE_BRANCH'; value: QCAgeBranch }
  | { type: 'SET_QP_PROVIDED_OWN_SUPPORT'; value: boolean }
  | { type: 'SET_QP_IS_MARRIED'; value: boolean }
  | { type: 'SET_QP_FILED_JOINT_RETURN'; value: boolean }
  | { type: 'SET_QP_GROSS_INCOME_OVER_LIMIT'; value: boolean }
  | { type: 'SET_QP_YOU_PROVIDED_OVER_HALF_SUPPORT'; value: boolean }
  | { type: 'SET_HAS_PARENT_EXCEPTION'; value: boolean }
  | { type: 'SET_QP_PARENT_HOME_COST_PASSED'; value: boolean }
  | { type: 'SET_HOME_COST_TIER'; value: HomeCostTier }
  | { type: 'NEXT' }
  | { type: 'BACK' };

function resolveMaritalStatus(ui: UIMaritalStatus): MaritalStatus | null {
  switch (ui) {
    case 'married':            return 'married-spouse-alive';
    case 'divorced':           return 'divorced';
    case 'legally-separated':  return 'legally-separated';
    case 'never-married':      return 'never-married';
    case 'widowed':            return null; // resolved by SET_WIDOWED_YEAR
  }
}

function reducer(state: FSState, action: Action): FSState {
  switch (action.type) {
    case 'SET_UI_MARITAL_STATUS':
      return {
        ...state,
        uiMaritalStatus: action.value,
        maritalStatus: resolveMaritalStatus(action.value),
        spouseIsNRA: null,
        livingSituation: null,
        inQSSWindow: null,
        filedMFJYearOfDeath: null,
        qssChildLivedAllYear: null,
        ...clearQP,
      };
    case 'SET_SPOUSE_IS_NRA':
      return { ...state, spouseIsNRA: action.value, livingSituation: null, ...clearQP };
    case 'SET_WIDOWED_YEAR':
      return {
        ...state,
        maritalStatus: action.value === 'this-year' ? 'spouse-died-this-year' : 'spouse-died-prior-year',
        inQSSWindow: action.value === 'in-qss-window' ? true : action.value === 'outside-qss-window' ? false : null,
        filedMFJYearOfDeath: null,
        qssChildLivedAllYear: null,
        ...clearQP,
      };
    case 'SET_LIVING_SITUATION':
      return {
        ...state,
        livingSituation: action.value,
        ...clearQP,
      };
    case 'SET_FILED_MFJ_YEAR_OF_DEATH':
      return { ...state, filedMFJYearOfDeath: action.value, qssChildLivedAllYear: null, ...clearQP };
    case 'SET_QSS_CHILD_LIVED_ALL_YEAR':
      return { ...state, qssChildLivedAllYear: action.value, qssChildAgeBranch: null, qssChildProvidedOwnSupport: null, homeCostTier: null };
    case 'SET_QSS_CHILD_AGE_BRANCH':
      return { ...state, qssChildAgeBranch: action.value, qssChildProvidedOwnSupport: null, homeCostTier: null };
    case 'SET_QSS_CHILD_PROVIDED_OWN_SUPPORT':
      return { ...state, qssChildProvidedOwnSupport: action.value };
    case 'SET_HAS_QP_CANDIDATE':
      return {
        ...state,
        hasQPCandidate: action.value,
        qpDeclaredResult: null,
        qpRelationship: null,
        qpLivedMoreThanHalfYear: null,
        qpAgeBranch: null,
        qpProvidedOwnSupport: null,
        qpGrossIncomeOverLimit: null,
        qpYouProvidedOverHalfSupport: null,
        hasParentException: null,
        qpParentHomeCostPassed: null,
      };
    case 'SET_QP_DD_DECLARATION': {
      if (action.value === 'qc') {
        return {
          ...state,
          qpDeclaredResult: 'qc',
          qpRelationship: 'child',
          qpLivedMoreThanHalfYear: true,
          qpAgeBranch: 'under-19',
          qpProvidedOwnSupport: false,
          qpIsMarried: false,
          qpFiledJointReturn: null,
          qpGrossIncomeOverLimit: null,
          qpYouProvidedOverHalfSupport: null,
        };
      }
      if (action.value === 'qr') {
        return {
          ...state,
          qpDeclaredResult: 'qr',
          qpRelationship: null,
          qpLivedMoreThanHalfYear: null,
          qpAgeBranch: null,
          qpProvidedOwnSupport: null,
          qpIsMarried: null,
          qpFiledJointReturn: null,
          qpGrossIncomeOverLimit: false,
          qpYouProvidedOverHalfSupport: true,
        };
      }
      return {
        ...state,
        qpDeclaredResult: 'none',
        qpRelationship: null,
        qpLivedMoreThanHalfYear: null,
        qpAgeBranch: null,
        qpProvidedOwnSupport: null,
        qpIsMarried: null,
        qpFiledJointReturn: null,
        qpGrossIncomeOverLimit: null,
        qpYouProvidedOverHalfSupport: null,
      };
    }
    case 'SET_QP_RELATIONSHIP': {
      const keepQRFacts = state.qpDeclaredResult === 'qr';
      return {
        ...state,
        qpRelationship: action.value,
        qpLivedMoreThanHalfYear: null,
        qpAgeBranch: null,
        qpProvidedOwnSupport: null,
        qpGrossIncomeOverLimit: keepQRFacts ? state.qpGrossIncomeOverLimit : null,
        qpYouProvidedOverHalfSupport: keepQRFacts ? state.qpYouProvidedOverHalfSupport : null,
      };
    }
    case 'SET_QP_LIVED_MORE_THAN_HALF_YEAR': {
      const keepQRFacts = state.qpDeclaredResult === 'qr';
      return {
        ...state,
        qpLivedMoreThanHalfYear: action.value,
        qpAgeBranch: null,
        qpProvidedOwnSupport: null,
        qpGrossIncomeOverLimit: keepQRFacts ? state.qpGrossIncomeOverLimit : null,
        qpYouProvidedOverHalfSupport: keepQRFacts ? state.qpYouProvidedOverHalfSupport : null,
      };
    }
    case 'SET_QP_AGE_BRANCH':
      return { ...state, qpAgeBranch: action.value, qpProvidedOwnSupport: null, qpIsMarried: null, qpFiledJointReturn: null, qpGrossIncomeOverLimit: null, qpYouProvidedOverHalfSupport: null };
    case 'SET_QP_PROVIDED_OWN_SUPPORT':
      return { ...state, qpProvidedOwnSupport: action.value, qpIsMarried: null, qpFiledJointReturn: null };
    case 'SET_QP_IS_MARRIED':
      return { ...state, qpIsMarried: action.value, qpFiledJointReturn: null };
    case 'SET_QP_FILED_JOINT_RETURN':
      return { ...state, qpFiledJointReturn: action.value };
    case 'SET_QP_GROSS_INCOME_OVER_LIMIT':
      return { ...state, qpGrossIncomeOverLimit: action.value, qpYouProvidedOverHalfSupport: null };
    case 'SET_QP_YOU_PROVIDED_OVER_HALF_SUPPORT':
      return { ...state, qpYouProvidedOverHalfSupport: action.value };
    case 'SET_HAS_PARENT_EXCEPTION':
      return {
        ...state,
        hasParentException: action.value,
        qpParentHomeCostPassed: null,
        qpGrossIncomeOverLimit: null,
        qpYouProvidedOverHalfSupport: null,
      };
    case 'SET_QP_PARENT_HOME_COST_PASSED': {
      const keepQRFacts = state.qpDeclaredResult === 'qr';
      return {
        ...state,
        qpParentHomeCostPassed: action.value,
        qpGrossIncomeOverLimit: keepQRFacts ? state.qpGrossIncomeOverLimit : null,
        qpYouProvidedOverHalfSupport: keepQRFacts ? state.qpYouProvidedOverHalfSupport : null,
      };
    }
    case 'SET_HOME_COST_TIER':
      return { ...state, homeCostTier: action.value };
    case 'NEXT': {
      const steps = getVisibleSteps(state);
      const nextIndex = Math.min(state.stepIndex + 1, steps.length - 1);
      return { ...state, stepIndex: nextIndex };
    }
    case 'BACK': {
      const nextIndex = Math.max(state.stepIndex - 1, 0);
      return { ...state, stepIndex: nextIndex };
    }
  }
}

// ---- Context ----

interface FSContextValue {
  state: FSState;
  currentStep: FSStepId;
  dispatch: React.Dispatch<Action>;
  next: () => void;
  back: () => void;
}

const FilingStatusContext = createContext<FSContextValue | null>(null);

export function FilingStatusProvider({ taxYear, children }: { taxYear: number; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState(taxYear));
  const steps = getVisibleSteps(state);
  const currentStep = steps[state.stepIndex] ?? 'marital-status';

  return (
    <FilingStatusContext.Provider value={{
      state,
      currentStep,
      dispatch,
      next: () => dispatch({ type: 'NEXT' }),
      back: () => dispatch({ type: 'BACK' }),
    }}>
      {children}
    </FilingStatusContext.Provider>
  );
}

export function useFilingStatus(): FSContextValue {
  const ctx = useContext(FilingStatusContext);
  if (!ctx) throw new Error('useFilingStatus must be used inside FilingStatusProvider');
  return ctx;
}

// Re-export for engine use
export { qpPassedFromState };
