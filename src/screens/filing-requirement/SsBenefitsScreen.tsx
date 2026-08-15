import { QuestionShell } from '../../components/QuestionShell';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.ssBenefits;

export function SsBenefitsScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();

  function select(value: boolean) {
    dispatch({ type: 'SET_HAS_SS_BENEFITS', value });
    next();
  }

  return (
    <QuestionShell title={c.title(state.taxYear, state.filingStatus === 'mfj')} hint={c.hint} notes={c.notes} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.hasSsBenefits === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.hasSsBenefits === false ? 'selected' : ''}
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
