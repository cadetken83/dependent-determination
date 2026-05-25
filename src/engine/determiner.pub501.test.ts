/**
 * Engine tests derived directly from IRS Publication 501 (2025 edition) examples.
 * Every test cites its source section so the conclusion can be verified against the publication.
 * All dollar figures and thresholds are 2025 values ($5,200 gross income limit).
 */

import { describe, it, expect } from 'vitest';
import {
  evaluateQC,
  evaluateQR,
  determineFinalResult,
  type QCInputs,
  type QRInputs,
} from './determiner';
import { getThresholds } from './taxYear';

const { grossIncomeLimit } = getThresholds(2025); // $5,200

// ---- Shared base inputs ----

const baseQC: QCInputs = {
  relationship: 'child',
  ageBranch: 'under-19',
  livedWithTaxpayer: true,
  form8332Present: false,
  support: { tier: 'all' },
  filedJointReturn: false,
  filedOnlyForRefund: false,
};

const baseQR: QRInputs = {
  relationship: 'parent',
  livedFullYear: false,
  grossIncome: 0,
  grossIncomeLimit,
  support: { tier: 'all' },
  filedJointReturn: false,
  filedOnlyForRefund: false,
};

// ---- Joint Return Test (Pub 501 p.14) ----

describe('Joint Return Test — Pub 501 p.14', () => {
  it('Example 1 — 18-year-old files joint return; spouse earned $35,000: QC fails', () => {
    // Child lived with taxpayer all year; child's spouse earned $35,000 in the Armed Forces.
    // The couple files a joint return → joint return test fails.
    const result = evaluateQC({
      ...baseQC,
      filedJointReturn: true,
      filedOnlyForRefund: false,
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('joint-return');
  });

  it('Example 2 — 18-year-old files joint return only to claim refund of withheld tax: exception applies, QC passes', () => {
    // Child and spouse had $800 wages; taxes withheld; no other income.
    // File joint return only to get a refund of withheld taxes → exception applies.
    const result = evaluateQC({
      ...baseQC,
      filedJointReturn: true,
      filedOnlyForRefund: true,
    });
    expect(result.passed).toBe(true);
  });

  it('Example 3 — 18-year-old files joint return to claim American opportunity credit: exception does not apply, QC fails', () => {
    // Same as Example 2 except no taxes withheld; couple files jointly to claim a $124
    // American opportunity credit. Filing reason is the credit, not just a withholding refund
    // → exception does not apply, joint return test fails.
    const result = evaluateQC({
      ...baseQC,
      filedJointReturn: true,
      filedOnlyForRefund: false,
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('joint-return');
  });
});

// ---- Qualifying Child — Age Test (Pub 501 p.18, Not-a-QC examples) ----

describe('Qualifying Child — Age Test (Pub 501 p.18)', () => {
  it('Not-QC Example 1 — 22-year-old full-time student who lives with taxpayer: IS a qualifying child', () => {
    // Child is a student, lives with taxpayer, meets all other QC tests.
    // Conclusion: "This child is your qualifying child."
    const result = evaluateQC({
      ...baseQC,
      ageBranch: 'under-24-student',
    });
    expect(result.passed).toBe(true);
  });

  it('Not-QC Example 3 — 30-year-old child lives with taxpayer: NOT a qualifying child (age fails)', () => {
    // "This child isn't a qualifying child because the age test isn't met."
    const result = evaluateQC({
      ...baseQC,
      ageBranch: 'none',
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('age');
  });
});

// ---- Qualifying Child — Residency Test (Pub 501 p.18) ----

describe('Qualifying Child — Residency Test (Pub 501 p.18)', () => {
  it('Not-QC Example 4 — 13-year-old grandchild lived with taxpayer only 5 months: QC fails residency', () => {
    // "Your grandchild isn't your qualifying child because the residency test isn't met."
    // 5 months is not more than half the year.
    const result = evaluateQC({
      ...baseQC,
      relationship: 'descendant-of-above',
      ageBranch: 'under-19',
      livedWithTaxpayer: false,
    });
    expect(result.passed).toBe(false);
    expect(result.failReason).toBe('residency');
  });
});

// ---- QC → QR Fallthrough (Pub 501 p.18) ----

describe('QC → QR Fallthrough (Pub 501 p.18)', () => {
  it('Not-QC Example 3 — 30-year-old child: QC fails age, QR passes, result is QR; competing-claimer callout suppressed', () => {
    // Age failure suppresses the competing-claimer callout: a 30-year-old cannot be anyone's QC.
    const qcInputs: QCInputs = { ...baseQC, ageBranch: 'none' };
    const qrInputs: QRInputs = { ...baseQR, relationship: 'child' };
    const result = determineFinalResult(qcInputs, qrInputs);
    expect(result.type).toBe('qr');
    expect(result.showCompetingClaimerCallout).toBe(false);
  });

  it('Not-QC Example 4 — 13-year-old grandchild (5 months): QC fails residency, QR passes, competing-claimer callout shown', () => {
    // Grandchild IS QC-eligible (descendant relationship) but didn't meet residency this year →
    // callout is shown because another taxpayer could potentially claim the grandchild.
    const qcInputs: QCInputs = {
      ...baseQC,
      relationship: 'descendant-of-above',
      ageBranch: 'under-19',
      livedWithTaxpayer: false,
    };
    const qrInputs: QRInputs = {
      ...baseQR,
      relationship: 'grandchild',
    };
    const result = determineFinalResult(qcInputs, qrInputs);
    expect(result.type).toBe('qr');
    expect(result.showCompetingClaimerCallout).toBe(true);
  });
});

// ---- Neither QC nor QR (Pub 501 p.1, Head of Household Example 2) ----

describe('Neither QC nor QR (Pub 501 p.1)', () => {
  it('HoH Example 2 — 25-year-old with $6,000 gross income: QC fails age, QR fails gross income → neither', () => {
    // "Child fails the age test for qualifying child status and fails the gross income test
    //  for qualifying relative status."
    const qcInputs: QCInputs = { ...baseQC, ageBranch: 'none' };
    const qrInputs: QRInputs = { ...baseQR, relationship: 'child', grossIncome: 6000 };
    const result = determineFinalResult(qcInputs, qrInputs);
    expect(result.type).toBe('neither');
    expect(result.qcResult.failReason).toBe('age');
    expect(result.qrResult?.failReason).toBe('gross-income');
  });
});

// ---- Qualifying Relative — Support Test (Pub 501 p.20) ----

describe('Qualifying Relative — Support Test (Pub 501 p.20)', () => {
  it('Example 1 — taxpayer provides $4,000 of parent\'s $9,600 total support (41.7%): QR fails support-subject', () => {
    // Parent's own funds: earned income $600 + nontaxable SS $4,800 + tax-exempt interest $200
    // = $5,600 spent for own support (58.3% of $9,600 total).
    // Taxpayer provides $4,000 (41.7%). "You can't claim your parent as a dependent."
    // Gross income for QR test = $600 (only taxable earned income; SS and interest are exempt).
    const result = evaluateQR({
      ...baseQR,
      grossIncome: 600,
      support: { tier: 'a3', taxpayerPct: 42, subjectPct: 58 },
    });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(false);
    expect(result.failReason).toBe('support-subject');
  });

  it('Example 2 — taxpayer provides $2,000; sibling used $2,500 personal loan for tuition (55.6%): QR fails support-subject', () => {
    // "Your sibling takes out a student loan of $2,500 and uses it to pay college tuition.
    //  Your sibling is personally responsible for the loan. You provide $2,000 toward their
    //  total support. You can't claim them as a dependent."
    // Sibling's own (loan for own support) = 55.6%; taxpayer's = 44.4%.
    const result = evaluateQR({
      ...baseQR,
      relationship: 'sibling',
      grossIncome: 0,
      support: { tier: 'a3', taxpayerPct: 44, subjectPct: 56 },
    });
    expect(result.passed).toBe(false);
    expect(result.msaSituation).toBe(false);
    expect(result.failReason).toBe('support-subject');
  });
});

// ---- Multiple Support Agreement (Pub 501 p.21) ----

describe('Multiple Support Agreement (Pub 501 p.21)', () => {
  it('Example 1 — 4 siblings support parent (45%/35%/10%/10%): MSA situation, result is MSA', () => {
    // "Either you or Sam can claim your parent as a dependent" via Form 2120.
    // Parent provides 0% from own funds; taxpayer provides 45% (>10%, <50%).
    const qcInputs: QCInputs = {
      ...baseQC,
      relationship: 'none', // parent is not a QC-eligible relationship
      ageBranch: 'none',
    };
    const qrInputs: QRInputs = {
      ...baseQR,
      support: { tier: 'a3', taxpayerPct: 45, subjectPct: 0 },
    };
    const result = determineFinalResult(qcInputs, qrInputs);
    expect(result.type).toBe('msa');
    expect(result.qrResult?.msaSituation).toBe(true);
    expect(result.showCompetingClaimerCallout).toBe(false);
  });

  it('Example 3 — parent (25% SS / 40% taxpayer / 24% relative / 11% friend): MSA situation', () => {
    // "Either you or the relative can claim your parent as a dependent if the other signs
    //  a statement agreeing not to."
    // Parent receives 25% from own SS (subjectPct); taxpayer provides 40% (>10%, <50%).
    const qcInputs: QCInputs = {
      ...baseQC,
      relationship: 'none',
      ageBranch: 'none',
    };
    const qrInputs: QRInputs = {
      ...baseQR,
      support: { tier: 'a3', taxpayerPct: 40, subjectPct: 25 },
    };
    const result = determineFinalResult(qcInputs, qrInputs);
    expect(result.type).toBe('msa');
    expect(result.qrResult?.msaSituation).toBe(true);
  });
});
