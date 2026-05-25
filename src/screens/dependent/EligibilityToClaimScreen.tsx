import { ExpandableNote } from '../../components/ExpandableNote';
import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { CitizenshipStatus } from '../../engine/determiner';
import { copy } from './copy';

const c = copy.eligibility;

const CITIZENSHIP_OPTIONS: { value: CitizenshipStatus; label: string }[] = [
  { value: 'us-citizen',            label: c.citizenshipOptions['us-citizen'] },
  { value: 'us-national',           label: c.citizenshipOptions['us-national'] },
  { value: 'us-resident-alien',     label: c.citizenshipOptions['us-resident-alien'] },
  { value: 'canada-mexico-resident', label: c.citizenshipOptions['canada-mexico-resident'] },
  { value: 'none',                  label: c.citizenshipOptions.none },
];

export function EligibilityToClaimScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch, next } = useDependentDetermination();

  function selectIsDependent(value: boolean) {
    dispatch({ type: 'SET_TAXPAYER_IS_DEPENDENT', value });
    if (!value) return; // show Q2 next (Q1a skipped)
    // if Yes, show Q1a — don't advance yet
  }

  function selectFilingOnlyForRefund(value: boolean) {
    dispatch({ type: 'SET_TAXPAYER_FILING_ONLY_FOR_REFUND_ELIGIBILITY', value });
    if (!value) {
      next(); // routes to results — end determination
    }
    // if Yes, show Q2
  }

  function selectCitizenship(value: CitizenshipStatus) {
    dispatch({ type: 'SET_SUBJECT_CITIZENSHIP_STATUS', value });
    next(); // routes to results if 'none', otherwise continues
  }

  const showQ1a = state.taxpayerIsDependent === true;
  const showQ2 =
    state.taxpayerIsDependent === false ||
    (state.taxpayerIsDependent === true && state.taxpayerFilingOnlyForRefund === true);

  return (
    <QuestionShell title={c.title} terms={showQ2 ? c.terms : undefined} onBack={onBack} backLabel={c.back}>
      <div className="question-block">
        <p className="question-text">{c.q1Text}</p>
        <ul className="option-list">
          <li>
            <button
              className={state.taxpayerIsDependent === true ? 'selected' : ''}
              onClick={() => selectIsDependent(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.taxpayerIsDependent === false ? 'selected' : ''}
              onClick={() => selectIsDependent(false)}
            >
              {c.no}
            </button>
          </li>
        </ul>
      </div>

      {showQ1a && (
        <div className="question-block">
          <p className="question-text">{c.q1aText}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.taxpayerFilingOnlyForRefund === true ? 'selected' : ''}
                onClick={() => selectFilingOnlyForRefund(true)}
              >
                {c.q1aOptions.yes}
              </button>
            </li>
            <li>
              <button
                className={state.taxpayerFilingOnlyForRefund === false ? 'selected' : ''}
                onClick={() => selectFilingOnlyForRefund(false)}
              >
                {c.q1aOptions.no}
              </button>
            </li>
          </ul>
        </div>
      )}

      {showQ2 && (
        <div className="question-block">
          <p className="question-text">{c.q2Text}</p>
          <ul className="option-list">
            {CITIZENSHIP_OPTIONS.map((opt) => (
              <li key={opt.value}>
                <button
                  className={state.subjectCitizenshipStatus === opt.value ? 'selected' : ''}
                  onClick={() => selectCitizenship(opt.value)}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
          <ExpandableNote label={c.citizenshipAdoptedChildNote.label}>
            <p>{c.citizenshipAdoptedChildNote.body}</p>
          </ExpandableNote>
        </div>
      )}

    </QuestionShell>
  );
}
