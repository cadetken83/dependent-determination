import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { QCCustodyAuth } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.nonCustodialJointSupport;

export function NonCustodialJointSupportScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function selectJointSupport(value: boolean) {
    dispatch({ type: 'SET_NON_CUSTODIAL_JOINT_SUPPORT', value });
    if (!value) next();
  }

  function selectChildResided(value: boolean) {
    dispatch({ type: 'SET_NON_CUSTODIAL_CHILD_RESIDED', value });
    if (!value) next();
  }

  function selectCustodyAuth(value: QCCustodyAuth) {
    dispatch({ type: 'SET_QC_CUSTODY_AUTH', value });
    next();
  }

  const showQ2 = state.nonCustodialJointSupportOverHalf === true;
  const showQ3 = showQ2 && state.nonCustodialChildResidedOverHalf === true;

  return (
    <QuestionShell title={c.title} hint={c.hint} terms={c.terms} onBack={back}>
      <div className="question-block">
        <p className="question-text">{c.q1Text}</p>
        <ul className="option-list">
          <li>
            <button
              className={state.nonCustodialJointSupportOverHalf === true ? 'selected' : ''}
              onClick={() => selectJointSupport(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.nonCustodialJointSupportOverHalf === false ? 'selected' : ''}
              onClick={() => selectJointSupport(false)}
            >
              {c.no}
            </button>
          </li>
        </ul>
      </div>

      {showQ2 && (
        <div className="question-block">
          <p className="question-text">{c.q2Text}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.nonCustodialChildResidedOverHalf === true ? 'selected' : ''}
                onClick={() => selectChildResided(true)}
              >
                {c.yes}
              </button>
            </li>
            <li>
              <button
                className={state.nonCustodialChildResidedOverHalf === false ? 'selected' : ''}
                onClick={() => selectChildResided(false)}
              >
                {c.no}
              </button>
            </li>
          </ul>
        </div>
      )}

      {showQ3 && (
        <div className="question-block">
          <p className="question-text">{c.q3Text}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.qcCustodyAuth === 'court-order' ? 'selected' : ''}
                onClick={() => selectCustodyAuth('court-order')}
              >
                {c.q3Options['court-order']}
              </button>
            </li>
            <li>
              <button
                className={state.qcCustodyAuth === 'form8332' ? 'selected' : ''}
                onClick={() => selectCustodyAuth('form8332')}
              >
                {c.q3Options.form8332}
              </button>
            </li>
            <li>
              <button
                className={state.qcCustodyAuth === 'no' ? 'selected' : ''}
                onClick={() => selectCustodyAuth('no')}
              >
                {c.q3Options.no}
              </button>
            </li>
          </ul>
        </div>
      )}
    </QuestionShell>
  );
}
