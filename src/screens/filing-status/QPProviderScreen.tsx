import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import { copy } from './copy';

const c = copy.qpProvider;

export function QPProviderScreen() {
  const { state, dispatch, next, back } = useFilingStatus();

  function select(value: boolean) {
    dispatch({ type: 'SET_QP_YOU_PROVIDED_OVER_HALF_SUPPORT', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} terms={c.terms} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          <li>
            <button
              className={state.qpYouProvidedOverHalfSupport === true ? 'selected' : ''}
              onClick={() => select(true)}
            >
              {c.yes}
            </button>
          </li>
          <li>
            <button
              className={state.qpYouProvidedOverHalfSupport === false ? 'selected' : ''}
              onClick={() => select(false)}
            >
              {c.no}
            </button>
          </li>
        </ul>
      </div>
    </QuestionShell>
  );
}
