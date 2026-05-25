import { useState } from 'react';
import { Disclaimer } from '../../components/Disclaimer';
import { WizardShell } from '../../components/WizardShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import { determineFinalResult, evaluateQC, evaluateQR, toQCRelationship } from '../../engine/determiner';
import type { QRResult } from '../../engine/determiner';
import { getThresholds } from '../../engine/taxYear';
import { copy } from './copy';

const cr = copy.results;

export function DeterminerResultsScreen({ onRestart }: { onRestart: () => void }) {
  const { state, back, partialRestart } = useDependentDetermination();
  const { grossIncomeLimit } = getThresholds(state.taxYear);
  const [showDetails, setShowDetails] = useState(false);

  const filedJointReturn = state.subjectFiledJointReturn ?? false;
  const filedOnlyForRefund = state.filedOnlyForRefund ?? false;

  // Eligibility checks — use actual state rather than defaulted values to avoid
  // showing "passed" for questions that were never asked
  const taxpayerEligible = !(state.taxpayerIsDependent === true && state.taxpayerFilingOnlyForRefund === false);
  const citizenshipPassed = state.subjectCitizenshipStatus !== 'none';
  const hhEmployeePassed = state.subjectIsHouseholdEmployee !== true;
  const jointReturnAsked = state.subjectIsMarried !== null;
  const jointReturnFailed =
    state.subjectIsMarried === true &&
    state.subjectFiledJointReturn === true &&
    state.filedOnlyForRefund === false;
  const eligibilityPassed = taxpayerEligible && citizenshipPassed && hhEmployeePassed && !jointReturnFailed;

  const qcInputs = {
    relationship: toQCRelationship(state.subjectRelationship ?? 'none'),
    ageBranch: state.ageBranch ?? 'none',
    livedWithTaxpayer:
      state.qcResidencyAnswer === 'yes' ||
      state.custodyType === 'custodial' ||
      (state.custodyType === 'shared' && state.agiComparison === 'i-will'),
    form8332Present: state.qcCustodyAuth !== null && state.qcCustodyAuth !== 'no',
    support: {
      tier: state.qcSupportTier ?? 'self',
      taxpayerPct: state.qcSupportTaxpayerPct ?? undefined,
      subjectPct: state.qcSupportSubjectPct ?? undefined,
    },
    filedJointReturn,
    filedOnlyForRefund,
  } as const;

  // When QC 'unclear' fails (subject >50%), reuse those percentages for QR — no re-ask
  const qcUnclearFailed =
    state.qcSupportTier === 'unclear' &&
    state.qcSupportSubjectPct !== null &&
    state.qcSupportSubjectPct > 50;

  const qrSupport = qcUnclearFailed
    ? ({
        tier: 'a3',
        taxpayerPct: state.qcSupportTaxpayerPct ?? undefined,
        subjectPct: state.qcSupportSubjectPct ?? undefined,
      } as const)
    : ({
        tier: state.qrSupportTier ?? 'self',
        taxpayerPct: state.qrSupportTaxpayerPct ?? undefined,
        subjectPct: state.qrSupportSubjectPct ?? undefined,
      } as const);

  const qrInputs = {
    relationship: state.subjectRelationship ?? 'none',
    livedFullYear: state.qrLivedFullYear ?? false,
    grossIncome: state.qrGrossIncome ?? 0,
    grossIncomeLimit,
    support: qrSupport,
    filedJointReturn,
    filedOnlyForRefund,
  } as const;

  const qcResult = evaluateQC(qcInputs);
  const qrResult = qcResult.passed ? undefined : evaluateQR(qrInputs);
  const final = determineFinalResult(qcInputs, qrInputs);

  // Map to a display-level outcome including 2a / 2b distinctions
  let summaryType: string = final.type;
  if (final.type === 'neither') {
    if (!taxpayerEligible) {
      summaryType = 'outcome-3';
    } else if (!citizenshipPassed) {
      summaryType = 'neither-2a';
    } else if (!hhEmployeePassed) {
      summaryType = 'neither-2b';
    } else if (jointReturnFailed) {
      summaryType = 'neither-2a';
    } else if (
      qrResult?.failReason === 'support-subject' ||
      qrResult?.failReason === 'gross-income'
    ) {
      summaryType = 'neither-2a';
    } else if (
      qrResult?.failReason === 'support-taxpayer' ||
      qrResult?.failReason === 'household' ||
      qrResult?.failReason === 'relationship'
    ) {
      summaryType = 'neither-2b';
    }
  }

  const primaryReason = getPrimaryReason(summaryType, qrResult, jointReturnFailed, !citizenshipPassed, !hhEmployeePassed);

  return (
    <WizardShell title={cr.title} subtitle={cr.subtitle(state.taxYear)}>
      <ResultSummary type={summaryType} primaryReason={primaryReason} />

      {final.showCompetingClaimerCallout && (
        <div className="callout">
          <strong>IMPORTANT:</strong> {cr.competingClaimerCallout}
        </div>
      )}

      {(final.type === 'qc' || final.type === 'qr') && state.custodyType === 'non-custodial' && (
        <div className="callout callout-advisory">
          <strong>{cr.nonCustodialResultCallout.heading}</strong>
          <p>This determination allows for claiming:</p>
          <ul>
            {cr.nonCustodialResultCallout.allows.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>This determination does <em>not</em> allow for claiming:</p>
          <ul>
            {cr.nonCustodialResultCallout.doesNotAllow.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <button
        className="details-toggle"
        onClick={() => setShowDetails((v) => !v)}
        aria-expanded={showDetails}
      >
        {showDetails ? cr.detailsToggle.hide : cr.detailsToggle.show}
      </button>

      {showDetails && (
        <div className="determination-details">
          <p className="details-intro">{cr.detailsIntro}</p>

          <section className="result-section">
            <h3>{cr.sectionHeadings.eligibility}</h3>
            <TestRow
              label={cr.testRows.dependentTaxpayer.label}
              passed={taxpayerEligible}
              skipped={false}
              passText={cr.testRows.dependentTaxpayer.passText}
              failText={cr.testRows.dependentTaxpayer.failText}
            />
            <TestRow
              label={cr.testRows.citizenship.label}
              passed={citizenshipPassed}
              skipped={state.subjectCitizenshipStatus === null}
              passText={cr.testRows.citizenship.passText}
              failText={cr.testRows.citizenship.failText}
            />
            {state.subjectRelationship === 'member-of-household' && (
              <TestRow
                label={cr.testRows.householdEmployee.label}
                passed={hhEmployeePassed}
                skipped={false}
                passText={cr.testRows.householdEmployee.passText}
                failText={cr.testRows.householdEmployee.failText}
              />
            )}
            <TestRow
              label={cr.testRows.jointReturn.label}
              passed={!jointReturnFailed}
              skipped={!jointReturnAsked}
              passText={cr.testRows.jointReturn.passText}
              failText={cr.testRows.jointReturn.failText}
            />
          </section>

          {eligibilityPassed && (
            <section className="result-section">
              <h3>{cr.sectionHeadings.qualifyingChild}</h3>
              <TestRow
                label={cr.testRows.qcRelationship.label}
                passed={qcResult.failReason !== 'relationship'}
                skipped={false}
                passText={cr.testRows.qcRelationship.passText}
                failText={cr.testRows.qcRelationship.failText}
              />
              <TestRow
                label={cr.testRows.qcAge.label}
                passed={qcResult.failReason !== 'age'}
                skipped={qcResult.failReason === 'relationship'}
                passText={cr.testRows.qcAge.passText}
                failText={cr.testRows.qcAge.failText}
              />
              <TestRow
                label={cr.testRows.qcResidency.label}
                passed={qcResult.failReason !== 'residency'}
                skipped={qcResult.failReason === 'relationship' || qcResult.failReason === 'age'}
                passText={
                  !qcInputs.livedWithTaxpayer && qcInputs.form8332Present
                    ? cr.testRows.qcResidency.passTextException
                    : cr.testRows.qcResidency.passText
                }
                failText={cr.testRows.qcResidency.failText}
              />
              <TestRow
                label={cr.testRows.qcSupport.label}
                passed={qcResult.failReason !== 'support'}
                skipped={!qcResult.passed && qcResult.failReason !== 'support'}
                passText={cr.testRows.qcSupport.passText}
                failText={cr.testRows.qcSupport.failText}
              />
            </section>
          )}

          {eligibilityPassed && !qcResult.passed && qrResult && (
            <section className="result-section">
              <h3>{cr.sectionHeadings.qualifyingRel}</h3>
              <QRBreakdown qrResult={qrResult} qrInputs={qrInputs} grossIncomeWasAsked={state.qrGrossIncome !== null} />
            </section>
          )}
        </div>
      )}

      {final.type === 'msa' && (
        <div className="callout callout-advisory">
          {qrResult?.msaAmbiguous ? (
            <>
              <strong>{cr.msaAmbiguousAdvisory.heading}</strong>
              <p>{cr.msaAmbiguousAdvisory.body}</p>
            </>
          ) : (
            <>
              <strong>{cr.msaAdvisory.heading}</strong>
              <p>{cr.msaAdvisory.body}</p>
            </>
          )}
        </div>
      )}

      <div className="button-group">
        <button className="back-btn" onClick={back}>{cr.back}</button>
        <button className="secondary" onClick={partialRestart}>{cr.tryAgain}</button>
        <button onClick={onRestart}>{cr.startOver}</button>
      </div>
      <Disclaimer />
    </WizardShell>
  );
}

function getPrimaryReason(
  summaryType: string,
  qrResult: QRResult | undefined,
  jointReturnFailed: boolean,
  citizenshipFailed: boolean,
  hhEmployeeFailed: boolean,
): string {
  const pr = cr.primaryReasons;
  switch (summaryType) {
    case 'qc':       return pr.qc;
    case 'qr':       return pr.qr;
    case 'msa':      return qrResult?.msaAmbiguous ? pr.msaAmbiguous : pr.msa;
    case 'outcome-3': return pr['outcome-3'];
    case 'neither-2a': {
      const r = pr['neither-2a'];
      if (citizenshipFailed)                      return r.citizenshipFailed;
      if (jointReturnFailed)                      return r.jointReturnFailed;
      if (qrResult?.failReason === 'support-subject') return r.supportSubject;
      if (qrResult?.failReason === 'gross-income')    return r.grossIncome;
      return r.default;
    }
    case 'neither-2b': {
      const r = pr['neither-2b'];
      if (hhEmployeeFailed)                           return r.hhEmployee;
      if (qrResult?.failReason === 'support-taxpayer') return r.supportTaxpayer;
      if (qrResult?.failReason === 'household')        return r.household;
      if (qrResult?.failReason === 'relationship')     return r.relationship;
      return r.default;
    }
    default: return pr.default;
  }
}

const RESULT_CLASS: Record<string, string> = {
  qc:           'result-pass',
  qr:           'result-pass',
  neither:      'result-fail',
  'neither-2a': 'result-fail',
  'neither-2b': 'result-fail',
  'outcome-3':  'result-fail',
  msa:          'result-advisory',
};

function ResultSummary({ type, primaryReason }: { type: string; primaryReason: string }) {
  const heading = cr.resultSummaryConfigs[type as keyof typeof cr.resultSummaryConfigs]
    ?? cr.resultSummaryConfigs.neither;
  const className = RESULT_CLASS[type] ?? RESULT_CLASS.neither;
  return (
    <div className={`result-summary ${className}`}>
      <h2>{heading}</h2>
      {primaryReason && <p>{primaryReason}</p>}
    </div>
  );
}

function TestRow({
  label, passed, skipped, passText, failText,
}: {
  label: string; passed: boolean; skipped: boolean; passText?: string; failText?: string;
}) {
  if (skipped) return (
    <div className="test-row test-skipped">
      <span className="test-row-label">— {label}</span>
      <span className="test-row-detail">not evaluated</span>
    </div>
  );
  const text = passed ? passText : failText;
  return (
    <div className={`test-row ${passed ? 'test-pass' : 'test-fail'}`}>
      <span className="test-row-label">{passed ? '✓' : '✗'} {label}</span>
      {text && <span className="test-row-detail">{text}</span>}
    </div>
  );
}

function QRBreakdown({
  qrResult,
  qrInputs,
  grossIncomeWasAsked,
}: {
  qrResult: QRResult;
  qrInputs: Parameters<typeof evaluateQR>[0];
  grossIncomeWasAsked: boolean;
}) {
  const relFailed = qrResult.failReason === 'relationship';
  const grossFailed = qrResult.failReason === 'gross-income';
  const householdFailed = qrResult.failReason === 'household';
  const isHHMember = qrInputs.relationship === 'member-of-household';
  const supportReached = !relFailed && !grossFailed && !householdFailed;

  // For HH-member subjects, the combined Relationship/HH check requires confirming
  // full-year residency. If gross income failed before we got to ask that question,
  // the combined check is "not yet evaluated" rather than passed.
  const relHHFailed = relFailed || householdFailed;
  const relHHSkipped = isHHMember && grossFailed;

  return (
    <>
      <TestRow
        label={cr.testRows.qrRelHH.label}
        passed={!relHHFailed}
        skipped={relHHSkipped}
        passText={cr.testRows.qrRelHH.passText}
        failText={relFailed ? cr.testRows.qrRelHH.failTextRel : cr.testRows.qrRelHH.failTextHH}
      />
      <TestRow
        label={cr.testRows.qrGrossIncome.label}
        passed={!grossFailed}
        skipped={relFailed || !grossIncomeWasAsked}
        passText={cr.testRows.qrGrossIncome.passText}
        failText={cr.testRows.qrGrossIncome.failText}
      />
      <TestRow
        label={cr.testRows.qrSupport.label}
        passed={qrResult.passed || qrResult.msaSituation}
        skipped={!supportReached}
        passText={cr.testRows.qrSupport.passText}
        failText={cr.testRows.qrSupport.failText}
      />
    </>
  );
}
