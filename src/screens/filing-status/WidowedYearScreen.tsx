import { QuestionShell } from '../../components/QuestionShell';
import { useFilingStatus } from '../../context/FilingStatusContext';
import { copy } from './copy';

export function WidowedYearScreen() {
  const { state, dispatch, next, back } = useFilingStatus();
  const c = copy.widowedYear;
  const options = c.options(state.taxYear);

  type Bucket = 'this-year' | 'in-qss-window' | 'outside-qss-window';

  const resolved: Bucket | null =
    state.maritalStatus === 'spouse-died-this-year' ? 'this-year'
    : state.maritalStatus === 'spouse-died-prior-year' && state.inQSSWindow === true ? 'in-qss-window'
    : state.maritalStatus === 'spouse-died-prior-year' && state.inQSSWindow === false ? 'outside-qss-window'
    : null;

  function select(value: Bucket) {
    dispatch({ type: 'SET_WIDOWED_YEAR', value });
    next();
  }

  return (
    <QuestionShell title={c.title} hint={c.hint} notes={c.notes} onBack={back}>
      <div className="question-block">
        <ul className="option-list">
          {(Object.entries(options) as [Bucket, string][]).map(([key, label]) => (
            <li key={key}>
              <button
                className={resolved === key ? 'selected' : ''}
                onClick={() => select(key)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </QuestionShell>
  );
}
