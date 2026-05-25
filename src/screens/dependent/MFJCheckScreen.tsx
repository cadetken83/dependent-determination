import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.mfjCheck;

export function MFJCheckScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function selectMarried(value: boolean) {
    dispatch({ type: 'SET_SUBJECT_IS_MARRIED', value });
    if (!value) next();
  }

  function selectJointReturn(value: boolean) {
    dispatch({ type: 'SET_SUBJECT_FILED_JOINT_RETURN', value });
    if (!value) next();
  }

  function selectRefundOnly(value: boolean) {
    dispatch({ type: 'SET_FILED_ONLY_FOR_REFUND', value });
    next();
  }

  const showJointQuestion = state.subjectIsMarried === true;
  const showRefundQuestion = state.subjectFiledJointReturn === true;

  return (
    <QuestionShell title={c.title} hint={c.hint} terms={c.terms} onBack={back}>
      <div className="question-block">
        <p className="question-text">{c.marriedQuestion}</p>
        <ul className="option-list">
          <li>
            <button
              className={state.subjectIsMarried === true ? 'selected' : ''}
              onClick={() => selectMarried(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.subjectIsMarried === false ? 'selected' : ''}
              onClick={() => selectMarried(false)}
            >
              {c.no}
            </button>
          </li>
        </ul>
      </div>

      {showJointQuestion && (
        <div className="question-block">
          <p className="question-text">{c.jointQuestion}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.subjectFiledJointReturn === true ? 'selected' : ''}
                onClick={() => selectJointReturn(true)}
              >
                {c.yes}
              </button>
            </li>
            <li>
              <button
                className={state.subjectFiledJointReturn === false ? 'selected' : ''}
                onClick={() => selectJointReturn(false)}
              >
                {c.no}
              </button>
            </li>
          </ul>
        </div>
      )}

      {showRefundQuestion && (
        <div className="question-block">
          <p className="question-text">{c.refundQuestion}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.filedOnlyForRefund === true ? 'selected' : ''}
                onClick={() => selectRefundOnly(true)}
              >
                {c.refundOptions.yes}
              </button>
            </li>
            <li>
              <button
                className={state.filedOnlyForRefund === false ? 'selected' : ''}
                onClick={() => selectRefundOnly(false)}
              >
                {c.refundOptions.no}
              </button>
            </li>
          </ul>
        </div>
      )}

    </QuestionShell>
  );
}
