import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import type { CustodyType } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.icParentCustody;

export function ICParentCustodyScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  function selectCustody(value: CustodyType) {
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
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.custodyType === 'custodial' ? 'selected' : ''}
              onClick={() => selectCustody('custodial')}
            >
              {c.options.custodial}
            </button>
          </li>
          <li>
            <button
              className={state.custodyType === 'non-custodial' ? 'selected' : ''}
              onClick={() => selectCustody('non-custodial')}
            >
              {c.options['non-custodial']}
            </button>
          </li>
          <li>
            <button
              className={state.custodyType === 'shared' ? 'selected' : ''}
              onClick={() => selectCustody('shared')}
            >
              {c.options.shared}
            </button>
          </li>
        </ul>
      </div>
    </QuestionShell>
  );
}
