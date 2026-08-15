import { useState } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.unearnedIncome;

function parseNum(raw: string): number {
  const v = parseFloat(raw.replace(/,/g, ''));
  return isNaN(v) || v < 0 ? 0 : v;
}

export function UnearnedIncomeScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();
  const [value, setValue] = useState(state.unearnedIncome?.toString() ?? '');

  function handleContinue() {
    dispatch({ type: 'SET_UNEARNED_INCOME', value: parseNum(value) });
    next();
  }

  return (
    <WizardShell title={c.title(state.taxYear)}>
      <p className="hint">{c.hint}</p>

      <div className="question-block">
        <label className="fund-category-label" htmlFor="fr-unearned-income">
          {c.label}
        </label>
        <div className="fund-category-value" style={{ marginTop: '0.5rem' }}>
          <input
            id="fr-unearned-income"
            type="number"
            min="0"
            step="1"
            placeholder="0"
            className="fund-category-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
      </div>

      <div className="shell-lower">
        <div className="shell-lower-main">
          <div className="button-group" style={{ marginTop: '1.5rem' }}>
            <button className="back-btn" onClick={back}>← Back</button>
            <button onClick={handleContinue} disabled={value.trim() === ''}>{c.continueLabel}</button>
          </div>
        </div>
      </div>
    </WizardShell>
  );
}
