import { useState } from 'react';
import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { copy } from './copy';

const pc = copy.preCheck;

type CitizenshipOption = 'us-citizen' | 'us-national' | 'us-resident-alien' | 'canada-mexico' | 'none';

const CITIZENSHIP_OPTIONS: { value: CitizenshipOption; label: string; qualifies: boolean }[] = [
  { value: 'us-citizen',           label: pc.citizenshipOptions.usCitizen,           qualifies: true },
  { value: 'us-national',          label: pc.citizenshipOptions.usNational,          qualifies: true },
  { value: 'us-resident-alien',    label: pc.citizenshipOptions.usResidentAlien,    qualifies: true },
  { value: 'canada-mexico',        label: pc.citizenshipOptions.canadaMexicoResident, qualifies: true },
  { value: 'none',                 label: pc.citizenshipOptions.none,                qualifies: false },
];

export function ICPreCheckScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch, next } = useIndependenceCheck();
  const [citizenshipOption, setCitizenshipOption] = useState<CitizenshipOption | null>(null);

  function selectCitizenship(opt: CitizenshipOption, qualifies: boolean) {
    setCitizenshipOption(opt);
    dispatch({ type: 'SET_CITIZENSHIP_QUALIFIES', value: qualifies });
    if (!qualifies) next(); // routes to results
  }

  function selectMarried(value: boolean) {
    dispatch({ type: 'SET_P1_IS_MARRIED', value });
    if (!value) next(); // not married → proceed to p1-support
  }

  function selectJoint(value: boolean) {
    dispatch({ type: 'SET_P1_FILED_MFJ', value });
    if (!value) next(); // married but not joint → proceed
  }

  function selectRefundOnly(value: boolean) {
    dispatch({ type: 'SET_P1_FILED_ONLY_FOR_REFUND', value });
    next(); // false → routes to results (fail); true → proceeds to p1-support
  }

  const showMarriage = state.citizenshipQualifies === true;
  const showJoint = showMarriage && state.p1IsMarried === true;
  const showRefund = showJoint && state.p1FiledMFJ === true;

  return (
    <QuestionShell title={pc.title} terms={pc.terms} onBack={onBack} backLabel={pc.backToStart}>
      <div className="question-block">
        <p className="question-text">{pc.citizenshipQuestion}</p>
        <ul className="option-list">
          {CITIZENSHIP_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={citizenshipOption === opt.value ? 'selected' : undefined}
                onClick={() => selectCitizenship(opt.value, opt.qualifies)}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {showMarriage && (
        <div className="question-block">
          <p className="question-text">{pc.marriedQuestion}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.p1IsMarried === true ? 'selected' : undefined}
                onClick={() => selectMarried(true)}
              >
                {pc.marriedOptions.yes}
              </button>
            </li>
            <li>
              <button
                className={state.p1IsMarried === false ? 'selected' : undefined}
                onClick={() => selectMarried(false)}
              >
                {pc.marriedOptions.no}
              </button>
            </li>
          </ul>
        </div>
      )}

      {showJoint && (
        <div className="question-block">
          <p className="question-text">{pc.jointQuestion(state.taxYear)}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.p1FiledMFJ === true ? 'selected' : undefined}
                onClick={() => selectJoint(true)}
              >
                {pc.jointOptions.yes}
              </button>
            </li>
            <li>
              <button
                className={state.p1FiledMFJ === false ? 'selected' : undefined}
                onClick={() => selectJoint(false)}
              >
                {pc.jointOptions.no}
              </button>
            </li>
          </ul>
        </div>
      )}

      {showRefund && (
        <div className="question-block">
          <p className="question-text">{pc.refundQuestion}</p>
          <ul className="option-list">
            <li>
              <button
                className={state.p1FiledOnlyForRefund === true ? 'selected' : undefined}
                onClick={() => selectRefundOnly(true)}
              >
                {pc.refundOptions.yes}
              </button>
            </li>
            <li>
              <button
                className={state.p1FiledOnlyForRefund === false ? 'selected' : undefined}
                onClick={() => selectRefundOnly(false)}
              >
                {pc.refundOptions.no}
              </button>
            </li>
          </ul>
        </div>
      )}

    </QuestionShell>
  );
}
