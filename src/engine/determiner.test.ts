import { describe, it, expect } from 'vitest';
import {
  evaluateQC,
  evaluateQR,
  determineFinalResult,
  type QCInputs,
  type QRInputs,
} from './determiner';

// ---- Fixtures ----

const qcPass: QCInputs = {
  relationship: 'child',
  ageBranch: 'under-19',
  livedWithTaxpayer: true,
  form8332Present: false,
  support: { tier: 'all' },
  filedJointReturn: false,
  filedOnlyForRefund: false,
};

const qrPass: QRInputs = {
  relationship: 'parent',
  livedFullYear: false,
  grossIncome: 3000,
  grossIncomeLimit: 5050,
  support: { tier: 'all' },
  filedJointReturn: false,
  filedOnlyForRefund: false,
};

const qrFail: QRInputs = {
  ...qrPass,
  relationship: 'none',
};

// ---- QC tests ----

describe('evaluateQC', () => {
  it('passes when all tests pass', () => {
    expect(evaluateQC(qcPass).passed).toBe(true);
  });

  it('fails relationship test', () => {
    const result = evaluateQC({ ...qcPass, relationship: 'none' });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('relationship');
  });

  it('fails age test', () => {
    const result = evaluateQC({ ...qcPass, ageBranch: 'none' });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('age');
  });

  it('passes residency via Form 8332 when not living with taxpayer', () => {
    const result = evaluateQC({
      ...qcPass,
      livedWithTaxpayer: false,
      form8332Present: true,
    });
    expect(result.passed).toBe(true);
  });

  it('fails residency when not living with taxpayer and no Form 8332', () => {
    const result = evaluateQC({
      ...qcPass,
      livedWithTaxpayer: false,
      form8332Present: false,
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('residency');
  });

  it('fails support when subject supports themselves', () => {
    const result = evaluateQC({ ...qcPass, support: { tier: 'self' } });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('support');
  });

  it('fails support when subject partially self-supports (self-partial)', () => {
    const result = evaluateQC({ ...qcPass, support: { tier: 'self-partial' } });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('support');
  });

  it('passes support via percentage entry when subject provides ≤50%', () => {
    const result = evaluateQC({
      ...qcPass,
      support: { tier: 'unclear', taxpayerPct: 60, subjectPct: 10 },
    });
    expect(result.passed).toBe(true);
  });

  it('fails support via percentage entry when subject provides >50%', () => {
    const result = evaluateQC({
      ...qcPass,
      support: { tier: 'unclear', taxpayerPct: 20, subjectPct: 60 },
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('support');
  });

  it('fails joint return test', () => {
    const result = evaluateQC({
      ...qcPass,
      filedJointReturn: true,
      filedOnlyForRefund: false,
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('joint-return');
  });

  it('passes joint return test when filed only for refund', () => {
    const result = evaluateQC({
      ...qcPass,
      filedJointReturn: true,
      filedOnlyForRefund: true,
    });
    expect(result.passed).toBe(true);
  });

  it('passes all three age branches', () => {
    expect(evaluateQC({ ...qcPass, ageBranch: 'under-19' }).passed).toBe(true);
    expect(evaluateQC({ ...qcPass, ageBranch: 'under-24-student' }).passed).toBe(true);
    expect(evaluateQC({ ...qcPass, ageBranch: 'disabled' }).passed).toBe(true);
  });
});

// ---- QR tests ----

describe('evaluateQR', () => {
  it('passes when all tests pass', () => {
    expect(evaluateQR(qrPass).passed).toBe(true);
  });

  it('fails relationship test', () => {
    expect(evaluateQR({ ...qrPass, relationship: 'none' }).passed).toBe(false);
  });

  it('fails member-of-household when not full year', () => {
    const result = evaluateQR({
      ...qrPass,
      relationship: 'member-of-household',
      livedFullYear: false,
    });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(false);
  });

  it('passes member-of-household when full year', () => {
    const result = evaluateQR({
      ...qrPass,
      relationship: 'member-of-household',
      livedFullYear: true,
    });
    expect(result.passed).toBe(true);
  });

  it('fails gross income test when at or above limit', () => {
    expect(evaluateQR({ ...qrPass, grossIncome: 5050 }).passed).toBe(false);
    expect(evaluateQR({ ...qrPass, grossIncome: 9999 }).passed).toBe(false);
  });

  it('passes gross income test when below limit', () => {
    expect(evaluateQR({ ...qrPass, grossIncome: 5049 }).passed).toBe(true);
  });

  it('returns msaSituation when taxpayer >10% and subject provides <50% (A3)', () => {
    const result = evaluateQR({
      ...qrPass,
      support: { tier: 'a3', taxpayerPct: 20, subjectPct: 30 },
    });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(true);
  });

  it('fails support-taxpayer when taxpayer contributes 10% or less (A3)', () => {
    const result = evaluateQR({
      ...qrPass,
      support: { tier: 'a3', taxpayerPct: 5, subjectPct: 30 },
    });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(false);
    expect(result.failReason).toBe('support-taxpayer');
  });

  it('fails support-subject when subject provides >50% (A3)', () => {
    const result = evaluateQR({
      ...qrPass,
      support: { tier: 'a3', taxpayerPct: 20, subjectPct: 60 },
    });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(false);
    expect(result.failReason).toBe('support-subject');
  });

  it('fails support when subject supports themselves', () => {
    const result = evaluateQR({ ...qrPass, support: { tier: 'self' } });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(false);
  });
});

// ---- determineFinalResult tests ----

describe('determineFinalResult', () => {
  it('returns qc when QC passes', () => {
    const result = determineFinalResult(qcPass, qrFail);
    expect(result.type).toBe('qc');
    expect(result.showCompetingClaimerCallout).toBe(false);
  });

  it('returns qr when QC fails and QR passes', () => {
    const failingQC: QCInputs = { ...qcPass, relationship: 'none' };
    const result = determineFinalResult(failingQC, qrPass);
    expect(result.type).toBe('qr');
    // qrPass uses 'parent' which is not QC-eligible, so no competing-claimer callout
    expect(result.showCompetingClaimerCallout).toBe(false);
  });

  it('returns neither when both fail', () => {
    const failingQC: QCInputs = { ...qcPass, relationship: 'none' };
    const result = determineFinalResult(failingQC, qrFail);
    expect(result.type).toBe('neither');
  });

  it('returns msa when QC fails and QR support qualifies for MSA (A3)', () => {
    const failingQC: QCInputs = { ...qcPass, relationship: 'none' };
    const msaQR: QRInputs = { ...qrPass, support: { tier: 'a3', taxpayerPct: 20, subjectPct: 30 } };
    const result = determineFinalResult(failingQC, msaQR);
    expect(result.type).toBe('msa');
  });

  it('suppresses competing-claimer callout when QC failed for age only', () => {
    const ageFail: QCInputs = { ...qcPass, ageBranch: 'none' };
    const result = determineFinalResult(ageFail, qrFail);
    expect(result.showCompetingClaimerCallout).toBe(false);
  });

  it('shows competing-claimer callout when QC failed for residency and subject is QC-eligible', () => {
    const residencyFail: QCInputs = {
      ...qcPass,
      livedWithTaxpayer: false,
      form8332Present: false,
    };
    const qrWithQCRel: QRInputs = { ...qrFail, relationship: 'sibling' };
    const result = determineFinalResult(residencyFail, qrWithQCRel);
    expect(result.showCompetingClaimerCallout).toBe(true);
  });

  // B1 fix: callout must not fire for joint-return or support failures — those
  // disqualify the subject as a QC for ALL potential claimers, not just this one.
  it('suppresses competing-claimer callout when QC failed for joint-return', () => {
    const jointReturnFail: QCInputs = {
      ...qcPass,
      filedJointReturn: true,
      filedOnlyForRefund: false,
    };
    const qrWithQCRel: QRInputs = { ...qrFail, relationship: 'sibling' };
    const result = determineFinalResult(jointReturnFail, qrWithQCRel);
    expect(result.showCompetingClaimerCallout).toBe(false);
  });

  it('suppresses competing-claimer callout when QC failed for support (subject self-supports)', () => {
    const supportFail: QCInputs = { ...qcPass, support: { tier: 'self' } };
    const qrWithQCRel: QRInputs = { ...qrFail, relationship: 'sibling' };
    const result = determineFinalResult(supportFail, qrWithQCRel);
    expect(result.showCompetingClaimerCallout).toBe(false);
  });
});

// B2 fix: MSA ambiguous when othersPct >= 50
describe('evaluateQR MSA ambiguous', () => {
  const base: QRInputs = {
    relationship: 'parent',
    livedFullYear: false,
    grossIncome: 3000,
    grossIncomeLimit: 5050,
    filedJointReturn: false,
    filedOnlyForRefund: false,
    support: { tier: 'all' },
  };

  it('returns msaAmbiguous when othersPct >= 50 (taxpayer 30%, subject 10%, others 60%)', () => {
    const result = evaluateQR({
      ...base,
      support: { tier: 'a3', taxpayerPct: 30, subjectPct: 10 },
    });
    expect(result.msaSituation).toBe(true);
    expect(result.msaAmbiguous).toBe(true);
  });

  it('returns msaAmbiguous when othersPct exactly 50 (taxpayer 30%, subject 20%, others 50%)', () => {
    const result = evaluateQR({
      ...base,
      support: { tier: 'a3', taxpayerPct: 30, subjectPct: 20 },
    });
    expect(result.msaSituation).toBe(true);
    expect(result.msaAmbiguous).toBe(true);
  });

  it('returns standard MSA (not ambiguous) when othersPct < 50 (taxpayer 40%, subject 10%, others 50% - boundary)', () => {
    // othersPct = 100 - 40 - 10 = 50 — this triggers ambiguous, so pick 49%
    const result = evaluateQR({
      ...base,
      support: { tier: 'a3', taxpayerPct: 40, subjectPct: 11 },
    });
    // othersPct = 49 < 50 → standard MSA
    expect(result.msaSituation).toBe(true);
    expect(result.msaAmbiguous).toBeUndefined();
  });

  it('returns standard MSA when taxpayer provides 20%, subject 30%, others 50%', () => {
    // othersPct = 50, triggers ambiguous
    // Use case where others is clearly < 50
    const result = evaluateQR({
      ...base,
      support: { tier: 'a3', taxpayerPct: 25, subjectPct: 30 },
    });
    // othersPct = 45 < 50 → standard MSA
    expect(result.msaSituation).toBe(true);
    expect(result.msaAmbiguous).toBeUndefined();
  });
});
