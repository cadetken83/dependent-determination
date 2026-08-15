import { ExpandableNote } from '../../components/ExpandableNote';
import { Disclaimer } from '../../components/Disclaimer';
import { WizardShell } from '../../components/WizardShell';
import { useFilingStatus, derivedMarriedInputs } from '../../context/FilingStatusContext';
import { determineFilingStatus, toQPRelationshipType } from '../../engine/filingStatus';
import type { FilingStatus, FilingStatusBreakdown } from '../../engine/filingStatus';
import { copy } from './copy';

const cr = copy.results;

const STATUS_CLASS: Record<FilingStatus, string> = {
  qss:    'result-pass',
  mfj:    'result-pass',
  hoh:    'result-pass',
  single: 'result-advisory',
  mfs:    'result-advisory',
};

function EligibleCard({ status, primary, tag }: { status: FilingStatus; primary: boolean; tag?: string }) {
  return (
    <div className={`result-status-card ${STATUS_CLASS[status]} ${primary ? 'result-status-primary' : ''}`}>
      <div className="result-status-header">
        <span className="result-status-name">{cr.statuses[status]}</span>
        {tag && <span className="result-status-tag">{tag}</span>}
      </div>
      <p className="result-status-desc">{cr.summaryLines[status]}</p>
    </div>
  );
}

function IneligibleRow({ label, reason }: { label: string; reason: string }) {
  return (
    <div className="result-ineligible-row">
      <span className="result-ineligible-name">{label}</span>
      <span className="result-ineligible-reason">{reason}</span>
    </div>
  );
}

function buildIneligible(result: FilingStatusBreakdown): { label: string; reason: string }[] {
  const rows: { label: string; reason: string }[] = [];

  if (result.qss && !result.qss.qualifies && result.qss.reason) {
    rows.push({ label: cr.statuses.qss, reason: cr.qssFailureReasons[result.qss.reason] });
  }

  if (!result.hoh.qualifies && result.hoh.reason) {
    rows.push({ label: cr.statuses.hoh, reason: cr.hohFailureReasons[result.hoh.reason] });
  }

  return rows;
}

export function FilingStatusResultsScreen({ onRestart }: { onRestart: () => void }) {
  const { state, back } = useFilingStatus();

  const { legallySeparated, spouseInHomeLast6Months } = derivedMarriedInputs(state);

  const result = determineFilingStatus({
    taxYear: state.taxYear,
    maritalStatus: state.maritalStatus ?? 'never-married',
    legallySeparated,
    spouseInHomeLast6Months,
    inQSSWindow: state.inQSSWindow ?? undefined,
    filedMFJYearOfDeath: state.filedMFJYearOfDeath ?? undefined,
    qssChildLivedAllYear: state.qssChildLivedAllYear ?? undefined,
    qssChildAgeBranch: state.qssChildAgeBranch ?? undefined,
    qssChildProvidedOwnSupport: state.qssChildProvidedOwnSupport ?? undefined,
    hasQPCandidate: state.hasQPCandidate ?? undefined,
    qpRelationshipType: state.qpRelationship !== null ? toQPRelationshipType(state.qpRelationship) : undefined,
    qpLivedMoreThanHalfYear: state.qpLivedMoreThanHalfYear ?? undefined,
    qpAgeBranch: state.qpAgeBranch ?? undefined,
    qpProvidedOwnSupport: state.qpProvidedOwnSupport ?? undefined,
    qpGrossIncomeOverLimit: state.qpGrossIncomeOverLimit ?? undefined,
    qpYouProvidedOverHalfSupport: state.qpYouProvidedOverHalfSupport ?? undefined,
    homeCostTier: state.homeCostTier ?? undefined,
    hasParentException: state.hasParentException ?? undefined,
    qpParentHomeCostPassed: state.qpParentHomeCostPassed ?? undefined,
    spouseIsNRA: state.spouseIsNRA ?? undefined,
  });

  const ineligible = buildIneligible(result);
  const isMarriedHOH    = result.eligible.includes('hoh') && result.mfj === true;
  const isMarriedMFSOnly = !isMarriedHOH && result.primary === 'mfs' && result.mfj === true;

  return (
    <WizardShell title={cr.title} subtitle={cr.subtitle(state.taxYear)}>

      {/* Eligible statuses */}
      {isMarriedHOH ? (
        <div className="fs-result-block">
          <p className="fs-result-intro">{cr.hohMarriedIntro}</p>
          <div className="result-status-list">
            {cr.hohMarriedRanked.map(({ key, tag }) => (
              <EligibleCard key={key} status={key} primary={key === result.primary} tag={tag} />
            ))}
          </div>
        </div>
      ) : isMarriedMFSOnly ? (
        <div className="fs-result-block">
          <p className="fs-result-intro">{cr.mfsMarriedIntro}</p>
          <div className="result-status-list">
            {cr.mfsMarriedRanked.map(({ key, tag }) => (
              <EligibleCard key={key} status={key} primary={key === result.primary} tag={tag} />
            ))}
          </div>
        </div>
      ) : (
        <div className="fs-result-block">
          <h3 className="fs-result-block-label">{cr.sectionEligible}</h3>
          <div className="result-status-list">
            {result.eligible.map(status => (
              <EligibleCard
                key={status}
                status={status}
                primary={status === result.primary}
                tag={status === result.primary && result.eligible.length > 1 ? 'Best option' : undefined}
              />
            ))}
          </div>
        </div>
      )}

      {/* Ineligible statuses */}
      {ineligible.length > 0 && (
        <div className="fs-result-block">
          <h3 className="fs-result-block-label">{cr.sectionIneligible}</h3>
          <div className="result-ineligible-list">
            {ineligible.map(row => (
              <IneligibleRow key={row.label} label={row.label} reason={row.reason} />
            ))}
          </div>
        </div>
      )}

      {/* HOH + married: deeper notes */}
      {isMarriedHOH && (
        <div className="shell-lower">
          <div className="shell-lower-main">
            {cr.hohMarriedNotes.map((n, i) => (
              <ExpandableNote key={i} label={n.label}>
                <p>{n.body}</p>
              </ExpandableNote>
            ))}
          </div>
        </div>
      )}

      {/* MFJ only (no HOH) */}
      {result.primary === 'mfj' && (
        <div className="shell-lower">
          <div className="shell-lower-main">
            {cr.mfjNotes.map((n, i) => (
              <ExpandableNote key={i} label={n.label}>
                <p>{n.body}</p>
              </ExpandableNote>
            ))}
          </div>
        </div>
      )}

      {/* NRA spouse election note */}
      {result.primary === 'mfs' && state.spouseIsNRA && (
        <div className="shell-lower">
          <div className="shell-lower-main">
            <ExpandableNote label={cr.nraMFS.label}>
              <p>{cr.nraMFS.body}</p>
            </ExpandableNote>
          </div>
        </div>
      )}

      {/* DD cross-link when HOH failed on a qualifying person test */}
      {!result.hoh.qualifies && result.hoh.reason && ![
        'married-not-considered-unmarried',
        'home-costs',
        'no-qualifying-person',
      ].includes(result.hoh.reason) && (
        <div className="callout">
          {cr.ddLink}
        </div>
      )}

      <div className="button-group">
        <button className="back-btn" onClick={back}>{cr.backLabel}</button>
        <button onClick={onRestart}>{cr.startOver}</button>
      </div>
      <Disclaimer />
    </WizardShell>
  );
}
