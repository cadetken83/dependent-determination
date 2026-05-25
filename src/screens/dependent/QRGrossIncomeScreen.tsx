import { useState } from 'react';
import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import { toQCRelationship } from '../../engine/determiner';
import { getThresholds } from '../../engine/taxYear';
import { copy } from './copy';

const c = copy.qrGrossIncome;

export function QRGrossIncomeScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();
  const [income, setIncome] = useState('');
  const { grossIncomeLimit } = getThresholds(state.taxYear);
  const value = parseFloat(income);

  const qcWasAttempted = toQCRelationship(state.subjectRelationship ?? 'none') !== 'none';

  function submit() {
    if (!isNaN(value) && value >= 0) {
      dispatch({ type: 'SET_QR_GROSS_INCOME', value });
      next();
    }
  }

  return (
    <>
      {qcWasAttempted && (
        <div className="callout callout-advisory">
          {c.qcAttemptedAdvisory}
        </div>
      )}
      <QuestionShell
        title={c.title(state.taxYear)}
        hint={c.hint(state.taxYear, grossIncomeLimit)}
        notes={c.notes}
        terms={c.terms}
        onBack={back}
      >
      <div className="form-field">
        <label htmlFor="gross-income">{c.inputLabel}</label>
        <input
          id="gross-income"
          type="number"
          min="0"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="button-group">
        <button onClick={submit} disabled={income === '' || isNaN(value)}>
          {c.continue}
        </button>
      </div>
    </QuestionShell>
    </>
  );
}
