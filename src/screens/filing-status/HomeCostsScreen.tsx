import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import type { HomeCostTier } from '../../engine/filingStatus';
import { copy } from './copy';

const c = copy.homeCosts;

const OPTIONS: { value: HomeCostTier; label: string }[] = [
  { value: 'all',        label: c.options.all },
  { value: 'most',       label: c.options.most },
  { value: 'split',      label: c.options.split },
  { value: 'they-paid',  label: c.options['they-paid'] },
];

export function HomeCostsScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: HomeCostTier) {
    dispatch({ type: 'SET_HOME_COST_TIER', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.homeCostTier === opt.value ? 'selected' : ''}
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
