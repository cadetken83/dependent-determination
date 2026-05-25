import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { QCAgeBranch } from '../../engine/determiner';
import { copy } from './copy';

const c = copy.age;
const cAC = copy.taxpayerAgeComparison;

const OPTIONS: { value: QCAgeBranch; label: string; detail: string }[] = [
  { value: 'under-19',         ...c.options['under-19'] },
  { value: 'under-24-student', ...c.options['under-24-student'] },
  { value: 'disabled',         ...c.options.disabled },
  { value: 'none',             ...c.options.none },
];

function needsComparison(v: QCAgeBranch) {
  return v === 'under-19' || v === 'under-24-student';
}

export function AgeScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function selectBranch(value: QCAgeBranch) {
    dispatch({ type: 'SET_AGE_BRANCH', value });
    if (!needsComparison(value)) next();
  }

  function selectOlderThan(value: boolean) {
    dispatch({ type: 'SET_TAXPAYER_OLDER_THAN_SUBJECT', value });
    next();
  }

  const showComparison = state.ageBranch !== null && needsComparison(state.ageBranch);

  return (
    <QuestionShell title={c.title} hint={c.hint} terms={c.terms} onBack={back}>
      <ul className="option-list">
        {OPTIONS.map((opt) => (
          <li key={opt.value}>
            <button
              className={state.ageBranch === opt.value ? 'selected' : ''}
              onClick={() => selectBranch(opt.value)}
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
                className={state.taxpayerOlderThanSubject === true ? 'selected' : ''}
                onClick={() => selectOlderThan(true)}
              >
                {cAC.yes}
              </button>
            </li>
            <li>
              <button
                className={state.taxpayerOlderThanSubject === false ? 'selected' : ''}
                onClick={() => selectOlderThan(false)}
              >
                {cAC.no}
              </button>
            </li>
          </ul>
        </div>
      )}
    </QuestionShell>
  );
}
