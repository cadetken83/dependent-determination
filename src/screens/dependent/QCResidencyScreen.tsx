import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.qcResidency;

export function QCResidencyScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();
  const isChild = state.subjectRelationship === 'child';
  const isCustodialRelevant =
    isChild &&
    state.parentRelationship !== 'married-joint' &&
    state.parentRelationship !== 'deceased';

  function select(value: 'yes' | 'no' | 'shared') {
    dispatch({ type: 'SET_QC_RESIDENCY', value });
    next();
  }

  const hints = isCustodialRelevant ? [c.custodialHint] : undefined;
  const notes = isChild
    ? [c.adoptedFosterNote, c.bornDiedNote, c.temporaryAbsenceNote]
    : [c.bornDiedNote, c.temporaryAbsenceNote];
  const terms = isCustodialRelevant ? c.terms : undefined;

  return (
    <QuestionShell title={c.title} hint={hints} terms={terms} notes={notes} onBack={back}>
      <ul className="option-list">
        <li>
          <button
            className={state.qcResidencyAnswer === 'yes' ? 'selected' : ''}
            onClick={() => select('yes')}
          >
            {c.options.yes}
          </button>
        </li>
        <li>
          <button
            className={state.qcResidencyAnswer === 'no' ? 'selected' : ''}
            onClick={() => select('no')}
          >
            {c.options.no}
          </button>
        </li>
      </ul>
    </QuestionShell>
  );
}
