import { QuestionShell } from '../../components/QuestionShell';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import type { FilingStatus } from '../../engine/filingStatus';
import { copy } from './copy';

const c = copy.filingStatus;

const OPTIONS: { value: FilingStatus; label: string }[] = [
  { value: 'single', label: c.options.single },
  { value: 'mfj',    label: c.options.mfj },
  { value: 'mfs',    label: c.options.mfs },
  { value: 'hoh',    label: c.options.hoh },
  { value: 'qss',    label: c.options.qss },
];

export function FilingStatusScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch, next } = useFilingRequirement();

  function select(value: FilingStatus) {
    dispatch({ type: 'SET_FILING_STATUS', value });
    next();
  }

  return (
    <QuestionShell
      title={c.title(state.taxYear)}
      hint={c.hint}
      notes={c.notes}
      onBack={onBack}
      backLabel={copy.back}
    >
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.filingStatus === opt.value ? 'selected' : ''}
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
