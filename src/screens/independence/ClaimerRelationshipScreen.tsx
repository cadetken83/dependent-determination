import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import type { QRRelationship } from '../../engine/determiner';
import { copy } from './copy';

// Labels are from the USER's perspective; stored values are from the CLAIMER's perspective
// (the QRRelationship type the engine expects).
const OPTIONS: { value: QRRelationship; label: string }[] = [
  { value: 'child',              label: copy.claimerRelationship.options.child },
  { value: 'grandchild',         label: copy.claimerRelationship.options.grandchild },
  { value: 'sibling',            label: copy.claimerRelationship.options.sibling },
  { value: 'niece-nephew',       label: copy.claimerRelationship.options['niece-nephew'] },
  { value: 'parent',             label: copy.claimerRelationship.options.parent },
  { value: 'grandparent',        label: copy.claimerRelationship.options.grandparent },
  { value: 'aunt-uncle',         label: copy.claimerRelationship.options['aunt-uncle'] },
  { value: 'in-law',             label: copy.claimerRelationship.options['in-law'] },
  { value: 'other-relative',     label: copy.claimerRelationship.options['other-relative'] },
  { value: 'member-of-household', label: copy.claimerRelationship.options['member-of-household'] },
  { value: 'none',               label: copy.claimerRelationship.options.none },
];

export function ClaimerRelationshipScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  function selectRelationship(value: QRRelationship) {
    dispatch({ type: 'SET_CLAIMER_RELATIONSHIP', value });
    if (value !== 'member-of-household') next();
    // member-of-household → show employee sub-question inline; don't advance yet
  }

  function selectEmployee(value: boolean) {
    dispatch({ type: 'SET_CLAIMER_IS_HOUSEHOLD_EMPLOYEE', value });
    next();
  }

  const c = copy.claimerRelationship;
  const emp = copy.claimerHouseholdEmployee;
  const showEmployeeCheck = state.claimerRelationship === 'member-of-household';

  return (
    <QuestionShell title={c.title} hint={c.hint} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.claimerRelationship === opt.value ? 'selected' : ''}
                onClick={() => selectRelationship(opt.value)}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {showEmployeeCheck && (
        <div className="question-block">
          <p className="question-text">{emp.title}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.claimerIsHouseholdEmployee === true ? 'selected' : ''}
                onClick={() => selectEmployee(true)}
              >
                {emp.options.yes}
              </button>
            </li>
            <li>
              <button
                className={state.claimerIsHouseholdEmployee === false ? 'selected' : ''}
                onClick={() => selectEmployee(false)}
              >
                {emp.options.no}
              </button>
            </li>
          </ul>
        </div>
      )}
    </QuestionShell>
  );
}
