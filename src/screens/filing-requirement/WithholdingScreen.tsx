import { QuestionShell } from '../../components/QuestionShell';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.withholding;

export function WithholdingScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();

  function select(value: boolean) {
    dispatch({ type: 'SET_HAD_WITHHOLDING', value });
    next();
  }

  const isMfj = state.filingStatus === 'mfj';

  return (
    <QuestionShell title={c.title(state.taxYear, isMfj)} hint={c.hint} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.hadWithholding === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes(isMfj)}
            </button>
          </li>
          <li>
            <button
              className={state.hadWithholding === false ? 'selected' : ''}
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
