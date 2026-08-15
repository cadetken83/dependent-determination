import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import type { LivingSituation } from '../../context/FilingStatusContext';
import { copy } from './copy';

const c = copy.marriageLivingSituation;

const OPTIONS: { value: LivingSituation; label: string }[] = [
  { value: 'together-all-year',                       label: c.options['together-all-year'] },
  { value: 'lived-apart-less-than-half',              label: c.options['lived-apart-less-than-half'] },
  { value: 'lived-apart-more-than-half-some-jul-dec', label: c.options['lived-apart-more-than-half-some-jul-dec'] },
  { value: 'lived-apart-all-jul-dec',                 label: c.options['lived-apart-all-jul-dec'] },
];

export function MarriageLivingSituationScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: LivingSituation) {
    dispatch({ type: 'SET_LIVING_SITUATION', value });
    next();
  }

  const hint = state.spouseIsNRA ? c.hintNRA : c.hint;

  return (
    <QuestionShell title={c.title} hint={hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.livingSituation === opt.value ? 'selected' : ''}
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
