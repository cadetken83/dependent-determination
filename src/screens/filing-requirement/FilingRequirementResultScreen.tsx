import { Disclaimer } from '../../components/Disclaimer';
import { WizardShell } from '../../components/WizardShell';
import { useFilingRequirement, buildEngineInputs } from '../../context/FilingRequirementContext';
import { determineFilingRequirement } from '../../engine/filingRequirement';
import { copy } from './copy';

const cr = copy.result;

export function FilingRequirementResultScreen({ onRestart }: { onRestart: () => void }) {
  const { state, back } = useFilingRequirement();

  const inputs = buildEngineInputs(state);
  if (!inputs) {
    return (
      <WizardShell title={cr.title} subtitle={cr.subtitle(state.taxYear)}>
        <p>Unable to compute result — some inputs are missing. Please go back and complete all questions.</p>
        <div className="button-group">
          <button className="back-btn" onClick={back}>{cr.backLabel}</button>
        </div>
      </WizardShell>
    );
  }

  const result = determineFilingRequirement(inputs);
  const statusLabel = cr.statusLabels[state.filingStatus!];

  function renderTriggerDetail(rule: typeof result.triggeringRule): string {
    if (!rule) return '';
    const threshold = result.threshold ?? 0;
    const income = result.incomeCompared ?? 0;

    switch (rule) {
      case 'gross-income-threshold':
        return cr.triggerLabels['gross-income-threshold'](threshold, income, statusLabel);
      case 'mfs-income':
        return cr.triggerLabels['mfs-income'](threshold, income);
      case 'mfs-spouse-itemizes':
        return cr.triggerLabels['mfs-spouse-itemizes']();
      case 'se-income':
        return cr.triggerLabels['se-income']();
      case 'aptc':
        return cr.triggerLabels['aptc']();
      case 'msa-hsa-distribution':
        return cr.triggerLabels['msa-hsa-distribution']();
      case 'dependent-unearned':
        return cr.triggerLabels['dependent-unearned'](threshold, income);
      case 'dependent-earned':
        return cr.triggerLabels['dependent-earned'](threshold, income);
      case 'dependent-gross':
        return cr.triggerLabels['dependent-gross'](threshold, income);
    }
  }

  return (
    <WizardShell title={cr.title} subtitle={cr.subtitle(state.taxYear)}>

      {result.mustFile ? (
        <div className="fs-result-block">
          <div className="result-status-card result-pass result-status-primary">
            <div className="result-status-header">
              <span className="result-status-name">{cr.mustFileHeading}</span>
            </div>
            <p className="result-status-desc">{renderTriggerDetail(result.triggeringRule)}</p>
            {result.additionalTriggeringRules?.map((rule) => (
              <p key={rule} className="result-status-desc">{renderTriggerDetail(rule)}</p>
            ))}
          </div>
          {state.hasSeIncome === null && state.receivedAptc === null && state.hadMsaHsaDistribution === null && (
            <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', fontStyle: 'italic' }}>
              {cr.skippedTriggersNote}
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="fs-result-block">
            <div className="result-status-card result-advisory result-status-primary">
              <div className="result-status-header">
                <span className="result-status-name">{cr.notRequiredHeading}</span>
              </div>
              <p className="result-status-desc">{cr.notRequiredDetail}</p>
            </div>
          </div>

          {result.shouldFileReasons && result.shouldFileReasons.length > 0 && (
            <div className="fs-result-block">
              <div className="result-status-card result-warn">
                <div className="result-status-header">
                  <span className="result-status-name">{cr.shouldFileHeading}</span>
                </div>
                <p className="result-status-desc">{cr.shouldFilePreamble}</p>
                <ul className="funds-insight-list" style={{ paddingLeft: '1.25rem', marginTop: '0.5rem' }}>
                  {result.shouldFileReasons.map((reason) => (
                    <li key={reason}>{cr.shouldFileReasons[reason]}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {result.shouldFileMentions && result.shouldFileMentions.length > 0 && (
            <div className="fs-result-block">
              <h3 className="fs-result-block-label">{cr.shouldFileMentionsHeading}</h3>
              <ul className="funds-insight-list" style={{ paddingLeft: '1.25rem' }}>
                {result.shouldFileMentions.map((mention) => (
                  <li key={mention}>{cr.shouldFileMentions[mention]}</li>
                ))}
              </ul>
              <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', fontStyle: 'italic' }}>
                {cr.shouldFileMentionsNote}
              </p>
            </div>
          )}
        </>
      )}

      <div className="button-group">
        <button className="back-btn" onClick={back}>{cr.backLabel}</button>
        <button onClick={onRestart}>{cr.startOver}</button>
      </div>
      <Disclaimer />
    </WizardShell>
  );
}
