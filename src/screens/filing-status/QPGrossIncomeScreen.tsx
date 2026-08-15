import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import { getThresholds } from '../../engine/taxYear';
import { copy } from './copy';

const c = copy.qpGrossIncome;

export function QPGrossIncomeScreen() {
  const { state, dispatch, next, back } = useFilingStatus();
  const { grossIncomeLimit } = getThresholds(state.taxYear);

  function select(value: boolean) {
    dispatch({ type: 'SET_QP_GROSS_INCOME_OVER_LIMIT', value });
    next();
  }

  return (
    <QuestionShell title={c.title(grossIncomeLimit, state.taxYear)} hint={c.hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.qpGrossIncomeOverLimit === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.qpGrossIncomeOverLimit === false ? 'selected' : ''}
              onClick={() => select(false)}
            >
              {c.no}
            </button>
          </li>
        </ul>
      </div>
    </QuestionShell>
  );
}
