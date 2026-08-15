import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import type { QCAgeBranch } from '../../engine/determiner';
import { copy } from './copy';

const c = copy.qpAge;

const OPTIONS: { value: QCAgeBranch; label: string }[] = [
  { value: 'under-19',         label: c.options['under-19'] },
  { value: 'under-24-student', label: c.options['under-24-student'] },
  { value: 'disabled',         label: c.options['disabled'] },
  { value: 'none',             label: c.options['none'] },
];

export function QSSChildAgeScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: QCAgeBranch) {
    dispatch({ type: 'SET_QSS_CHILD_AGE_BRANCH', value });
    next();
  }

  return (
    <QuestionShell title={c.title} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.qssChildAgeBranch === opt.value ? 'selected' : ''}
                onClick={() => select(opt.value)}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </QuestionShell>
  );
}
