import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import { copy } from './copy';

const c = copy.qssChild;

export function QSSChildScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: boolean) {
    dispatch({ type: 'SET_QSS_CHILD_LIVED_ALL_YEAR', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.qssChildLivedAllYear === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.qssChildLivedAllYear === false ? 'selected' : ''}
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
