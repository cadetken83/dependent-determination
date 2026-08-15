import { QuestionShell } from '../../components/QuestionShell';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.spouseItemizes;

export function SpouseItemizesScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();

  function select(value: boolean) {
    dispatch({ type: 'SET_SPOUSE_ITEMIZES', value });
    next();
  }

  return (
    <QuestionShell title={c.title(state.taxYear)} hint={c.hint} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.spouseItemizes === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.spouseItemizes === false ? 'selected' : ''}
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
