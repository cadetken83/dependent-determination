import { useState } from 'react';
import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { getThresholds } from '../../engine/taxYear';
import { copy } from './copy';

export function ICGrossIncomeScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();
  const { grossIncomeLimit } = getThresholds(state.taxYear);
  const [input, setInput] = useState(
    state.qrGrossIncome !== null ? String(state.qrGrossIncome) : '',
  );

  const value = parseFloat(input);

  function submit() {
    if (!isNaN(value) && value >= 0) {
      dispatch({ type: 'SET_QR_GROSS_INCOME', value });
      next();
    }
  }

  return (
    <QuestionShell
      title={copy.icGrossIncome.title(state.taxYear)}
      hint={copy.icGrossIncome.hint(state.taxYear, grossIncomeLimit)}
      notes={copy.icGrossIncome.notes}
      terms={copy.icGrossIncome.terms}
      onBack={back}
    >
      <div className="form-field">
        <label htmlFor="gross-income">{copy.icGrossIncome.inputLabel}</label>
        <input
          id="gross-income"
          type="number"
          min="0"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="0"
        />
      </div>
      <div className="button-group">
        <button onClick={submit} disabled={input === '' || isNaN(value)}>
          {copy.shared.continue}
        </button>
      </div>
    </QuestionShell>
  );
}
