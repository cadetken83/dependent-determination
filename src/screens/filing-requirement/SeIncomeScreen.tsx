import { QuestionShell } from '../../components/QuestionShell';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.seIncome;

export function SeIncomeScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();

  function select(value: boolean) {
    dispatch({ type: 'SET_HAS_SE_INCOME', value });
    next();
  }

  const isMfj = state.filingStatus === 'mfj';

  return (
    <QuestionShell title={c.title(state.taxYear, isMfj)} hint={c.hint(isMfj)} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.hasSeIncome === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes(isMfj)}
            </button>
          </li>
          <li>
            <button
              className={state.hasSeIncome === false ? 'selected' : ''}
              onClick={() => select(false)}
            >
              {c.no(isMfj)}
            </button>
          </li>
        </ul>
      </div>
    </QuestionShell>
  );
}
