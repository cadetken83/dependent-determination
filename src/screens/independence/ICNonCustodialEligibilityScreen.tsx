import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import type { QCCustodyAuth } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.icNonCustodialEligibility;

export function ICNonCustodialEligibilityScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  function selectJointSupport(value: boolean) {
    dispatch({ type: 'SET_IC_NON_CUSTODIAL_JOINT_SUPPORT', value });
    if (!value) next();
  }

  function selectChildResided(value: boolean) {
    dispatch({ type: 'SET_IC_NON_CUSTODIAL_CHILD_RESIDED', value });
    if (!value) next();
  }

  function selectAuth(value: QCCustodyAuth) {
    dispatch({ type: 'SET_QC_CUSTODY_AUTH', value });
    next();
  }

  const showQ2 = state.icNonCustodialJointSupport === true;
  const showQ3 = showQ2 && state.icNonCustodialChildResided === true;

  return (
    <QuestionShell title={c.title} hint={c.hint} terms={c.terms} onBack={back}>
      <div className="question-block">
        <p className="question-text">{c.q1Text}</p>
        <ul className="option-list">
          <li>
            <button
              className={state.icNonCustodialJointSupport === true ? 'selected' : ''}
              onClick={() => selectJointSupport(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.icNonCustodialJointSupport === false ? 'selected' : ''}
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
                className={state.icNonCustodialChildResided === true ? 'selected' : ''}
                onClick={() => selectChildResided(true)}
              >
                {c.yes}
              </button>
            </li>
            <li>
              <button
                className={state.icNonCustodialChildResided === false ? 'selected' : ''}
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
                onClick={() => selectAuth('court-order')}
              >
                {c.q3Options['court-order']}
              </button>
            </li>
            <li>
              <button
                className={state.qcCustodyAuth === 'form8332' ? 'selected' : ''}
                onClick={() => selectAuth('form8332')}
              >
                {c.q3Options.form8332}
              </button>
            </li>
            <li>
              <button
                className={state.qcCustodyAuth === 'no' ? 'selected' : ''}
                onClick={() => selectAuth('no')}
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
