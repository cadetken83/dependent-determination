// ---- Categories & Sources ----

export type SupportCategory =
  | 'lodging'
  | 'utilities'
  | 'food'
  | 'clothing'
  | 'education'
  | 'medical'
  | 'transportation'
  | 'recreation'
  | 'repairs'
  | 'housingOther'
  | 'other';

export interface SubjectFunds {
  earnedIncome?: number;               // * after-tax only
  earnedIncomeWages?: number;
  earnedIncomeSelfEmployment?: number;
  earnedIncomeTips?: number;

  investmentIncome?: number;           // * after-tax only
  investmentSalesGains?: number;
  investmentCapGainsDist?: number;
  investmentDividends?: number;
  investmentInterest?: number;

  savingsWithdrawals?: number;
  lifeInsurance?: number;
  giftsFromOthers?: number;

  educationAssistance?: number;        // ** net of school attendance costs
  educationScholarship?: number;
  educationGrants?: number;
  education529?: number;
  educationStudentLoans?: number;

  governmentFunds?: number;
  governmentSocialSecurity?: number;
  governmentDisability?: number;
  governmentFosterCare?: number;
  governmentOther?: number;

  other?: number;
}

export const SUPPORT_CATEGORIES: SupportCategory[] = [
  'lodging',
  'utilities',
  'food',
  'clothing',
  'education',
  'medical',
  'transportation',
  'recreation',
  'repairs',
  'housingOther',
  'other',
];

// Simple categories: total = sum of payer contributions (no pre-determination needed).
// 'lodging', 'utilities', 'food', 'repairs', 'housingOther' excluded (all derived from Housing step).
export const SIMPLE_CATEGORIES: SupportCategory[] = [
  'clothing',
  'education',
  'medical',
  'transportation',
  'recreation',
  'other',
];

// ---- Housing Periods ----

// Separately-billed utility costs for a housing period.
export interface PeriodUtilities {
  monthlyTotal: number;          // authoritative total monthly cost — used by engine
  // Optional breakdown (informational; auto-summed by UI when filled in)
  electric?: number;
  gas?: number;
  waterTrash?: number;
  cableInternet?: number;
  other?: number;
  fairShareMonthly?: number;     // absent → monthlyTotal/occupants; confirmed non-equal split
}

export interface HousingContribution {
  payerId: string;
  amount: number;  // dollar amount this payer contributed toward this period's housing support
}

// Food inputs for a housing period (all period types).
export interface PeriodFood {
  monthlyHHFood?: number;      // shared HH food cost; subject's portion = monthlyHHFood / occupants × participationPct/100
  participationPct?: number;   // 0–100: % of shared meals subject participated in (default 100)
  monthlyDirectFood?: number;  // food purchased directly for the subject (not shared)
}

export interface FoodContribution {
  payerId: string;
  amount: number;  // period-level dollar amount this payer contributed toward the subject's food cost
}

export interface HousingPeriod {
  id: string;
  label?: string;                  // optional display name for the period
  housingType: 'rental' | 'private-residence';
  months: number;
  occupants: number;
  monthlyAmount: number;          // rental: total monthly rent; private-residence: monthly FMV
  fairShareMonthly?: number;      // absent → monthlyAmount/occupants; confirmed non-equal split
  propertyOwnerId?: string;       // was: ownerId — drives lodging default only
  primaryProviderId?: string;     // private-residence only: drives repairs/housingOther/shared food defaults
  utilities?: PeriodUtilities;           // absent = no separate utilities; monthlyTotal drives engine
  contributions: HousingContribution[];  // lodging-only payer contributions
  utilityContributions?: HousingContribution[];  // utilities payer contributions (separate from lodging)
  // Food (all period types)
  food?: PeriodFood;
  foodContributions?: FoodContribution[];
  // Repairs & housing other (private residence only)
  annualRepairs?: number;
  repairContributions?: HousingContribution[];
  annualHousingOther?: number;
  housingOtherContributions?: HousingContribution[];
}

// ---- Payer ----

export interface Payer {
  id: string;
  name: string;
  isSubject: boolean;
  amounts: Partial<Record<SupportCategory, number>>;
  fundSources?: SubjectFunds;
}

// ---- Results ----

export interface PayerResult extends Payer {
  totalContribution: number;
  percentage: number;
}

export interface SupportSummary {
  total: number;
  results: PayerResult[];
  categoryTotals: Record<SupportCategory, number>;
}

// ---- Engine ----

// Returns the subject's IRS-recognized support value for a single housing period.
// Determination only — payer contribution logic is handled in deriveHousingAmounts().
// Individual food per payer is NOT included in total (it is credited directly per payer).
export function computeHousingPeriod(p: HousingPeriod): {
  lodging: number;
  utilities: number;
  foodShared: number;
  repairs: number;
  housingOther: number;
  total: number;
} {
  const fs = p.fairShareMonthly ?? p.monthlyAmount / p.occupants;
  const lodging = fs * p.months;

  let utilities = 0;
  if (p.utilities) {
    utilities = (p.utilities.fairShareMonthly ?? p.utilities.monthlyTotal / p.occupants) * p.months;
  }

  const hhShare = p.food?.monthlyHHFood
    ? (p.food.monthlyHHFood / p.occupants) * ((p.food.participationPct ?? 100) / 100)
    : 0;
  const foodShared = ((hhShare) + (p.food?.monthlyDirectFood ?? 0)) * p.months;

  let repairs = 0;
  if (p.housingType === 'private-residence' && p.annualRepairs) {
    repairs = (p.annualRepairs / 12) * p.months / p.occupants;
  }

  let housingOther = 0;
  if (p.housingType === 'private-residence' && p.annualHousingOther) {
    housingOther = (p.annualHousingOther / 12) * p.months / p.occupants;
  }

  return { lodging, utilities, foodShared, repairs, housingOther, total: lodging + utilities + foodShared + repairs + housingOther };
}

export function computeSupport(payers: Payer[]): SupportSummary {
  const results: PayerResult[] = payers.map((p) => {
    const totalContribution = SUPPORT_CATEGORIES.reduce(
      (sum, cat) => sum + (p.amounts[cat] ?? 0),
      0,
    );
    return { ...p, totalContribution, percentage: 0 };
  });

  const total = results.reduce((sum, r) => sum + r.totalContribution, 0);

  if (total > 0) {
    for (const r of results) {
      r.percentage = Math.round((r.totalContribution / total) * 1000) / 10;
    }
  }

  const categoryTotals = Object.fromEntries(
    SUPPORT_CATEGORIES.map((cat) => [
      cat,
      payers.reduce((sum, p) => sum + (p.amounts[cat] ?? 0), 0),
    ]),
  ) as Record<SupportCategory, number>;

  return { total, results, categoryTotals };
}
