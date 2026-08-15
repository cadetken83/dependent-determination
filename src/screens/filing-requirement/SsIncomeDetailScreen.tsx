import { useState } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { ExpandableNote } from '../../components/ExpandableNote';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.ssIncomeDetail;

function parseNum(raw: string): number {
  const v = parseFloat(raw.replace(/,/g, ''));
  return isNaN(v) || v < 0 ? 0 : v;
}

export function SsIncomeDetailScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();

  const [ssBenefits, setSsBenefits] = useState(state.ssBenefits?.toString() ?? '');
  const [otherIncome, setOtherIncome] = useState(state.otherIncome?.toString() ?? '');
  const [taxExemptInterest, setTaxExemptInterest] = useState(state.taxExemptInterest?.toString() ?? '');

  function handleContinue() {
    dispatch({ type: 'SET_SS_BENEFITS', value: parseNum(ssBenefits) });
    dispatch({ type: 'SET_OTHER_INCOME', value: parseNum(otherIncome) });
    dispatch({ type: 'SET_TAX_EXEMPT_INTEREST', value: parseNum(taxExemptInterest) });
    next();
  }

  const canContinue = ssBenefits.trim() !== '' && otherIncome.trim() !== '' && taxExemptInterest.trim() !== '';

  return (
    <WizardShell title={c.title(state.taxYear, state.filingStatus === 'mfj')}>
      <p className="hint">{c.hint}</p>

      <div className="question-block">
        <div className="fund-category-row">
          <label className="fund-category-label" htmlFor="fr-ss-benefits">
            {c.ssBenefitsLabel(state.filingStatus === 'mfj')}
          </label>
          <div className="fund-category-value" style={{ marginTop: '0.5rem' }}>
            <input
              id="fr-ss-benefits"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              className="fund-category-input"
              value={ssBenefits}
              onChange={(e) => setSsBenefits(e.target.value)}
            />
          </div>
        </div>

        <div className="fund-category-row" style={{ marginTop: '1rem' }}>
          <label className="fund-category-label" htmlFor="fr-other-income">
            {c.otherIncomeLabel(state.filingStatus === 'mfj')}
          </label>
          <div className="fund-category-value" style={{ marginTop: '0.5rem' }}>
            <input
              id="fr-other-income"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              className="fund-category-input"
              value={otherIncome}
              onChange={(e) => setOtherIncome(e.target.value)}
            />
          </div>
        </div>

        <div className="fund-category-row" style={{ marginTop: '1rem' }}>
          <label className="fund-category-label" htmlFor="fr-tax-exempt-interest">
            {c.taxExemptInterestLabel}
          </label>
          <div className="fund-category-value" style={{ marginTop: '0.5rem' }}>
            <input
              id="fr-tax-exempt-interest"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              className="fund-category-input"
              value={taxExemptInterest}
              onChange={(e) => setTaxExemptInterest(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="shell-lower">
        <div className="shell-lower-main">
          {c.notes.map((n, i) => (
            <ExpandableNote key={i} label={n.label}>
              <p>{n.body}</p>
            </ExpandableNote>
          ))}
          <div className="button-group" style={{ marginTop: '1.5rem' }}>
            <button className="back-btn" onClick={back}>← Back</button>
            <button onClick={handleContinue} disabled={!canContinue}>{c.continueLabel}</button>
          </div>
        </div>
      </div>
    </WizardShell>
  );
}
