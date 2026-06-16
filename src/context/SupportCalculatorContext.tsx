import { createContext, useContext, useReducer, type ReactNode } from 'react';
import { computeHousingPeriod, type HousingPeriod, type Payer, type SubjectFunds } from '../engine/calculator';

// ---- Step IDs ----

export type SCStepId =
  | 'parties'
  | 'subject-funds'
  | 'living-arrangements'
  | 'housing'
  | 'food'
  | 'education'
  | 'simple-categories'
  | 'results';

const STEPS: SCStepId[] = [
  'parties',
  'subject-funds',
  'living-arrangements',
  'housing',
  'food',
  'education',
  'simple-categories',
  'results',
];

// ---- State ----

export interface SCState {
  taxYear: number;
  stepIndex: number;
  subjectName: string;
  isCollegeStudent: boolean;
  primaryPayerIds: string[];
  payers: Payer[];
  housingPeriods: HousingPeriod[];
}

function makeSubjectPayer(name: string): Payer {
  return { id: 'subject', name, isSubject: true, amounts: {}, fundSources: {} };
}

function initialState(taxYear: number): SCState {
  return {
    taxYear,
    stepIndex: 0,
    subjectName: '',
    isCollegeStudent: false,
    primaryPayerIds: [],
    payers: [makeSubjectPayer('')],
    housingPeriods: [newHousingPeriod('1')],
  };
}

function newHousingPeriod(id: string): HousingPeriod {
  return {
    id,
    housingType: 'rental',
    months: 12,
    occupants: 1,
    monthlyAmount: 0,
    contributions: [],
    utilityContributions: [],
    foodContributions: [],
  };
}

// Derive payer.amounts for lodging/utilities/repairs/housingOther from period contributions.
// When a contribution array is empty the same defaults used by HousingPeriodCard are applied.
// Food is excluded — derived separately in deriveFoodAmounts when advancing from the food step.
function deriveHousingCategoryAmounts(payers: Payer[], periods: HousingPeriod[], primaryPayerIds: string[]): Payer[] {
  const subjectId = payers.find((p) => p.isSubject)?.id ?? 'subject';
  const acc: Record<string, Partial<Record<'lodging' | 'utilities' | 'repairs' | 'housingOther', number>>> = {};

  const add = (payerId: string, cat: 'lodging' | 'utilities' | 'repairs' | 'housingOther', v: number) => {
    acc[payerId] = acc[payerId] ?? {};
    acc[payerId][cat] = (acc[payerId][cat] ?? 0) + Math.round(v);
  };

  function splitPrimary(total: number) {
    const share = total / primaryPayerIds.length;
    return primaryPayerIds.map((id) => ({ payerId: id, amount: Math.round(share) }));
  }

  for (const p of periods) {
    const { lodging, utilities, repairs, housingOther } = computeHousingPeriod(p);
    const isPrivate = p.housingType === 'private-residence';

    if (lodging > 0) {
      let contribs = p.contributions;
      if (contribs.length === 0) {
        if (!isPrivate) {
          contribs = primaryPayerIds.length > 0 ? splitPrimary(lodging) : [{ payerId: subjectId, amount: lodging }];
        } else if (p.propertyOwnerId) {
          contribs = [{ payerId: p.propertyOwnerId, amount: lodging }];
        }
      }
      for (const c of contribs) add(c.payerId, 'lodging', c.amount);
    }

    if (utilities > 0) {
      let contribs = p.utilityContributions ?? [];
      if (contribs.length === 0) {
        if (primaryPayerIds.length > 0) contribs = splitPrimary(utilities);
        else if (!isPrivate) contribs = [{ payerId: subjectId, amount: utilities }];
        else if (p.propertyOwnerId) contribs = [{ payerId: p.propertyOwnerId, amount: utilities }];
      }
      for (const c of contribs) add(c.payerId, 'utilities', c.amount);
    }

    if (repairs > 0) {
      let contribs = p.repairContributions ?? [];
      if (contribs.length === 0) {
        if (primaryPayerIds.length > 0) contribs = splitPrimary(repairs);
        else if (p.propertyOwnerId) contribs = [{ payerId: p.propertyOwnerId, amount: repairs }];
      }
      for (const c of contribs) add(c.payerId, 'repairs', c.amount);
    }

    if (housingOther > 0) {
      let contribs = p.housingOtherContributions ?? [];
      if (contribs.length === 0) {
        if (primaryPayerIds.length > 0) contribs = splitPrimary(housingOther);
        else if (p.propertyOwnerId) contribs = [{ payerId: p.propertyOwnerId, amount: housingOther }];
      }
      for (const c of contribs) add(c.payerId, 'housingOther', c.amount);
    }
  }

  return payers.map((p) => ({
    ...p,
    amounts: {
      ...p.amounts,
      lodging: acc[p.id]?.lodging ?? 0,
      utilities: acc[p.id]?.utilities ?? 0,
      repairs: acc[p.id]?.repairs ?? 0,
      housingOther: acc[p.id]?.housingOther ?? 0,
    },
  }));
}

// Derive payer.amounts for food from period foodContributions.
// When foodContributions is empty the same defaults used by FoodPeriodCard are applied.
function deriveFoodAmounts(payers: Payer[], periods: HousingPeriod[], primaryPayerIds: string[]): Payer[] {
  const subjectId = payers.find((p) => p.isSubject)?.id ?? 'subject';
  const acc: Record<string, number> = {};

  for (const p of periods) {
    const { foodShared } = computeHousingPeriod(p);
    if (foodShared > 0) {
      let contribs = p.foodContributions ?? [];
      if (contribs.length === 0) {
        if (primaryPayerIds.length > 0) {
          const share = foodShared / primaryPayerIds.length;
          contribs = primaryPayerIds.map((id) => ({ payerId: id, amount: Math.round(share) }));
        } else {
          contribs = [{ payerId: subjectId, amount: foodShared }];
        }
      }
      for (const c of contribs) acc[c.payerId] = (acc[c.payerId] ?? 0) + c.amount;
    }
  }

  return payers.map((p) => ({
    ...p,
    amounts: { ...p.amounts, food: Math.round(acc[p.id] ?? 0) },
  }));
}

// ---- Actions ----

type SCAction =
  | { type: 'SET_PARTIES'; subjectName: string; extraPayers: Array<{ id: string; name: string }>; primaryPayerIds: string[]; isCollegeStudent: boolean }
  | { type: 'SET_SUBJECT_FUNDS'; subjectFunds: SubjectFunds }
  | { type: 'ADD_HOUSING_PERIOD'; period: HousingPeriod }
  | { type: 'UPDATE_HOUSING_PERIOD'; period: HousingPeriod }
  | { type: 'REMOVE_HOUSING_PERIOD'; id: string }
  | { type: 'ADD_PAYER'; payer: Payer }
  | { type: 'UPDATE_PAYER'; payer: Payer }
  | { type: 'REMOVE_PAYER'; id: string }
  | { type: 'NEXT' }
  | { type: 'BACK' }
  | { type: 'RESTART' };

function reducer(state: SCState, action: SCAction): SCState {
  switch (action.type) {
    case 'SET_PARTIES': {
      const { subjectName, extraPayers, primaryPayerIds, isCollegeStudent } = action;

      const subjectPayer = makeSubjectPayer(subjectName);
      // Preserve existing fund sources for subject across party updates
      const existingSubject = state.payers.find((p) => p.isSubject);
      subjectPayer.fundSources = existingSubject?.fundSources ?? {};
      let payers: Payer[] = [subjectPayer];

      for (const ep of extraPayers) {
        if (!ep.name.trim()) continue;
        const existing = state.payers.find((p) => p.id === ep.id);
        payers = [...payers, existing
          ? { ...existing, name: ep.name }
          : { id: ep.id, name: ep.name, isSubject: false, amounts: {} },
        ];
      }

      return { ...state, subjectName, isCollegeStudent, primaryPayerIds, payers };
    }

    case 'SET_SUBJECT_FUNDS': {
      const payers = state.payers.map((p) =>
        p.isSubject ? { ...p, fundSources: action.subjectFunds } : p,
      );
      return { ...state, payers };
    }

    case 'ADD_HOUSING_PERIOD':
      return { ...state, housingPeriods: [...state.housingPeriods, action.period] };

    case 'UPDATE_HOUSING_PERIOD':
      return {
        ...state,
        housingPeriods: state.housingPeriods.map((p) =>
          p.id === action.period.id ? action.period : p,
        ),
      };

    case 'REMOVE_HOUSING_PERIOD':
      return {
        ...state,
        housingPeriods: state.housingPeriods.filter((p) => p.id !== action.id),
      };

    case 'ADD_PAYER':
      if (state.payers.some((p) => p.id === action.payer.id)) return state;
      return { ...state, payers: [...state.payers, action.payer] };

    case 'UPDATE_PAYER':
      return {
        ...state,
        payers: state.payers.map((p) => (p.id === action.payer.id ? action.payer : p)),
      };

    case 'REMOVE_PAYER':
      return {
        ...state,
        payers: state.payers.filter((p) => p.id !== action.id),
      };

    case 'NEXT': {
      let nextIndex = state.stepIndex + 1;
      // Skip education step when subject is not a college student
      if (STEPS[nextIndex] === 'education' && !state.isCollegeStudent) nextIndex += 1;
      const next = Math.min(nextIndex, STEPS.length - 1);

      if (STEPS[state.stepIndex] === 'housing') {
        const payers = deriveHousingCategoryAmounts(state.payers, state.housingPeriods, state.primaryPayerIds);
        return { ...state, payers, stepIndex: next };
      }
      if (STEPS[state.stepIndex] === 'food') {
        const payers = deriveFoodAmounts(state.payers, state.housingPeriods, state.primaryPayerIds);
        return { ...state, payers, stepIndex: next };
      }
      return { ...state, stepIndex: next };
    }

    case 'BACK': {
      let prevIndex = state.stepIndex - 1;
      // Skip education step going back when subject is not a college student
      if (STEPS[prevIndex] === 'education' && !state.isCollegeStudent) prevIndex -= 1;
      return { ...state, stepIndex: Math.max(prevIndex, 0) };
    }

    case 'RESTART':
      return initialState(state.taxYear);

    default:
      return state;
  }
}

// ---- Context ----

interface SCContextValue {
  state: SCState;
  currentStep: SCStepId;
  setParties: (subjectName: string, extraPayers: Array<{ id: string; name: string }>, primaryPayerIds: string[], isCollegeStudent: boolean) => void;
  setSubjectFunds: (funds: SubjectFunds) => void;
  addHousingPeriod: (period: HousingPeriod) => void;
  updateHousingPeriod: (period: HousingPeriod) => void;
  removeHousingPeriod: (id: string) => void;
  addPayer: (payer: Payer) => void;
  updatePayer: (payer: Payer) => void;
  removePayer: (id: string) => void;
  next: () => void;
  back: () => void;
  restart: () => void;
}

const SCContext = createContext<SCContextValue | null>(null);

export function SupportCalculatorProvider({
  taxYear,
  children,
}: {
  taxYear: number;
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, taxYear, initialState);

  const value: SCContextValue = {
    state,
    currentStep: STEPS[state.stepIndex],
    setParties: (subjectName, extraPayers, primaryPayerIds, isCollegeStudent) =>
      dispatch({ type: 'SET_PARTIES', subjectName, extraPayers, primaryPayerIds, isCollegeStudent }),
    setSubjectFunds: (subjectFunds) => dispatch({ type: 'SET_SUBJECT_FUNDS', subjectFunds }),
    addHousingPeriod: (period) => dispatch({ type: 'ADD_HOUSING_PERIOD', period }),
    updateHousingPeriod: (period) => dispatch({ type: 'UPDATE_HOUSING_PERIOD', period }),
    removeHousingPeriod: (id) => dispatch({ type: 'REMOVE_HOUSING_PERIOD', id }),
    addPayer: (payer) => dispatch({ type: 'ADD_PAYER', payer }),
    updatePayer: (payer) => dispatch({ type: 'UPDATE_PAYER', payer }),
    removePayer: (id) => dispatch({ type: 'REMOVE_PAYER', id }),
    next: () => dispatch({ type: 'NEXT' }),
    back: () => dispatch({ type: 'BACK' }),
    restart: () => dispatch({ type: 'RESTART' }),
  };

  return <SCContext.Provider value={value}>{children}</SCContext.Provider>;
}

export { newHousingPeriod };

export function useSupportCalculator(): SCContextValue {
  const ctx = useContext(SCContext);
  if (!ctx) throw new Error('useSupportCalculator must be used within SupportCalculatorProvider');
  return ctx;
}
