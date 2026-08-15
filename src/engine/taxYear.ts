export interface FilingRequirementThresholds {
  // Base standard deductions by filing status (= Table 1 base filing thresholds)
  baseStdSingle: number;
  baseStdMfj: number;
  baseStdHoh: number;
  baseStdQss: number;
  // MFS threshold is always $5 — not stored here
  // Additional standard deduction per qualifying condition (age 65+ OR blind)
  additionalSingleHoh: number; // applies to Single and HOH
  additionalMfjQss: number;    // applies to MFJ and QSS (per condition per person)
  // Table 2 — dependent filing thresholds (base, before age/blindness adjustments)
  depUnearnedBase: number;     // unearned income threshold (base)
  depEarnedBase: number;       // earned income threshold (base, = baseStdSingle)
  depEarnedCap: number;        // cap on earned income in the gross formula (= depEarnedBase - depEarnedAddon)
  depEarnedAddon: number;      // addon in gross formula (constant $450)
  // Social Security combined-income tier thresholds (IRC §86)
  ssCombinedSingleTier1: number; // $25,000 — Single/HOH/QSS, start of 50% bracket
  ssCombinedSingleTier2: number; // $34,000 — Single/HOH/QSS, start of 85% bracket
  ssCombinedMfjTier1: number;    // $32,000 — MFJ, start of 50% bracket
  ssCombinedMfjTier2: number;    // $44,000 — MFJ, start of 85% bracket
}

export interface TaxYearThresholds {
  grossIncomeLimit: number; // QR gross income test (IRS Publication 501 exemption amount)
  filingRequirement: FilingRequirementThresholds;
}

// Update this table each November when the IRS announces inflation adjustments for the
// upcoming tax year (typically in the IRS Revenue Procedure released in October/November).
// Filing requirement thresholds: verify against IRS Pub 501, Table 1 and Table 2.
// SS combined-income thresholds (§86) are not inflation-adjusted — $25k/$34k single, $32k/$44k MFJ.
export const TAX_YEAR_DATA: Record<number, TaxYearThresholds> = {
  2026: {
    grossIncomeLimit: 5350, // verify against IRS Rev. Proc. 2025-xx before filing season
    filingRequirement: {
      baseStdSingle: 16300,        // estimate — verify against Rev. Proc. 2025-xx
      baseStdMfj: 32600,
      baseStdHoh: 24450,
      baseStdQss: 32600,
      additionalSingleHoh: 2100,   // estimate
      additionalMfjQss: 1700,      // estimate
      depUnearnedBase: 1400,       // estimate
      depEarnedBase: 16300,        // estimate (= baseStdSingle)
      depEarnedCap: 15850,         // estimate (= depEarnedBase - 450)
      depEarnedAddon: 450,
      ssCombinedSingleTier1: 25000,
      ssCombinedSingleTier2: 34000,
      ssCombinedMfjTier1: 32000,
      ssCombinedMfjTier2: 44000,
    },
  },
  2025: {
    grossIncomeLimit: 5200,
    filingRequirement: {
      baseStdSingle: 15750,        // Pub 501 (2025), Table 1
      baseStdMfj: 31500,
      baseStdHoh: 23625,
      baseStdQss: 31500,
      additionalSingleHoh: 2000,   // Pub 501 (2025)
      additionalMfjQss: 1600,
      depUnearnedBase: 1350,       // Pub 501 (2025), Table 2
      depEarnedBase: 15750,
      depEarnedCap: 15300,
      depEarnedAddon: 450,
      ssCombinedSingleTier1: 25000,
      ssCombinedSingleTier2: 34000,
      ssCombinedMfjTier1: 32000,
      ssCombinedMfjTier2: 44000,
    },
  },
  2024: {
    grossIncomeLimit: 5050,
    filingRequirement: {
      baseStdSingle: 14600,        // Rev. Proc. 2023-34
      baseStdMfj: 29200,
      baseStdHoh: 21900,
      baseStdQss: 29200,
      additionalSingleHoh: 1950,
      additionalMfjQss: 1550,
      depUnearnedBase: 1300,
      depEarnedBase: 14600,
      depEarnedCap: 14150,
      depEarnedAddon: 450,
      ssCombinedSingleTier1: 25000,
      ssCombinedSingleTier2: 34000,
      ssCombinedMfjTier1: 32000,
      ssCombinedMfjTier2: 44000,
    },
  },
  2023: {
    grossIncomeLimit: 4700,
    filingRequirement: {
      baseStdSingle: 13850,        // Rev. Proc. 2022-38
      baseStdMfj: 27700,
      baseStdHoh: 20800,
      baseStdQss: 27700,
      additionalSingleHoh: 1850,
      additionalMfjQss: 1500,
      depUnearnedBase: 1250,
      depEarnedBase: 13850,
      depEarnedCap: 13400,
      depEarnedAddon: 450,
      ssCombinedSingleTier1: 25000,
      ssCombinedSingleTier2: 34000,
      ssCombinedMfjTier1: 32000,
      ssCombinedMfjTier2: 44000,
    },
  },
  2022: {
    grossIncomeLimit: 4400,
    filingRequirement: {
      baseStdSingle: 12950,        // Rev. Proc. 2021-45
      baseStdMfj: 25900,
      baseStdHoh: 19400,
      baseStdQss: 25900,
      additionalSingleHoh: 1750,
      additionalMfjQss: 1400,
      depUnearnedBase: 1150,
      depEarnedBase: 12950,
      depEarnedCap: 12500,
      depEarnedAddon: 450,
      ssCombinedSingleTier1: 25000,
      ssCombinedSingleTier2: 34000,
      ssCombinedMfjTier1: 32000,
      ssCombinedMfjTier2: 44000,
    },
  },
};

export const SUPPORTED_TAX_YEARS = Object.keys(TAX_YEAR_DATA)
  .map(Number)
  .sort((a, b) => b - a); // most recent first

export const DEFAULT_TAX_YEAR = SUPPORTED_TAX_YEARS[0];

export function getThresholds(taxYear: number): TaxYearThresholds {
  const data = TAX_YEAR_DATA[taxYear];
  if (!data) throw new Error(`No threshold data for tax year ${taxYear}`);
  return data;
}
