import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { copy } from './copy';

export function ICResidencyScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  // 'shared' option and custodial content only apply when the claimer is the user's parent (stored as 'child')
  const isParentClaimer = state.claimerRelationship === 'child';

  function select(value: 'yes' | 'no' | 'shared') {
    dispatch({ type: 'SET_QC_RESIDENCY', value });
    next();
  }

  const c = copy.icResidency;
  const hints = isParentClaimer ? [c.custodialHint] : undefined;
  const notes = isParentClaimer
    ? [c.adoptedFosterNote, c.temporaryAbsenceNote]
    : [c.temporaryAbsenceNote];
  const terms = isParentClaimer ? c.terms : undefined;

  return (
    <QuestionShell title={c.title} hint={hints} terms={terms} notes={notes} onBack={back}>
      <ul className="option-list">
        <li>
          <button
            className={state.qcResidencyAnswer === 'yes' ? 'selected' : undefined}
            onClick={() => select('yes')}
          >
            {copy.icResidency.options.yes}
          </button>
        </li>

        <li>
          <button
            className={state.qcResidencyAnswer === 'no' ? 'selected' : undefined}
            onClick={() => select('no')}
          >
            {copy.icResidency.options.no}
          </button>
        </li>
      </ul>
    </QuestionShell>
  );
}
