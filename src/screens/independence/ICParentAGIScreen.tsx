import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import type { QCCustodyAuth } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.icParentAGI;
const auth = copy.icForm8332;

export function ICParentAGIScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  function selectAGI(value: 'claimer-higher' | 'other-higher') {
    dispatch({ type: 'SET_PARENT_AGI_COMPARISON', value });
    if (value === 'claimer-higher') next();
    // 'other-higher' → show auth sub-question inline; don't advance yet
  }

  function selectAuth(value: QCCustodyAuth) {
    dispatch({ type: 'SET_QC_CUSTODY_AUTH', value });
    next();
  }

  const showAuth = state.parentAGIComparison === 'other-higher';

  return (
    <QuestionShell
      title={c.title}
      hint={c.hint}
      terms={showAuth ? auth.terms : c.terms}
      onBack={back}
    >
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.parentAGIComparison === 'claimer-higher' ? 'selected' : ''}
              onClick={() => selectAGI('claimer-higher')}
            >
              {c.options['claimer-higher']}
            </button>
          </li>
          <li>
            <button
              className={state.parentAGIComparison === 'other-higher' ? 'selected' : ''}
              onClick={() => selectAGI('other-higher')}
            >
              {c.options['other-higher']}
            </button>
          </li>
        </ul>
      </div>

      {showAuth && (
        <div className="question-block">
          <p className="question-text">{auth.title}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.qcCustodyAuth === 'court-order' ? 'selected' : ''}
                onClick={() => selectAuth('court-order')}
              >
                {auth.options['court-order']}
              </button>
            </li>
            <li>
              <button
                className={state.qcCustodyAuth === 'form8332' ? 'selected' : ''}
                onClick={() => selectAuth('form8332')}
              >
                {auth.options.form8332}
              </button>
            </li>
            <li>
              <button
                className={state.qcCustodyAuth === 'no' ? 'selected' : ''}
                onClick={() => selectAuth('no')}
              >
                {auth.options.no}
              </button>
            </li>
          </ul>
        </div>
      )}
    </QuestionShell>
  );
}
