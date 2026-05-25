import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { QRRelationship } from '../../engine/determiner';
import { copy } from './copy';

const c = copy.subjectRelationship;
const emp = copy.householdEmployee;

const OPTIONS: { value: QRRelationship; label: string }[] = [
  { value: 'child',                label: c.options.child },
  { value: 'grandchild',           label: c.options.grandchild },
  { value: 'sibling',              label: c.options.sibling },
  { value: 'niece-nephew',         label: c.options['niece-nephew'] },
  { value: 'parent',               label: c.options.parent },
  { value: 'grandparent',          label: c.options.grandparent },
  { value: 'aunt-uncle',           label: c.options['aunt-uncle'] },
  { value: 'in-law',               label: c.options['in-law'] },
  { value: 'other-relative',       label: c.options['other-relative'] },
  { value: 'member-of-household',  label: c.options['member-of-household'] },
  { value: 'none',                 label: c.options.none },
];

export function SubjectRelationshipScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function selectRelationship(value: QRRelationship) {
    dispatch({ type: 'SET_SUBJECT_RELATIONSHIP', value });
    if (value !== 'member-of-household') next();
    // member-of-household → show employee sub-question inline; don't advance yet
  }

  function selectEmployee(value: boolean) {
    dispatch({ type: 'SET_SUBJECT_IS_HOUSEHOLD_EMPLOYEE', value });
    next();
  }

  const showEmployeeCheck = state.subjectRelationship === 'member-of-household';

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={[c.adoptedChildNote]} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.subjectRelationship === opt.value ? 'selected' : ''}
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
                className={state.subjectIsHouseholdEmployee === true ? 'selected' : ''}
                onClick={() => selectEmployee(true)}
              >
                {emp.yes}
              </button>
            </li>
            <li>
              <button
                className={state.subjectIsHouseholdEmployee === false ? 'selected' : ''}
                onClick={() => selectEmployee(false)}
              >
                {emp.no}
              </button>
            </li>
          </ul>
        </div>
      )}
    </QuestionShell>
  );
}
