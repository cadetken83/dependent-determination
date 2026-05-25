export interface TaxYearThresholds {
  grossIncomeLimit: number; // QR gross income test (IRS Publication 501 exemption amount)
}

// Update this table each November when the IRS announces inflation adjustments for the
// upcoming tax year (typically in the IRS Revenue Procedure released in October/November).
export const TAX_YEAR_DATA: Record<number, TaxYearThresholds> = {
  2026: { grossIncomeLimit: 5350 }, // verify against IRS Rev. Proc. 2025-xx before filing season
  2025: { grossIncomeLimit: 5200 },
  2024: { grossIncomeLimit: 5050 },
  2023: { grossIncomeLimit: 4700 },
  2022: { grossIncomeLimit: 4400 },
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
