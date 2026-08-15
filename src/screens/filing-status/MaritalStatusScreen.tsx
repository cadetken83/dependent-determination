import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import type { UIMaritalStatus } from '../../context/FilingStatusContext';
import { copy } from './copy';

const c = copy.maritalStatus;

const OPTIONS: { value: UIMaritalStatus; label: string; category: string | null }[] = [
  { value: 'married',           label: c.options['married'],           category: c.optionCategories['married'] },
  { value: 'widowed',           label: c.options['widowed'],           category: c.optionCategories['widowed'] },
  { value: 'divorced',          label: c.options['divorced'],          category: c.optionCategories['divorced'] },
  { value: 'legally-separated', label: c.options['legally-separated'], category: c.optionCategories['legally-separated'] },
  { value: 'never-married',     label: c.options['never-married'],     category: c.optionCategories['never-married'] },
];

export function MaritalStatusScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch, next } = useFilingStatus();

  function select(value: UIMaritalStatus) {
    dispatch({ type: 'SET_UI_MARITAL_STATUS', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} terms={c.terms} onBack={onBack} backLabel={copy.back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.uiMaritalStatus === opt.value ? 'selected' : ''}
                onClick={() => select(opt.value)}
              >
                {opt.category && <span className="option-category">{opt.category}</span>}
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </QuestionShell>
  );
}
