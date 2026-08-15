import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import { copy } from './copy';

const c = copy.spouseResidency;

export function SpouseResidencyScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(isNRA: boolean) {
    dispatch({ type: 'SET_SPOUSE_IS_NRA', value: isNRA });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.spouseIsNRA === false ? 'selected' : ''}
              onClick={() => select(false)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.spouseIsNRA === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.no}
            </button>
          </li>
        </ul>
      </div>
    </QuestionShell>
  );
}
