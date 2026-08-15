import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import type { QRRelationship } from '../../engine/determiner';
import { copy } from './copy';

const c = copy.qpRelationship;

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

export function QPRelationshipScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: QRRelationship) {
    dispatch({ type: 'SET_QP_RELATIONSHIP', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.qpRelationship === opt.value ? 'selected' : ''}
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
