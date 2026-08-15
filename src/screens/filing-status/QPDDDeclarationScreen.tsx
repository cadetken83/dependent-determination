import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import { copy } from './copy';

const c = copy.qpDDDeclaration;

export function QPDDDeclarationScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: 'qc' | 'qr' | 'none') {
    dispatch({ type: 'SET_QP_DD_DECLARATION', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.qpDeclaredResult === 'qc' ? 'selected' : ''}
              onClick={() => select('qc')}
            >
              {c.qc}
            </button>
          </li>
          <li>
            <button
              className={state.qpDeclaredResult === 'qr' ? 'selected' : ''}
              onClick={() => select('qr')}
            >
              {c.qr}
            </button>
          </li>
          <li>
            <button
              className={state.qpDeclaredResult === 'none' ? 'selected' : ''}
              onClick={() => select('none')}
            >
              {c.none}
            </button>
          </li>
        </ul>
      </div>
    </QuestionShell>
  );
}
