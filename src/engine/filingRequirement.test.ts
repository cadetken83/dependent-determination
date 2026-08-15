import { describe, it, expect } from 'vitest';
import { determineFilingRequirement } from './filingRequirement';
import type { FilingRequirementInputs } from './filingRequirement';

const YEAR = 2025;

// Baseline non-dependent single under-65 inputs — override per test
function single(overrides: Partial<FilingRequirementInputs> = {}): FilingRequirementInputs {
  return {
    taxYear: YEAR,
    filingStatus: 'single',
    isDependent: false,
    subjectAge65OrOlder: false,
    subjectIsBlind: false,
    ...overrides,
  };
}

// Helpers
function dep(overrides: Partial<FilingRequirementInputs> = {}): FilingRequirementInputs {
  return {
    taxYear: YEAR,
    filingStatus: 'single',
    isDependent: true,
    subjectAge65OrOlder: false,
    subjectIsBlind: false,
    earnedIncome: 0,
    unearnedIncome: 0,
    ...overrides,
  };
}

// ---- Table 1: Non-dependent gross income threshold ----

describe('Table 1 — non-dependent gross income threshold', () => {
  it('single under 65: below threshold → not required', () => {
    const r = determineFilingRequirement(single({ grossIncome: 15749 }));
    expect(r.mustFile).toBe(false);
  });

  it('single under 65: at threshold → must file', () => {
    const r = determineFilingRequirement(single({ grossIncome: 15750 }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('gross-income-threshold');
    expect(r.threshold).toBe(15750);
    expect(r.incomeCompared).toBe(15750);
  });

  it('single 65+: higher threshold applies', () => {
    // threshold = 15750 + 2000 = 17750
    const r65 = determineFilingRequirement(single({ grossIncome: 17000, subjectAge65OrOlder: true }));
    expect(r65.mustFile).toBe(false);
    const r65b = determineFilingRequirement(single({ grossIncome: 17750, subjectAge65OrOlder: true }));
    expect(r65b.mustFile).toBe(true);
    expect(r65b.threshold).toBe(17750);
  });

  it('single blind: same additional as 65+', () => {
    // threshold = 15750 + 2000 = 17750
    const r = determineFilingRequirement(single({ grossIncome: 17750, subjectIsBlind: true }));
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(17750);
  });

  it('single 65+ AND blind: two conditions', () => {
    // threshold = 15750 + 4000 = 19750
    const r = determineFilingRequirement(
      single({ grossIncome: 19749, subjectAge65OrOlder: true, subjectIsBlind: true }),
    );
    expect(r.mustFile).toBe(false);
    const r2 = determineFilingRequirement(
      single({ grossIncome: 19750, subjectAge65OrOlder: true, subjectIsBlind: true }),
    );
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(19750);
  });

  it('MFJ neither spouse 65+', () => {
    // threshold = 31500
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfj',
      grossIncome: 31499,
    });
    expect(r.mustFile).toBe(false);
    const r2 = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfj',
      grossIncome: 31500,
    });
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(31500);
  });

  it('MFJ one spouse 65+', () => {
    // threshold = 31500 + 1600 = 33100
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfj',
      grossIncome: 33100,
      subjectAge65OrOlder: true,
    });
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(33100);
  });

  it('MFJ both spouses 65+', () => {
    // threshold = 31500 + 3200 = 34700
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfj',
      grossIncome: 34699,
      subjectAge65OrOlder: true,
      spouseAge65OrOlder: true,
    });
    expect(r.mustFile).toBe(false);
    const r2 = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfj',
      grossIncome: 34700,
      subjectAge65OrOlder: true,
      spouseAge65OrOlder: true,
    });
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(34700);
  });

  it('MFS: threshold is $5', () => {
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfs',
      grossIncome: 4,
    });
    expect(r.mustFile).toBe(false);
    const r2 = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfs',
      grossIncome: 5,
    });
    expect(r2.mustFile).toBe(true);
    expect(r2.triggeringRule).toBe('mfs-income');
    expect(r2.threshold).toBe(5);
  });

  it('MFS: age does not change the $5 threshold', () => {
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfs',
      grossIncome: 5,
      subjectAge65OrOlder: true,
      subjectIsBlind: true,
    });
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(5);
  });

  it('MFS: spouse itemizes triggers filing even below $5', () => {
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfs',
      grossIncome: 0,
      spouseItemizes: true,
    });
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('mfs-spouse-itemizes');
  });

  it('HOH under 65', () => {
    // threshold = 23625
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'hoh',
      grossIncome: 23624,
    });
    expect(r.mustFile).toBe(false);
    const r2 = determineFilingRequirement({
      ...single(),
      filingStatus: 'hoh',
      grossIncome: 23625,
    });
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(23625);
  });

  it('HOH 65+', () => {
    // threshold = 23625 + 2000 = 25625
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'hoh',
      grossIncome: 25625,
      subjectAge65OrOlder: true,
    });
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(25625);
  });

  it('QSS under 65', () => {
    // threshold = 31500
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'qss',
      grossIncome: 31500,
    });
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(31500);
  });
});

// ---- Special triggers ----

describe('Special triggers', () => {
  it('SE income ≥ $400 triggers filing regardless of gross income', () => {
    const r = determineFilingRequirement(single({ grossIncome: 100, hasSeIncome: true }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('se-income');
  });

  it('SE income false: no trigger', () => {
    const r = determineFilingRequirement(single({ grossIncome: 100, hasSeIncome: false }));
    expect(r.mustFile).toBe(false);
  });

  it('APTC triggers filing regardless of gross income', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0, receivedAptc: true }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('aptc');
  });

  it('SE income and APTC both true: SE income is primary, APTC surfaced as additional trigger', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0, hasSeIncome: true, receivedAptc: true }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('se-income');
    expect(r.additionalTriggeringRules).toEqual(['aptc']);
  });

  it('SE income true, APTC false: no additional trigger reported', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0, hasSeIncome: true, receivedAptc: false }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('se-income');
    expect(r.additionalTriggeringRules).toBeUndefined();
  });

  it('MSA/HSA distribution triggers filing regardless of gross income', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0, msaHsaDistribution: true }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('msa-hsa-distribution');
  });

  it('MSA/HSA distribution false: no trigger', () => {
    const r = determineFilingRequirement(single({ grossIncome: 100, msaHsaDistribution: false }));
    expect(r.mustFile).toBe(false);
  });

  it('SE income, APTC, and MSA/HSA distribution all true: all three surfaced', () => {
    const r = determineFilingRequirement(
      single({ grossIncome: 0, hasSeIncome: true, receivedAptc: true, msaHsaDistribution: true }),
    );
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('se-income');
    expect(r.additionalTriggeringRules).toEqual(['aptc', 'msa-hsa-distribution']);
  });
});

// ---- Table 2: Dependent filing rules ----

describe('Table 2 — dependent filing rules', () => {
  it('unearned income > threshold triggers filing', () => {
    // threshold = 1350
    const r = determineFilingRequirement(dep({ unearnedIncome: 1351 }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('dependent-unearned');
    expect(r.threshold).toBe(1350);
  });

  it('unearned income at threshold: not required', () => {
    const r = determineFilingRequirement(dep({ unearnedIncome: 1350 }));
    expect(r.mustFile).toBe(false);
  });

  it('earned income > threshold triggers filing', () => {
    // threshold = 15750
    const r = determineFilingRequirement(dep({ earnedIncome: 15751 }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('dependent-earned');
    expect(r.threshold).toBe(15750);
  });

  it('gross income formula test: earned $900 + unearned $1000 = gross $1900 > max(1350, 900+450)=1350', () => {
    // grossThreshold = max(1350, min(900, 15300) + 450) = max(1350, 1350) = 1350
    // grossIncome = 1900 > 1350 → must file
    const r = determineFilingRequirement(dep({ earnedIncome: 900, unearnedIncome: 1000 }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('dependent-gross');
  });

  it('gross income formula: earned $500 + unearned $800 = $1300 ≤ max(1350, 950)=1350 → not required', () => {
    // grossThreshold = max(1350, min(500,15300)+450) = max(1350, 950) = 1350
    // grossIncome = 1300 ≤ 1350 → not required
    const r = determineFilingRequirement(dep({ earnedIncome: 500, unearnedIncome: 800 }));
    expect(r.mustFile).toBe(false);
  });

  it('65+ single dependent: thresholds increase by 2000', () => {
    // unearnedThreshold = 1350 + 2000 = 3350; filing when income EXCEEDS threshold (> not >=)
    const r = determineFilingRequirement(dep({ unearnedIncome: 3350, subjectAge65OrOlder: true }));
    expect(r.mustFile).toBe(false); // exactly at threshold → not required
    const r2 = determineFilingRequirement(dep({ unearnedIncome: 3351, subjectAge65OrOlder: true }));
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(3350);
  });

  it('blind single dependent: thresholds increase by 2000', () => {
    const r = determineFilingRequirement(dep({ unearnedIncome: 3351, subjectIsBlind: true }));
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(3350);
  });

  it('65+ AND blind single dependent: two conditions = +4000', () => {
    // unearnedThreshold = 1350 + 4000 = 5350
    const r = determineFilingRequirement(
      dep({ unearnedIncome: 5350, subjectAge65OrOlder: true, subjectIsBlind: true }),
    );
    expect(r.mustFile).toBe(false); // at threshold → not required
    const r2 = determineFilingRequirement(
      dep({ unearnedIncome: 5351, subjectAge65OrOlder: true, subjectIsBlind: true }),
    );
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(5350);
  });

  it('married dependent uses 1600 additional per condition', () => {
    // MFJ dependent, subject 65+: unearnedThreshold = 1350 + 1600 = 2950
    const r = determineFilingRequirement(
      dep({ filingStatus: 'mfj', unearnedIncome: 2951, subjectAge65OrOlder: true }),
    );
    expect(r.mustFile).toBe(true);
    expect(r.threshold).toBe(2950);
  });

  it('married dependent spouse also 65+: two conditions at 1600 each', () => {
    // MFJ, both 65+: unearnedThreshold = 1350 + 3200 = 4550
    const r = determineFilingRequirement(
      dep({
        filingStatus: 'mfj',
        unearnedIncome: 4550,
        subjectAge65OrOlder: true,
        spouseAge65OrOlder: true,
      }),
    );
    expect(r.mustFile).toBe(false); // at threshold → not required
    const r2 = determineFilingRequirement(
      dep({
        filingStatus: 'mfj',
        unearnedIncome: 4551,
        subjectAge65OrOlder: true,
        spouseAge65OrOlder: true,
      }),
    );
    expect(r2.mustFile).toBe(true);
    expect(r2.threshold).toBe(4550);
  });

  it('dependent SE income triggers filing regardless of Table 2', () => {
    const r = determineFilingRequirement(dep({ hasSeIncome: true }));
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('se-income');
  });
});

// ---- Social Security combined income ----

describe('Social Security combined income computation', () => {
  it('SS below tier1 threshold: no SS included in gross', () => {
    // combined = 10000 + 0 + (12000 * 0.5) = 16000 < 25000 → taxable SS = 0
    const r = determineFilingRequirement(
      single({ ssBenefits: 12000, otherIncome: 10000, taxExemptInterest: 0 }),
    );
    // effectiveGross = 10000 + 0 = 10000 < 15750 → not required
    expect(r.mustFile).toBe(false);
  });

  it('SS partially taxable (50% tier): correct inclusion', () => {
    // combined = 20000 + 0 + (12000*0.5) = 26000
    // tier1=25000, tier2=34000
    // taxable SS = min(0.5*12000, 0.5*(26000-25000)) = min(6000, 500) = 500
    // effectiveGross = 20000 + 500 = 20500 > 15750 → must file
    const r = determineFilingRequirement(
      single({ ssBenefits: 12000, otherIncome: 20000, taxExemptInterest: 0 }),
    );
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('gross-income-threshold');
    expect(r.incomeCompared).toBe(20500);
  });

  it('SS fully in 85% tier: correct inclusion', () => {
    // combined = 40000 + 2000 + (20000*0.5) = 52000
    // 52000 > tier2 (34000)
    // tier1Band = min(0.5*20000, 0.5*(34000-25000)) = min(10000, 4500) = 4500
    // taxable SS = min(0.85*20000, 0.85*(52000-34000) + 4500) = min(17000, 15300+4500) = min(17000, 19800) = 17000
    // effectiveGross = 40000 + 17000 = 57000 > 15750 → must file
    const r = determineFilingRequirement(
      single({ ssBenefits: 20000, otherIncome: 40000, taxExemptInterest: 2000 }),
    );
    expect(r.mustFile).toBe(true);
    expect(r.incomeCompared).toBe(57000);
  });

  it('MFS: SS fully taxable at 85% (no tier buffers)', () => {
    // combined = 5000 + 0 + (6000*0.5) = 8000
    // taxable SS = min(0.85*6000, max(0, 0.85*8000)) = min(5100, 6800) = 5100
    // effectiveGross = 5000 + 5100 = 10100 > 5 → must file (mfs-income)
    const r = determineFilingRequirement({
      ...single(),
      filingStatus: 'mfs',
      ssBenefits: 6000,
      otherIncome: 5000,
      taxExemptInterest: 0,
    });
    expect(r.mustFile).toBe(true);
    expect(r.triggeringRule).toBe('mfs-income');
  });
});

// ---- Advisory tier ----

describe('Advisory tier (not required)', () => {
  it('withholding: surfaced as shouldFileReason', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0, hadWithholding: true }));
    expect(r.mustFile).toBe(false);
    expect(r.shouldFileReasons).toContain('withholding');
  });

  it('estimated tax payments: surfaced as shouldFileReason', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0, madeEstimatedPayments: true }));
    expect(r.mustFile).toBe(false);
    expect(r.shouldFileReasons).toContain('estimated-tax');
  });

  it('no withholding or estimated payments: shouldFileReasons is undefined', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0 }));
    expect(r.mustFile).toBe(false);
    expect(r.shouldFileReasons).toBeUndefined();
  });

  it('always includes shouldFileMentions when not required', () => {
    const r = determineFilingRequirement(single({ grossIncome: 0 }));
    expect(r.shouldFileMentions).toEqual(['eitc', 'ctc', 'aotc']);
  });

  it('no advisory data when must file', () => {
    const r = determineFilingRequirement(single({ grossIncome: 20000 }));
    expect(r.mustFile).toBe(true);
    expect(r.shouldFileReasons).toBeUndefined();
    expect(r.shouldFileMentions).toBeUndefined();
  });
});
