import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import type { QCAgeBranch } from '../../engine/determiner';
import { copy } from './copy';

const c = copy.userAge;
const cAC = copy.claimerAgeComparison;

const OPTIONS: { value: QCAgeBranch; label: string; detail: string }[] = [
  { value: 'under-19',         ...c.options['under-19'] },
  { value: 'under-24-student', ...c.options['under-24-student'] },
  { value: 'disabled',         ...c.options.disabled },
  { value: 'none',             ...c.options.none },
];

function needsComparison(v: QCAgeBranch) {
  return v === 'under-19' || v === 'under-24-student';
}

export function UserAgeScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  function select(value: QCAgeBranch) {
    dispatch({ type: 'SET_USER_AGE_BRANCH', value });
    if (!needsComparison(value)) next();
  }

  function selectOlderThan(value: boolean) {
    dispatch({ type: 'SET_CLAIMER_OLDER_THAN_USER', value });
    next();
  }

  const showComparison = state.userAgeBranch !== null && needsComparison(state.userAgeBranch);

  return (
    <QuestionShell title={c.title} hint={c.hint} terms={c.terms} onBack={back}>
      <ul className="option-list">
        {OPTIONS.map((opt) => (
          <li key={opt.value}>
            <button
              className={state.userAgeBranch === opt.value ? 'selected' : ''}
              onClick={() => select(opt.value)}
            >
              <span className="option-label">{opt.label}</span>
              {opt.detail && (
                <span className="option-detail"> — {opt.detail}</span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {showComparison && (
        <div className="question-block">
          <p className="question-text">{cAC.title}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.claimerOlderThanUser === true ? 'selected' : ''}
                onClick={() => selectOlderThan(true)}
              >
                {cAC.options.yes}
              </button>
            </li>
            <li>
              <button
                className={state.claimerOlderThanUser === false ? 'selected' : ''}
                onClick={() => selectOlderThan(false)}
              >
                {cAC.options.no}
              </button>
            </li>
          </ul>
        </div>
      )}
    </QuestionShell>
  );
}
