import { describe, expect, it } from 'vitest';
import { determineFilingStatus, toQPRelationshipType } from './filingStatus';
import type { FilingStatusInputs } from './filingStatus';

const TAX_YEAR = 2025;

const base: FilingStatusInputs = { taxYear: TAX_YEAR, maritalStatus: 'never-married' };

// ---- QSS ----

describe('QSS', () => {
  it('qualifies when in QSS window, filed MFJ, QC child, paid home costs', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'spouse-died-prior-year',
      inQSSWindow: true,
      filedMFJYearOfDeath: true,
      qssChildLivedAllYear: true,
      qssChildAgeBranch: 'under-19',
      qssChildProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('qss');
    expect(result.qss?.qualifies).toBe(true);
    expect(result.hoh.qualifies).toBe(true);
    expect(result.eligible).toContain('single');
  });

  it('falls to Single when outside QSS window', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'spouse-died-prior-year',
      inQSSWindow: false,
      hasQPCandidate: false,
    });
    expect(result.primary).toBe('single');
    expect(result.qss?.qualifies).toBe(false);
    expect(result.qss?.reason).toBe('outside-window');
  });

  it('falls to HOH when QSS fails on child but qualifying person exists', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'spouse-died-prior-year',
      inQSSWindow: true,
      filedMFJYearOfDeath: true,
      qssChildLivedAllYear: false,
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('hoh');
    expect(result.qss?.qualifies).toBe(false);
    expect(result.qss?.reason).toBe('no-qualifying-child');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('falls to Single when QSS fails on MFJ year and no qualifying person', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'spouse-died-prior-year',
      inQSSWindow: true,
      filedMFJYearOfDeath: false,
      hasQPCandidate: false,
    });
    expect(result.primary).toBe('single');
    expect(result.qss?.reason).toBe('no-mfj-year-of-death');
  });

  it('QSS fails on home costs', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'spouse-died-prior-year',
      inQSSWindow: true,
      filedMFJYearOfDeath: true,
      qssChildLivedAllYear: true,
      qssChildAgeBranch: 'under-19',
      qssChildProvidedOwnSupport: false,
      homeCostTier: 'split',
      hasQPCandidate: false,
    });
    expect(result.qss?.reason).toBe('home-costs');
  });
});

// ---- Spouse died this year ----

describe('spouse died this year', () => {
  it('returns MFJ with MFS also available', () => {
    const result = determineFilingStatus({ ...base, maritalStatus: 'spouse-died-this-year' });
    expect(result.primary).toBe('mfj');
    expect(result.eligible).toContain('mfs');
    expect(result.mfj).toBe(true);
    expect(result.mfs).toBe(true);
    expect(result.hoh.qualifies).toBe(false);
    expect(result.hoh.reason).toBe('married-not-considered-unmarried');
  });
});

// ---- Married, spouse alive ----

describe('married, spouse alive', () => {
  it('returns MFJ when spouse in home', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: true,
    });
    expect(result.primary).toBe('mfj');
    expect(result.eligible).toContain('mfs');
    expect(result.hoh.qualifies).toBe(false);
    expect(result.hoh.reason).toBe('married-not-considered-unmarried');
  });

  it('returns HOH when "considered unmarried" + qualifying person + home costs', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: false,
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'most',
    });
    expect(result.primary).toBe('hoh');
    expect(result.mfj).toBe(true);
    expect(result.mfs).toBe(true);
    expect(result.hoh.qualifies).toBe(true);
  });

  it('returns MFS when "considered unmarried" but no qualifying person', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: false,
      hasQPCandidate: false,
    });
    expect(result.primary).toBe('mfs');
    expect(result.mfj).toBe(true);
    expect(result.hoh.qualifies).toBe(false);
    expect(result.hoh.reason).toBe('no-qualifying-person');
  });

  it('falls to HOH/MFS path when legally separated', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: true,
      hasQPCandidate: false,
    });
    expect(result.primary).toBe('mfs');
    expect(result.hoh.qualifies).toBe(false);
  });
});

// ---- NRA spouse ----

describe('NRA spouse', () => {
  it('returns MFS (not MFJ) when NRA spouse lived in home all year', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: true,
      spouseIsNRA: true,
    });
    expect(result.primary).toBe('mfs');
    expect(result.mfj).toBeUndefined();
    expect(result.hoh.reason).toBe('married-not-considered-unmarried');
  });

  it('still routes HOH path when NRA spouse + "considered unmarried" (apart all Jul–Dec)', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: false,
      spouseIsNRA: true,
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('hoh');
    expect(result.mfj).toBeUndefined();
  });

  it('returns MFS (not MFJ) when NRA spouse + living apart + HOH fails', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: false,
      spouseIsNRA: true,
      hasQPCandidate: false,
    });
    expect(result.primary).toBe('mfs');
    expect(result.mfj).toBeUndefined();
  });

  it('non-NRA spouse together still returns MFJ (regression guard)', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: true,
      spouseIsNRA: false,
    });
    expect(result.primary).toBe('mfj');
    expect(result.eligible).toContain('mfs');
  });
});

// ---- HOH qualifying person paths ----

describe('HOH - QC-eligible path', () => {
  const qcBase: FilingStatusInputs = {
    ...base,
    hasQPCandidate: true,
    qpRelationshipType: 'qc-eligible',
    homeCostTier: 'all',
  };

  it('qualifies: lived >half year, under 19, did not provide own support', () => {
    const result = determineFilingStatus({
      ...qcBase,
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
    });
    expect(result.primary).toBe('hoh');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('fails: QC-eligible but did not live >half year', () => {
    const result = determineFilingStatus({
      ...qcBase,
      qpLivedMoreThanHalfYear: false,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-residency');
  });

  it('fails: QC-eligible but provided own support', () => {
    const result = determineFilingStatus({
      ...qcBase,
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: true,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-self-support');
  });

  it('qualifies as QR when QC age fails but gross income OK and taxpayer provides support', () => {
    const result = determineFilingStatus({
      ...qcBase,
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'none',
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: true,
    });
    expect(result.primary).toBe('hoh');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('fails as QR when QC age fails and gross income over limit', () => {
    const result = determineFilingStatus({
      ...qcBase,
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'none',
      qpGrossIncomeOverLimit: true,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-gross-income');
  });

  it('fails as QR when QC age fails and taxpayer does not provide majority support', () => {
    const result = determineFilingStatus({
      ...qcBase,
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'none',
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: false,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-not-provider');
  });

  it('fails: QC-eligible but relationship is none', () => {
    const result = determineFilingStatus({
      ...base,
      hasQPCandidate: true,
      qpRelationshipType: 'none',
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-relationship');
  });
});

describe('HOH - parent path', () => {
  const parentBase: FilingStatusInputs = {
    ...base,
    hasQPCandidate: true,
    qpRelationshipType: 'parent',
    homeCostTier: 'all',
  };

  it('qualifies: gross income under limit, you provided >50% support', () => {
    const result = determineFilingStatus({
      ...parentBase,
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: true,
    });
    expect(result.primary).toBe('hoh');
  });

  it('fails: parent gross income over limit', () => {
    const result = determineFilingStatus({
      ...parentBase,
      qpGrossIncomeOverLimit: true,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-gross-income');
  });

  it('fails: taxpayer did not provide >half support', () => {
    const result = determineFilingStatus({
      ...parentBase,
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: false,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-not-provider');
  });
});

describe('HOH - QC-eligible: married qualifying child', () => {
  const marriedQCBase: FilingStatusInputs = {
    ...base,
    hasQPCandidate: true,
    qpRelationshipType: 'qc-eligible',
    qpLivedMoreThanHalfYear: true,
    qpAgeBranch: 'under-24-student',
    qpProvidedOwnSupport: false,
    homeCostTier: 'all',
  };

  it('qualifies when QC is unmarried', () => {
    const result = determineFilingStatus({ ...marriedQCBase, qpIsMarried: false });
    expect(result.primary).toBe('hoh');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('qualifies when QC is married but did not file a joint return', () => {
    const result = determineFilingStatus({ ...marriedQCBase, qpIsMarried: true, qpFiledJointReturn: false });
    expect(result.primary).toBe('hoh');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('fails when QC is married and filed a joint return', () => {
    const result = determineFilingStatus({ ...marriedQCBase, qpIsMarried: true, qpFiledJointReturn: true });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-joint-return');
  });
});

describe('HOH - grandchild and niece-nephew are qc-eligible', () => {
  it('grandchild on QC path qualifies with age + self-support (not GI + support)', () => {
    const result = determineFilingStatus({
      ...base,
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',  // grandchild maps here now
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      qpIsMarried: false,
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('hoh');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('toQPRelationshipType maps grandchild and niece-nephew to qc-eligible', () => {
    expect(toQPRelationshipType('grandchild')).toBe('qc-eligible');
    expect(toQPRelationshipType('niece-nephew')).toBe('qc-eligible');
  });
});

describe('HOH - other-named-relative path', () => {
  const relBase: FilingStatusInputs = {
    ...base,
    hasQPCandidate: true,
    qpRelationshipType: 'other-named-relative',
    homeCostTier: 'all',
  };

  it('qualifies: lived >half year, gross income OK, support provided', () => {
    const result = determineFilingStatus({
      ...relBase,
      qpLivedMoreThanHalfYear: true,
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: true,
    });
    expect(result.primary).toBe('hoh');
  });

  it('fails: did not live >half year', () => {
    const result = determineFilingStatus({
      ...relBase,
      qpLivedMoreThanHalfYear: false,
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: true,
    });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('qp-residency');
  });
});

describe('HOH - parent exception path (parent lives separately)', () => {
  const parentExceptionBase: FilingStatusInputs = {
    ...base,
    hasQPCandidate: false,
    hasParentException: true,
    qpParentHomeCostPassed: true,
    qpGrossIncomeOverLimit: false,
    qpYouProvidedOverHalfSupport: true,
  };

  it('qualifies: parent home costs paid, income under limit, support provided', () => {
    const result = determineFilingStatus(parentExceptionBase);
    expect(result.primary).toBe('hoh');
    expect(result.hoh.qualifies).toBe(true);
  });

  it('fails: parent home costs not paid', () => {
    const result = determineFilingStatus({ ...parentExceptionBase, qpParentHomeCostPassed: false });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('parent-home-costs');
  });

  it('fails: parent gross income over limit', () => {
    const result = determineFilingStatus({ ...parentExceptionBase, qpGrossIncomeOverLimit: true });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('parent-gross-income');
  });

  it('fails: taxpayer did not provide >half parent support', () => {
    const result = determineFilingStatus({ ...parentExceptionBase, qpYouProvidedOverHalfSupport: false });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('parent-not-provider');
  });

  it('is distinct from live-in parent path (uses parent home costs, not homeCostTier)', () => {
    const liveInParent = determineFilingStatus({
      ...base,
      hasQPCandidate: true,
      qpRelationshipType: 'parent',
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: true,
      homeCostTier: 'all',
    });
    expect(liveInParent.primary).toBe('hoh');

    const exceptionParent = determineFilingStatus({
      ...base,
      hasQPCandidate: false,
      hasParentException: true,
      qpParentHomeCostPassed: true,
      qpGrossIncomeOverLimit: false,
      qpYouProvidedOverHalfSupport: true,
    });
    expect(exceptionParent.primary).toBe('hoh');
  });
});

// ---- Home cost test ----

describe('home cost test', () => {
  const hohBase: FilingStatusInputs = {
    ...base,
    hasQPCandidate: true,
    qpRelationshipType: 'qc-eligible',
    qpLivedMoreThanHalfYear: true,
    qpAgeBranch: 'under-19',
    qpProvidedOwnSupport: false,
  };

  it('qualifies with "most"', () => {
    expect(determineFilingStatus({ ...hohBase, homeCostTier: 'most' }).primary).toBe('hoh');
  });

  it('fails with "split"', () => {
    const result = determineFilingStatus({ ...hohBase, homeCostTier: 'split' });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('home-costs');
  });

  it('fails with "they-paid"', () => {
    const result = determineFilingStatus({ ...hohBase, homeCostTier: 'they-paid' });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('home-costs');
  });
});

// ---- Single ----

describe('Single', () => {
  it('returns Single when never married and no qualifying person', () => {
    const result = determineFilingStatus({ ...base, hasQPCandidate: false });
    expect(result.primary).toBe('single');
    expect(result.hoh.reason).toBe('no-qualifying-person');
    expect(result.single).toBe(true);
  });
});

// ---- Divorced / Legally separated ----

describe('divorced and legally-separated', () => {
  it('divorced with no QP → Single (not MFS)', () => {
    const result = determineFilingStatus({ ...base, maritalStatus: 'divorced', hasQPCandidate: false });
    expect(result.primary).toBe('single');
    expect(result.mfs).toBeUndefined();
  });

  it('divorced with qualifying person → HOH', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'divorced',
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('hoh');
  });

  it('legally-separated with no QP → Single (not MFS)', () => {
    const result = determineFilingStatus({ ...base, maritalStatus: 'legally-separated', hasQPCandidate: false });
    expect(result.primary).toBe('single');
  });

  it('legally-separated with qualifying person → HOH', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'legally-separated',
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.primary).toBe('hoh');
  });
});

// ---- eligible list ----

describe('eligible list', () => {
  it('non-married HOH: eligible contains hoh and single', () => {
    const result = determineFilingStatus({
      ...base,
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.eligible).toEqual(['hoh', 'single']);
  });

  it('married together: eligible contains mfj and mfs', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: true,
    });
    expect(result.eligible).toEqual(['mfj', 'mfs']);
  });

  it('considered unmarried + HOH: eligible is hoh and mfs; mfj available separately', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'married-spouse-alive',
      legallySeparated: false,
      spouseInHomeLast6Months: false,
      hasQPCandidate: true,
      qpRelationshipType: 'qc-eligible',
      qpLivedMoreThanHalfYear: true,
      qpAgeBranch: 'under-19',
      qpProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.eligible).toEqual(['hoh', 'mfs']);
    expect(result.mfj).toBe(true);
  });

  it('QSS qualifies: eligible contains qss, hoh, and single', () => {
    const result = determineFilingStatus({
      ...base,
      maritalStatus: 'spouse-died-prior-year',
      inQSSWindow: true,
      filedMFJYearOfDeath: true,
      qssChildLivedAllYear: true,
      qssChildAgeBranch: 'under-19',
      qssChildProvidedOwnSupport: false,
      homeCostTier: 'all',
    });
    expect(result.eligible).toEqual(['qss', 'hoh', 'single']);
  });
});
