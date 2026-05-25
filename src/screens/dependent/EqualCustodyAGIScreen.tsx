import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { QCCustodyAuth } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.equalCustodyAgi;
const auth = copy.qcForm8332;

export function EqualCustodyAGIScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function selectAGI(value: 'i-will' | 'they-will') {
    dispatch({ type: 'SET_AGI_COMPARISON', value });
    if (value === 'i-will') next();
    // 'they-will' → show auth sub-question inline; don't advance yet
  }

  function selectAuth(value: QCCustodyAuth) {
    dispatch({ type: 'SET_QC_CUSTODY_AUTH', value });
    next();
  }

  const showAuth = state.agiComparison === 'they-will';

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
              className={state.agiComparison === 'i-will' ? 'selected' : ''}
              onClick={() => selectAGI('i-will')}
            >
              {c.options['i-will']}
            </button>
          </li>
          <li>
            <button
              className={state.agiComparison === 'they-will' ? 'selected' : ''}
              onClick={() => selectAGI('they-will')}
            >
              {c.options['they-will']}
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
