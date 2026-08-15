import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { FilingStatus } from '../engine/filingStatus';
import { determineFilingRequirement } from '../engine/filingRequirement';
import type { FilingRequirementInputs, FilingRequirementResult } from '../engine/filingRequirement';

// ---- Step IDs ----

export type FRStepId =
  | 'filing-status'
  | 'dependent-status'
  | 'age-blindness'
  | 'spouse-age-blindness'
  | 'ss-benefits'
  | 'ss-income-detail'
  | 'gross-income'
  | 'earned-income'
  | 'unearned-income'
  | 'spouse-itemizes'
  | 'self-employment-status'
  | 'se-income'
  | 'marketplace-coverage'
  | 'aptc'
  | 'msa-hsa-distribution'
  | 'withholding'
  | 'estimated-tax'
  | 'result';

// ---- State ----

export interface FRState {
  taxYear: number;
  stepIndex: number;

  filingStatus: FilingStatus | null;
  isDependent: boolean | null;

  subjectAge65OrOlder: boolean | null;
  subjectIsBlind: boolean | null;
  spouseAge65OrOlder: boolean | null;  // MFJ only
  spouseIsBlind: boolean | null;        // MFJ only

  spouseItemizes: boolean | null;       // MFS only

  hasSsBenefits: boolean | null;
  ssBenefits: number | null;
  otherIncome: number | null;
  taxExemptInterest: number | null;

  grossIncome: number | null;           // non-SS, non-dependent path

  earnedIncome: number | null;          // dependent path
  unearnedIncome: number | null;        // dependent path

  wasSelfEmployed: boolean | null;
  hasSeIncome: boolean | null;
  hadMarketplaceCoverage: boolean | null;
  receivedAptc: boolean | null;
  hadMsaHsaDistribution: boolean | null;

  hadWithholding: boolean | null;
  madeEstimatedPayments: boolean | null;
}

function initialState(taxYear: number): FRState {
  return {
    taxYear,
    stepIndex: 0,
    filingStatus: null,
    isDependent: null,
    subjectAge65OrOlder: null,
    subjectIsBlind: null,
    spouseAge65OrOlder: null,
    spouseIsBlind: null,
    spouseItemizes: null,
    hasSsBenefits: null,
    ssBenefits: null,
    otherIncome: null,
    taxExemptInterest: null,
    grossIncome: null,
    earnedIncome: null,
    unearnedIncome: null,
    wasSelfEmployed: null,
    hasSeIncome: null,
    hadMarketplaceCoverage: null,
    receivedAptc: null,
    hadMsaHsaDistribution: null,
    hadWithholding: null,
    madeEstimatedPayments: null,
  };
}

// ---- Step visibility ----

export function getVisibleSteps(state: FRState): FRStepId[] {
  const steps: FRStepId[] = ['filing-status'];
  if (state.filingStatus === null) return steps;

  steps.push('dependent-status');
  if (state.isDependent === null) return steps;

  steps.push('age-blindness');
  if (state.subjectAge65OrOlder === null || state.subjectIsBlind === null) return steps;

  if (state.filingStatus === 'mfj') {
    steps.push('spouse-age-blindness');
    if (state.spouseAge65OrOlder === null || state.spouseIsBlind === null) return steps;
  }

  steps.push('ss-benefits');
  if (state.hasSsBenefits === null) return steps;

  if (state.hasSsBenefits === true) {
    steps.push('ss-income-detail');
    if (state.ssBenefits === null || state.otherIncome === null || state.taxExemptInterest === null) return steps;
  }

  if (state.isDependent === false && state.hasSsBenefits !== true) {
    steps.push('gross-income');
    if (state.grossIncome === null) return steps;
  }

  if (state.isDependent === true) {
    steps.push('earned-income');
    if (state.earnedIncome === null) return steps;
    steps.push('unearned-income');
    if (state.unearnedIncome === null) return steps;
  }

  // Only relevant when gross income alone (< $5 for MFS) doesn't already require filing —
  // asked after income so it can be skipped once that's already known.
  if (state.filingStatus === 'mfs' && !mfsGrossIncomeAloneRequiresFiling(state)) {
    steps.push('spouse-itemizes');
    if (state.spouseItemizes === null) return steps;
  }

  if (!incomeAloneRequiresFiling(state)) {
    steps.push('self-employment-status');
    if (state.wasSelfEmployed === null) return steps;

    if (state.wasSelfEmployed === true) {
      steps.push('se-income');
      if (state.hasSeIncome === null) return steps;
    }

    steps.push('marketplace-coverage');
    if (state.hadMarketplaceCoverage === null) return steps;

    if (state.hadMarketplaceCoverage === true) {
      steps.push('aptc');
      if (state.receivedAptc === null) return steps;
    }

    steps.push('msa-hsa-distribution');
    if (state.hadMsaHsaDistribution === null) return steps;
  }

  // Advisory steps only appear when the primary determination is "not required"
  const prelimResult = tryPrelimResult(state);
  if (prelimResult && !prelimResult.mustFile) {
    steps.push('withholding');
    if (state.hadWithholding === null) return steps;
    steps.push('estimated-tax');
    if (state.madeEstimatedPayments === null) return steps;
  }

  steps.push('result');
  return steps;
}

function tryPrelimResult(state: FRState): FilingRequirementResult | null {
  if (
    state.filingStatus === null ||
    state.isDependent === null ||
    state.subjectAge65OrOlder === null ||
    state.subjectIsBlind === null
  ) {
    return null;
  }

  const inputs = buildEngineInputs(state);
  if (!inputs) return null;

  try {
    return determineFilingRequirement(inputs);
  } catch {
    return null;
  }
}

function incomeAloneRequiresFiling(state: FRState): boolean {
  const inputs = buildEngineInputs({ ...state, hasSeIncome: false, receivedAptc: false, hadMsaHsaDistribution: false });
  if (!inputs) return false;
  try {
    return determineFilingRequirement(inputs).mustFile;
  } catch {
    return false;
  }
}

// MFS: gross income ≥ $5 alone requires filing regardless of whether the spouse itemizes,
// so that question only needs to be asked when gross income is under $5.
function mfsGrossIncomeAloneRequiresFiling(state: FRState): boolean {
  if (state.filingStatus !== 'mfs') return false;
  const inputs = buildEngineInputs({ ...state, spouseItemizes: false, hasSeIncome: false, receivedAptc: false });
  if (!inputs) return false;
  try {
    const result = determineFilingRequirement(inputs);
    return result.mustFile && result.triggeringRule === 'mfs-income';
  } catch {
    return false;
  }
}

export function buildEngineInputs(state: FRState): FilingRequirementInputs | null {
  if (
    state.filingStatus === null ||
    state.isDependent === null ||
    state.subjectAge65OrOlder === null ||
    state.subjectIsBlind === null
  ) {
    return null;
  }

  const base: FilingRequirementInputs = {
    taxYear: state.taxYear,
    filingStatus: state.filingStatus,
    isDependent: state.isDependent,
    subjectAge65OrOlder: state.subjectAge65OrOlder,
    subjectIsBlind: state.subjectIsBlind,
    spouseAge65OrOlder: state.spouseAge65OrOlder ?? undefined,
    spouseIsBlind: state.spouseIsBlind ?? undefined,
    spouseItemizes: state.spouseItemizes ?? undefined,
    hasSeIncome: state.hasSeIncome ?? false,
    receivedAptc: state.receivedAptc ?? false,
    msaHsaDistribution: state.hadMsaHsaDistribution ?? false,
    hadWithholding: state.hadWithholding ?? undefined,
    madeEstimatedPayments: state.madeEstimatedPayments ?? undefined,
  };

  if (state.hasSsBenefits === true) {
    return {
      ...base,
      ssBenefits: state.ssBenefits ?? 0,
      otherIncome: state.otherIncome ?? 0,
      taxExemptInterest: state.taxExemptInterest ?? 0,
      earnedIncome: state.isDependent ? (state.earnedIncome ?? 0) : undefined,
      unearnedIncome: state.isDependent ? (state.unearnedIncome ?? 0) : undefined,
    };
  }

  if (state.isDependent) {
    return {
      ...base,
      earnedIncome: state.earnedIncome ?? 0,
      unearnedIncome: state.unearnedIncome ?? 0,
    };
  }

  return { ...base, grossIncome: state.grossIncome ?? 0 };
}

// ---- Actions ----

type Action =
  | { type: 'SET_FILING_STATUS'; value: FilingStatus }
  | { type: 'SET_IS_DEPENDENT'; value: boolean }
  | { type: 'SET_SUBJECT_AGE_65'; value: boolean }
  | { type: 'SET_SUBJECT_BLIND'; value: boolean }
  | { type: 'SET_SPOUSE_AGE_65'; value: boolean }
  | { type: 'SET_SPOUSE_BLIND'; value: boolean }
  | { type: 'SET_SPOUSE_ITEMIZES'; value: boolean }
  | { type: 'SET_HAS_SS_BENEFITS'; value: boolean }
  | { type: 'SET_SS_BENEFITS'; value: number }
  | { type: 'SET_OTHER_INCOME'; value: number }
  | { type: 'SET_TAX_EXEMPT_INTEREST'; value: number }
  | { type: 'SET_GROSS_INCOME'; value: number }
  | { type: 'SET_EARNED_INCOME'; value: number }
  | { type: 'SET_UNEARNED_INCOME'; value: number }
  | { type: 'SET_WAS_SELF_EMPLOYED'; value: boolean }
  | { type: 'SET_HAS_SE_INCOME'; value: boolean }
  | { type: 'SET_HAD_MARKETPLACE_COVERAGE'; value: boolean }
  | { type: 'SET_RECEIVED_APTC'; value: boolean }
  | { type: 'SET_HAD_MSA_HSA_DISTRIBUTION'; value: boolean }
  | { type: 'SET_HAD_WITHHOLDING'; value: boolean }
  | { type: 'SET_MADE_ESTIMATED_PAYMENTS'; value: boolean }
  | { type: 'NEXT' }
  | { type: 'BACK' };

const clearIncomeFields: Partial<FRState> = {
  hasSsBenefits: null,
  ssBenefits: null,
  otherIncome: null,
  taxExemptInterest: null,
  grossIncome: null,
  earnedIncome: null,
  unearnedIncome: null,
  wasSelfEmployed: null,
  hasSeIncome: null,
  hadMarketplaceCoverage: null,
  receivedAptc: null,
  hadMsaHsaDistribution: null,
  hadWithholding: null,
  madeEstimatedPayments: null,
};

const clearSpouseFields: Partial<FRState> = {
  spouseAge65OrOlder: null,
  spouseIsBlind: null,
  spouseItemizes: null,
};

function reducer(state: FRState, action: Action): FRState {
  switch (action.type) {
    case 'SET_FILING_STATUS':
      return {
        ...state,
        filingStatus: action.value,
        isDependent: null,
        subjectAge65OrOlder: null,
        subjectIsBlind: null,
        ...clearSpouseFields,
        ...clearIncomeFields,
      };
    case 'SET_IS_DEPENDENT':
      return {
        ...state,
        isDependent: action.value,
        subjectAge65OrOlder: null,
        subjectIsBlind: null,
        ...clearSpouseFields,
        ...clearIncomeFields,
      };
    case 'SET_SUBJECT_AGE_65':
      return { ...state, subjectAge65OrOlder: action.value };
    case 'SET_SUBJECT_BLIND':
      return { ...state, subjectIsBlind: action.value };
    case 'SET_SPOUSE_AGE_65':
      return { ...state, spouseAge65OrOlder: action.value };
    case 'SET_SPOUSE_BLIND':
      return { ...state, spouseIsBlind: action.value };
    case 'SET_SPOUSE_ITEMIZES':
      return {
        ...state,
        spouseItemizes: action.value,
        wasSelfEmployed: null,
        hasSeIncome: null,
        hadMarketplaceCoverage: null,
        receivedAptc: null,
        hadMsaHsaDistribution: null,
        hadWithholding: null,
        madeEstimatedPayments: null,
      };
    case 'SET_HAS_SS_BENEFITS':
      return {
        ...state,
        hasSsBenefits: action.value,
        ssBenefits: null,
        otherIncome: null,
        taxExemptInterest: null,
        grossIncome: null,
        spouseItemizes: null,
        wasSelfEmployed: null,
        hasSeIncome: null,
        hadMarketplaceCoverage: null,
        receivedAptc: null,
        hadMsaHsaDistribution: null,
        hadWithholding: null,
        madeEstimatedPayments: null,
      };
    case 'SET_SS_BENEFITS':
      return { ...state, ssBenefits: action.value };
    case 'SET_OTHER_INCOME':
      return { ...state, otherIncome: action.value };
    case 'SET_TAX_EXEMPT_INTEREST':
      return { ...state, taxExemptInterest: action.value };
    case 'SET_GROSS_INCOME':
      return { ...state, grossIncome: action.value, spouseItemizes: null, wasSelfEmployed: null, hasSeIncome: null, hadMarketplaceCoverage: null, receivedAptc: null, hadMsaHsaDistribution: null, hadWithholding: null, madeEstimatedPayments: null };
    case 'SET_EARNED_INCOME':
      return { ...state, earnedIncome: action.value, spouseItemizes: null, wasSelfEmployed: null, hasSeIncome: null, hadMarketplaceCoverage: null, receivedAptc: null, hadMsaHsaDistribution: null, hadWithholding: null, madeEstimatedPayments: null };
    case 'SET_UNEARNED_INCOME':
      return { ...state, unearnedIncome: action.value, spouseItemizes: null, wasSelfEmployed: null, hasSeIncome: null, hadMarketplaceCoverage: null, receivedAptc: null, hadMsaHsaDistribution: null, hadWithholding: null, madeEstimatedPayments: null };
    case 'SET_WAS_SELF_EMPLOYED':
      return {
        ...state,
        wasSelfEmployed: action.value,
        hasSeIncome: action.value ? null : false,
        hadMarketplaceCoverage: null,
        receivedAptc: null,
        hadMsaHsaDistribution: null,
        hadWithholding: null,
        madeEstimatedPayments: null,
      };
    case 'SET_HAS_SE_INCOME':
      return { ...state, hasSeIncome: action.value, hadMarketplaceCoverage: null, receivedAptc: null, hadMsaHsaDistribution: null, hadWithholding: null, madeEstimatedPayments: null };
    case 'SET_HAD_MARKETPLACE_COVERAGE':
      return {
        ...state,
        hadMarketplaceCoverage: action.value,
        receivedAptc: action.value ? null : false,
        hadMsaHsaDistribution: null,
        hadWithholding: null,
        madeEstimatedPayments: null,
      };
    case 'SET_RECEIVED_APTC':
      return { ...state, receivedAptc: action.value, hadMsaHsaDistribution: null, hadWithholding: null, madeEstimatedPayments: null };
    case 'SET_HAD_MSA_HSA_DISTRIBUTION':
      return { ...state, hadMsaHsaDistribution: action.value, hadWithholding: null, madeEstimatedPayments: null };
    case 'SET_HAD_WITHHOLDING':
      return { ...state, hadWithholding: action.value };
    case 'SET_MADE_ESTIMATED_PAYMENTS':
      return { ...state, madeEstimatedPayments: action.value };
    case 'NEXT': {
      const steps = getVisibleSteps(state);
      return { ...state, stepIndex: Math.min(state.stepIndex + 1, steps.length - 1) };
    }
    case 'BACK': {
      return { ...state, stepIndex: Math.max(state.stepIndex - 1, 0) };
    }
  }
}

// ---- Context ----

interface FRContextValue {
  state: FRState;
  currentStep: FRStepId;
  dispatch: React.Dispatch<Action>;
  next: () => void;
  back: () => void;
}

const FilingRequirementContext = createContext<FRContextValue | null>(null);

export function FilingRequirementProvider({ taxYear, children }: { taxYear: number; children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState(taxYear));
  const steps = getVisibleSteps(state);
  const currentStep = steps[state.stepIndex] ?? 'filing-status';

  return (
    <FilingRequirementContext.Provider value={{
      state,
      currentStep,
      dispatch,
      next: () => dispatch({ type: 'NEXT' }),
      back: () => dispatch({ type: 'BACK' }),
    }}>
      {children}
    </FilingRequirementContext.Provider>
  );
}

export function useFilingRequirement(): FRContextValue {
  const ctx = useContext(FilingRequirementContext);
  if (!ctx) throw new Error('useFilingRequirement must be used inside FilingRequirementProvider');
  return ctx;
}
