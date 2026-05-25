import { describe, it, expect } from 'vitest';
import { getThresholds, SUPPORTED_TAX_YEARS, DEFAULT_TAX_YEAR } from './taxYear';

describe('taxYear', () => {
  it('covers at least 4 tax years', () => {
    expect(SUPPORTED_TAX_YEARS.length).toBeGreaterThanOrEqual(4);
  });

  it('years are sorted most recent first', () => {
    for (let i = 0; i < SUPPORTED_TAX_YEARS.length - 1; i++) {
      expect(SUPPORTED_TAX_YEARS[i]).toBeGreaterThan(SUPPORTED_TAX_YEARS[i + 1]);
    }
  });

  it('default tax year is the most recent', () => {
    expect(DEFAULT_TAX_YEAR).toBe(SUPPORTED_TAX_YEARS[0]);
  });

  it('returns correct gross income limit for 2024', () => {
    expect(getThresholds(2024).grossIncomeLimit).toBe(5050);
  });

  it('returns correct gross income limit for 2023', () => {
    expect(getThresholds(2023).grossIncomeLimit).toBe(4700);
  });

  it('throws for an unsupported tax year', () => {
    expect(() => getThresholds(2000)).toThrow();
  });
});
