import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import { copy } from './copy';

const c = copy.qrHousehold;

export function QRHouseholdScreen() {
  const { state, dispatch, next, back } = useDependentDetermination();

  function select(value: boolean) {
    dispatch({ type: 'SET_QR_LIVED_FULL_YEAR', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} terms={{ termIds: ['member-of-household'] }} onBack={back}>
      <ul className="option-list">
        <li>
          <button
            className={state.qrLivedFullYear === true ? 'selected' : ''}
            onClick={() => select(true)}
          >
            {c.options.yes}
          </button>
        </li>
        <li>
          <button
            className={state.qrLivedFullYear === false ? 'selected' : ''}
            onClick={() => select(false)}
          >
            {c.options.no}
          </button>
        </li>
      </ul>
    </QuestionShell>
  );
}
