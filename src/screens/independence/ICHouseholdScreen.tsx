import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { copy } from './copy';

export function ICHouseholdScreen() {
  const { dispatch, next, back } = useIndependenceCheck();

  function select(value: boolean) {
    dispatch({ type: 'SET_QR_LIVED_FULL_YEAR', value });
    next();
  }

  return (
    <QuestionShell title={copy.icHousehold.title} hint={copy.icHousehold.hint} terms={copy.icHousehold.terms} onBack={back}>
      <ul className="option-list">
        <li>
          <button onClick={() => select(true)}>
            {copy.icHousehold.options.yes}
          </button>
        </li>
        <li>
          <button onClick={() => select(false)}>
            {copy.icHousehold.options.no}
          </button>
        </li>
      </ul>
    </QuestionShell>
  );
}
