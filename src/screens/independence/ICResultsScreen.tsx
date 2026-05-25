import { useState } from 'react';
import { Disclaimer } from '../../components/Disclaimer';
import { WizardShell } from '../../components/WizardShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { determineFinalResult, evaluateQC, evaluateQR, toQCRelationship } from '../../engine/determiner';
import type { QRResult } from '../../engine/determiner';
import { getThresholds } from '../../engine/taxYear';
import { copy } from './copy';

export function ICResultsScreen({ onRestart }: { onRestart: () => void }) {
  const { state, back, partialRestart } = useIndependenceCheck();
  const [showDetails, setShowDetails] = useState(false);

  // ---- Early exits ----

  const isNonQualifyingAlien = state.citizenshipQualifies === false;
  const isP1SupportExit =
    state.p1ProvidedOwnSupport === 'more-than-half' ||
    (state.p1ProvidedOwnSupport === 'unsure' && (state.p1SelfSupportPct ?? 0) > 50);
  const isP1MFJExit =
    state.p1FiledMFJ === true && state.p1FiledOnlyForRefund === false;
  const isHouseholdEmployeeExit = state.claimerIsHouseholdEmployee === true;
  const isNoRelationshipExit = state.claimerRelationship === 'none';

  const r = copy.icResults;

  const toggle = (
    <button
      className="details-toggle"
      onClick={() => setShowDetails((v) => !v)}
      aria-expanded={showDetails}
    >
      {showDetails ? r.detailsToggle.hide : r.detailsToggle.show}
    </button>
  );

  if (isNonQualifyingAlien) {
    return (
      <WizardShell title={r.screenTitle} subtitle={r.subtitle(state.taxYear)}>
        <div className="result-summary result-fail">
          <h2>{r.earlyExits.nonQualifyingAlien.heading}</h2>
          <p>{r.earlyExits.nonQualifyingAlien.body}</p>
        </div>
        {toggle}
        {showDetails && (
          <div className="determination-details">
            <p className="details-intro">{r.detailsIntro}</p>
            <section className="result-section">
              <h3>{r.sections.eligibility}</h3>
              <TestRow
                label={r.testRows.citizenship.label}
                passed={false}
                skipped={false}
                failText={r.testRows.citizenship.failText}
              />
              <TestRow label={r.testRows.jointReturn.label} passed={false} skipped={true} />
            </section>
          </div>
        )}
        <div className="button-group">
          <button className="back-btn" onClick={back}>{copy.shared.back}</button>
          <button onClick={onRestart}>{copy.shared.startOver}</button>
        </div>
      <Disclaimer />
      </WizardShell>
    );
  }

  if (isP1SupportExit) {
    return (
      <WizardShell title={r.screenTitle} subtitle={r.subtitle(state.taxYear)}>
        <div className="result-summary result-fail">
          <h2>{r.earlyExits.p1Support.heading}</h2>
          <p>{r.earlyExits.p1Support.body(state.taxYear)}</p>
        </div>
        {toggle}
        {showDetails && (
          <div className="determination-details">
            <p className="details-intro">{r.detailsIntro}</p>
            <section className="result-section">
              <h3>{r.sections.eligibility}</h3>
              <TestRow
                label={r.testRows.citizenship.label}
                passed={true}
                skipped={false}
                passText={r.testRows.citizenship.passText}
              />
              <TestRow
                label={r.testRows.jointReturn.label}
                passed={!(state.p1FiledMFJ === true && state.p1FiledOnlyForRefund === false)}
                skipped={state.p1FiledMFJ === null}
                passText={r.testRows.jointReturn.passText}
                failText={r.testRows.jointReturn.failText}
              />
            </section>
            <section className="result-section">
              <h3>{r.sections.qualifyingChild}</h3>
              <TestRow label={r.testRows.qcRelationship.label} passed={false} skipped={true} />
              <TestRow label={r.testRows.qcAge.label}          passed={false} skipped={true} />
              <TestRow label={r.testRows.qcResidency.label}    passed={false} skipped={true} />
              <TestRow
                label={r.testRows.qcSupport.label}
                passed={false}
                skipped={false}
                failText={r.testRows.qcSupport.failText}
              />
            </section>
            <section className="result-section">
              <h3>{r.sections.qualifyingRel}</h3>
              <TestRow label={r.testRows.qrRelHH.label}       passed={false} skipped={true} />
              <TestRow label={r.testRows.qrGrossIncome.label} passed={false} skipped={true} />
              <TestRow
                label={r.testRows.qrSupport.label}
                passed={false}
                skipped={false}
                failText={r.testRows.qcSupport.failText}
              />
            </section>
          </div>
        )}
        <div className="button-group">
          <button className="back-btn" onClick={back}>{copy.shared.back}</button>
          <button onClick={onRestart}>{copy.shared.startOver}</button>
        </div>
      <Disclaimer />
      </WizardShell>
    );
  }

  if (isP1MFJExit) {
    return (
      <WizardShell title={r.screenTitle} subtitle={r.subtitle(state.taxYear)}>
        <div className="result-summary result-fail">
          <h2>{r.earlyExits.p1Mfj.heading}</h2>
          <p>{r.earlyExits.p1Mfj.body(state.taxYear)}</p>
        </div>
        {toggle}
        {showDetails && (
          <div className="determination-details">
            <p className="details-intro">{r.detailsIntro}</p>
            <section className="result-section">
              <h3>{r.sections.eligibility}</h3>
              <TestRow
                label={r.testRows.citizenship.label}
                passed={true}
                skipped={false}
                passText={r.testRows.citizenship.passText}
              />
              <TestRow
                label={r.testRows.jointReturn.label}
                passed={false}
                skipped={false}
                failText={r.testRows.jointReturn.failText}
              />
            </section>
          </div>
        )}
        <div className="button-group">
          <button className="back-btn" onClick={back}>{copy.shared.back}</button>
          <button onClick={onRestart}>{copy.shared.startOver}</button>
        </div>
      <Disclaimer />
      </WizardShell>
    );
  }

  if (isHouseholdEmployeeExit) {
    // By this point citizenship, self-support, and joint return all passed.
    // p1FiledMFJ is never null here (was answered before claimer-relationship).
    const hhJointReturnPassed = !(state.p1FiledMFJ === true && state.p1FiledOnlyForRefund === false);
    return (
      <WizardShell title={r.screenTitle} subtitle={r.subtitle(state.taxYear)}>
        <div className="result-summary result-fail">
          <h2>{r.earlyExits.householdEmployee.heading}</h2>
          <p>{r.earlyExits.householdEmployee.body}</p>
        </div>
        <div className="callout callout-advisory">
          <strong>{r.earlyExits.householdEmployee.noteHeading}</strong>
          <p>{r.earlyExits.householdEmployee.noteBody}</p>
        </div>
        {toggle}
        {showDetails && (
          <div className="determination-details">
            <p className="details-intro">{r.detailsIntro}</p>
            <section className="result-section">
              <h3>{r.sections.eligibility}</h3>
              <TestRow
                label={r.testRows.citizenship.label}
                passed={true}
                skipped={false}
                passText={r.testRows.citizenship.passText}
              />
              <TestRow
                label={r.testRows.jointReturn.label}
                passed={hhJointReturnPassed}
                skipped={false}
                passText={r.testRows.jointReturn.passText}
                failText={r.testRows.jointReturn.failText}
              />
              <TestRow
                label={r.testRows.householdEmployee.label}
                passed={false}
                skipped={false}
                failText={r.testRows.householdEmployee.failText}
              />
            </section>
          </div>
        )}
        <div className="button-group">
          <button className="back-btn" onClick={back}>{copy.shared.back}</button>
          <button className="secondary" onClick={partialRestart}>{copy.shared.tryAgain}</button>
          <button onClick={onRestart}>{copy.shared.startOver}</button>
        </div>
      <Disclaimer />
      </WizardShell>
    );
  }

  if (isNoRelationshipExit) {
    const nrJointReturnPassed = !(state.p1FiledMFJ === true && state.p1FiledOnlyForRefund === false);
    return (
      <WizardShell title={r.screenTitle} subtitle={r.subtitle(state.taxYear)}>
        <div className="result-summary result-fail">
          <h2>{r.earlyExits.noRelationship.heading}</h2>
          <p>{r.earlyExits.noRelationship.body}</p>
        </div>
        {toggle}
        {showDetails && (
          <div className="determination-details">
            <p className="details-intro">{r.detailsIntro}</p>
            <section className="result-section">
              <h3>{r.sections.eligibility}</h3>
              <TestRow
                label={r.testRows.citizenship.label}
                passed={true}
                skipped={false}
                passText={r.testRows.citizenship.passText}
              />
              <TestRow
                label={r.testRows.jointReturn.label}
                passed={nrJointReturnPassed}
                skipped={false}
                passText={r.testRows.jointReturn.passText}
                failText={r.testRows.jointReturn.failText}
              />
              <TestRow
                label={r.testRows.qrRelHH.label}
                passed={false}
                skipped={false}
                failText={r.testRows.qrRelHH.failTextRel}
              />
            </section>
          </div>
        )}
        <OneClaimerAdvisory />
        <div className="button-group">
          <button className="back-btn" onClick={back}>{copy.shared.back}</button>
          <button className="secondary" onClick={partialRestart}>{copy.shared.tryAgain}</button>
          <button onClick={onRestart}>{copy.shared.startOver}</button>
        </div>
      <Disclaimer />
      </WizardShell>
    );
  }

  // ---- Phase 2 engine evaluation ----

  const { grossIncomeLimit } = getThresholds(state.taxYear);

  const filedJointReturn = state.p1FiledMFJ ?? false;
  const filedOnlyForRefund = state.p1FiledOnlyForRefund ?? false;

  const qcInputs = {
    relationship: toQCRelationship(state.claimerRelationship ?? 'none'),
    ageBranch: state.userAgeBranch ?? 'none',
    livedWithTaxpayer:
      state.qcResidencyAnswer === 'yes' ||
      state.custodyType === 'custodial' ||
      (state.custodyType === 'shared' && state.parentAGIComparison === 'claimer-higher'),
    form8332Present: state.qcCustodyAuth === 'court-order' || state.qcCustodyAuth === 'form8332',
    // QC support always passes: Phase 1 established user provides ≤50% of own support
    support: { tier: 'most' as const },
    filedJointReturn,
    filedOnlyForRefund,
  };

  const qrInputs = {
    relationship: state.claimerRelationship ?? 'none',
    livedFullYear: state.qrLivedFullYear ?? false,
    grossIncome: state.qrGrossIncome ?? 0,
    grossIncomeLimit,
    support: {
      tier: state.qrSupportTier ?? 'self',
      taxpayerPct: state.qrSupportClaimerPct ?? undefined,
      subjectPct: state.qrSupportUserPct ?? undefined,
    },
    filedJointReturn,
    filedOnlyForRefund,
  } as const;

  const qcResult = evaluateQC(qcInputs);
  const qrResult = qcResult.passed ? undefined : evaluateQR(qrInputs);
  const final = determineFinalResult(qcInputs, qrInputs);

  const jointReturnFailed = filedJointReturn && !filedOnlyForRefund;
  const hhEmployeePassed = state.claimerIsHouseholdEmployee !== true;

  let summaryType: string = final.type;
  if (final.type === 'neither') {
    if (jointReturnFailed) {
      summaryType = 'neither-2a';
    } else if (!hhEmployeePassed) {
      summaryType = 'neither-2b';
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

  const primaryReason = getPrimaryReason(summaryType, qrResult, jointReturnFailed, !hhEmployeePassed);

  return (
    <WizardShell title={r.screenTitle} subtitle={r.subtitle(state.taxYear)}>
      <ResultSummary type={summaryType} primaryReason={primaryReason} />

      {final.showCompetingClaimerCallout && (
        <div className="callout">
          <strong>IMPORTANT:</strong> {r.competingClaimerNote}
        </div>
      )}

      {toggle}

      {showDetails && (
        <div className="determination-details">
          <p className="details-intro">{r.detailsIntro}</p>

          <section className="result-section">
            <h3>{r.sections.eligibility}</h3>
            <TestRow
              label={r.testRows.citizenship.label}
              passed={true}
              skipped={false}
              passText={r.testRows.citizenship.passText}
            />
            <TestRow
              label={r.testRows.jointReturn.label}
              passed={!jointReturnFailed}
              skipped={false}
              passText={r.testRows.jointReturn.passText}
              failText={r.testRows.jointReturn.failText}
            />
            {state.claimerRelationship === 'member-of-household' && (
              <TestRow
                label={r.testRows.householdEmployee.label}
                passed={hhEmployeePassed}
                skipped={false}
                passText={r.testRows.householdEmployee.passText}
                failText={r.testRows.householdEmployee.failText}
              />
            )}
          </section>

          <section className="result-section">
            <h3>{r.sections.qualifyingChild}</h3>
            <TestRow
              label={r.testRows.qcRelationship.label}
              passed={qcResult.failReason !== 'relationship'}
              skipped={false}
              passText={r.testRows.qcRelationship.passText}
              failText={r.testRows.qcRelationship.failText}
            />
            <TestRow
              label={r.testRows.qcAge.label}
              passed={qcResult.failReason !== 'age'}
              skipped={qcResult.failReason === 'relationship'}
              passText={r.testRows.qcAge.passText}
              failText={r.testRows.qcAge.failText}
            />
            <TestRow
              label={r.testRows.qcResidency.label}
              passed={qcResult.failReason !== 'residency'}
              skipped={qcResult.failReason === 'relationship' || qcResult.failReason === 'age'}
              passText={
                !qcInputs.livedWithTaxpayer && qcInputs.form8332Present
                  ? r.testRows.qcResidency.passTextException
                  : r.testRows.qcResidency.passText
              }
              failText={r.testRows.qcResidency.failText}
            />
            <TestRow
              label={r.testRows.qcSupport.label}
              passed={true}
              skipped={!qcResult.passed && qcResult.failReason !== 'support'}
              passText={r.testRows.qcSupport.passText}
            />
          </section>

          {!qcResult.passed && qrResult && (
            <section className="result-section">
              <h3>{r.sections.qualifyingRel}</h3>
              <QRBreakdown
                qrResult={qrResult}
                qrInputs={qrInputs}
                grossIncomeWasAsked={state.qrGrossIncome !== null}
              />
            </section>
          )}
        </div>
      )}

      {state.p1FiledMFJ === true && (
        <div className="callout callout-advisory" style={{ marginTop: '1.5rem' }}>
          <strong>{r.earlyExits.p1Mfj.advisoryHeading}</strong>
          <p>{r.earlyExits.p1Mfj.advisoryBody}</p>
        </div>
      )}

      {final.type === 'msa' && (
        <div className="callout callout-advisory">
          {qrResult?.msaAmbiguous ? (
            <>
              <strong>{r.msaAmbiguousAdvisory.heading}</strong>
              <p>{r.msaAmbiguousAdvisory.body}</p>
            </>
          ) : (
            <>
              <strong>{r.msaAdvisory.heading}</strong>
              <p>{r.msaAdvisory.body}</p>
            </>
          )}
        </div>
      )}

{final.type !== 'qr' && <OneClaimerAdvisory />}
      <div className="button-group">
        <button className="back-btn" onClick={back}>{copy.shared.back}</button>
        <button className="secondary" onClick={partialRestart}>{copy.shared.tryAgain}</button>
        <button onClick={onRestart}>{copy.shared.startOver}</button>
      </div>
      <Disclaimer />
    </WizardShell>
  );
}

function OneClaimerAdvisory() {
  const oc = copy.icResults.oneClaimerAdvisory;
  return (
    <div className="callout callout-advisory" style={{ marginTop: '1.5rem' }}>
      <strong>{oc.heading}</strong>
      <p>{oc.bodyPre}{oc.restartLink}{oc.bodyPost}</p>
    </div>
  );
}

function getPrimaryReason(
  summaryType: string,
  qrResult: QRResult | undefined,
  jointReturnFailed: boolean,
  hhEmployeeFailed: boolean,
): string {
  const pr = copy.icResults.primaryReasons;
  switch (summaryType) {
    case 'qc': return pr.qc;
    case 'qr': return pr.qr;
    case 'msa': return qrResult?.msaAmbiguous ? pr.msaAmbiguous : pr.msa;
    case 'neither-2a': {
      if (jointReturnFailed) return pr['neither-2a'].jointReturn;
      if (qrResult?.failReason === 'support-subject') return pr['neither-2a'].supportSubject;
      if (qrResult?.failReason === 'gross-income') return pr['neither-2a'].grossIncome;
      return pr['neither-2a'].default;
    }
    case 'neither-2b': {
      if (hhEmployeeFailed) return pr['neither-2b'].householdEmployee;
      if (qrResult?.failReason === 'support-taxpayer') return pr['neither-2b'].supportTaxpayer;
      if (qrResult?.failReason === 'household') return pr['neither-2b'].household;
      if (qrResult?.failReason === 'relationship') return pr['neither-2b'].relationship;
      return pr['neither-2b'].default;
    }
    default: return pr.default;
  }
}

function ResultSummary({ type, primaryReason }: { type: string; primaryReason: string }) {
  const h = copy.icResults.resultSummaryHeadings;
  const configs: Record<string, { heading: string; className: string }> = {
    qc:           { heading: h.qc,           className: 'result-pass' },
    qr:           { heading: h.qr,           className: 'result-pass' },
    neither:      { heading: h.neither,      className: 'result-fail' },
    'neither-2a': { heading: h['neither-2a'], className: 'result-fail' },
    'neither-2b': { heading: h['neither-2b'], className: 'result-fail' },
    msa:          { heading: h.msa,           className: 'result-advisory' },
  };
  const config = configs[type] ?? configs.neither;
  return (
    <div className={`result-summary ${config.className}`}>
      <h2>{config.heading}</h2>
      {primaryReason && <p>{primaryReason}</p>}
    </div>
  );
}

function TestRow({
  label, passed, skipped, passText, failText, advisory, advisoryText,
}: {
  label: string; passed: boolean; skipped: boolean;
  passText?: string; failText?: string;
  advisory?: boolean; advisoryText?: string;
}) {
  if (skipped) return (
    <div className="test-row test-skipped">
      <span className="test-row-label">— {label}</span>
      <span className="test-row-detail">{copy.shared.notEvaluated}</span>
    </div>
  );
  if (advisory) return (
    <div className="test-row test-advisory">
      <span className="test-row-label">~ {label}</span>
      {advisoryText && <span className="test-row-detail">{advisoryText}</span>}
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

  const relHHFailed = relFailed || householdFailed;
  const relHHSkipped = isHHMember && grossFailed;

  return (
    <>
      <TestRow
        label={copy.icResults.testRows.qrRelHH.label}
        passed={!relHHFailed}
        skipped={relHHSkipped}
        passText={copy.icResults.testRows.qrRelHH.passText}
        failText={relFailed ? copy.icResults.testRows.qrRelHH.failTextRel : copy.icResults.testRows.qrRelHH.failTextHH}
      />
      <TestRow
        label={copy.icResults.testRows.qrGrossIncome.label}
        passed={!grossFailed}
        skipped={relFailed || !grossIncomeWasAsked}
        passText={copy.icResults.testRows.qrGrossIncome.passText}
        failText={copy.icResults.testRows.qrGrossIncome.failText}
      />
      <TestRow
        label={copy.icResults.testRows.qrSupport.label}
        passed={qrResult.passed}
        advisory={qrResult.msaSituation && !qrResult.passed}
        advisoryText={copy.icResults.testRows.qrSupport.possibleText}
        skipped={!supportReached}
        passText={copy.icResults.testRows.qrSupport.passText}
        failText={copy.icResults.testRows.qrSupport.failText}
      />
    </>
  );
}
