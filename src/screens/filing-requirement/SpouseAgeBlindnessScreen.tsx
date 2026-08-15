import { QuestionShell } from '../../components/QuestionShell';
import { ExpandableNote } from '../../components/ExpandableNote';
import { useFilingRequirement } from '../../context/FilingRequirementContext';
import { copy } from './copy';

const c = copy.spouseAgeBlindness;

function YesNoButtons({
  value,
  onYes,
  onNo,
}: {
  value: boolean | null;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <ul className="option-list">
      <li>
        <button className={value === true ? 'selected' : ''} onClick={onYes}>
          {c.yes}
        </button>
      </li>
      <li>
        <button className={value === false ? 'selected' : ''} onClick={onNo}>
          {c.no}
        </button>
      </li>
    </ul>
  );
}

export function SpouseAgeBlindnessScreen() {
  const { state, dispatch, next, back } = useFilingRequirement();

  const canContinue = state.spouseAge65OrOlder !== null && state.spouseIsBlind !== null;

  return (
    <QuestionShell title={c.ageLabel(state.taxYear)}>
      <div className="question-block">
        <YesNoButtons
          value={state.spouseAge65OrOlder}
          onYes={() => dispatch({ type: 'SET_SPOUSE_AGE_65', value: true })}
          onNo={() => dispatch({ type: 'SET_SPOUSE_AGE_65', value: false })}
        />
      </div>

      <div className="question-block" style={{ marginTop: '1.5rem' }}>
        <p className="question-text">{c.blindLabel}</p>
        <YesNoButtons
          value={state.spouseIsBlind}
          onYes={() => dispatch({ type: 'SET_SPOUSE_BLIND', value: true })}
          onNo={() => dispatch({ type: 'SET_SPOUSE_BLIND', value: false })}
        />
      </div>

      <div className="shell-lower">
        <div className="shell-lower-main">
          {c.notes.map((n, i) => (
            <ExpandableNote key={i} label={n.label}>
              <p>{n.body}</p>
            </ExpandableNote>
          ))}
          <div className="button-group" style={{ marginTop: '1.5rem' }}>
            <button className="back-btn" onClick={back}>← Back</button>
            <button onClick={next} disabled={!canContinue}>{c.continueLabel}</button>
          </div>
        </div>
      </div>
    </QuestionShell>
  );
}
