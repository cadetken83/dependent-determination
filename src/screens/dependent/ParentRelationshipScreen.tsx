import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { ParentRelationshipStatus } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.parentRelationship;

export function ParentRelationshipScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function select(value: ParentRelationshipStatus) {
    dispatch({ type: 'SET_PARENT_RELATIONSHIP', value });
    next();
  }

  return (
    <QuestionShell
      title={c.title}
      hint={c.hint}
      terms={c.terms}
      notes={[c.deceasedSpouseNote]}
      onBack={back}
    >
      <ul className="option-list">
        {(Object.entries(c.options) as [ParentRelationshipStatus, string][]).map(([value, label]) => (
          <li key={value}>
            <button
              className={state.parentRelationship === value ? 'selected' : ''}
              onClick={() => select(value)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </QuestionShell>
  );
}
