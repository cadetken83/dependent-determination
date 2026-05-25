import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { CustodyType } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.parentCustody;

export function ParentCustodyScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function select(value: CustodyType) {
    dispatch({ type: 'SET_CUSTODY_TYPE', value });
    next();
  }

  return (
    <QuestionShell
      title={c.title}
      hint={c.hint}
      notes={[c.divorceDuringYearNote, c.absencesNote]}
      onBack={back}
    >
      <ul className="option-list">
        <li>
          <button
            className={state.custodyType === 'custodial' ? 'selected' : ''}
            onClick={() => select('custodial')}
          >
            {c.options.custodial}
          </button>
        </li>
        <li>
          <button
            className={state.custodyType === 'non-custodial' ? 'selected' : ''}
            onClick={() => select('non-custodial')}
          >
            {c.options['non-custodial']}
          </button>
        </li>
        <li>
          <button
            className={state.custodyType === 'shared' ? 'selected' : ''}
            onClick={() => select('shared')}
          >
            {c.options.shared}
          </button>
        </li>
      </ul>
    </QuestionShell>
  );
}
