import { useState } from 'react';
import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import type { QRSupportTier } from '../../engine/determiner';
import { copy } from './copy';

// 'self' is excluded — Phase 1 already established the user does not provide >50% of own support
const OPTIONS: { value: QRSupportTier; label: string }[] = [
  { value: 'all',  label: copy.icSupport.options.all },
  { value: 'most', label: copy.icSupport.options.most },
  { value: 'a3',   label: copy.icSupport.options.a3 },
  { value: 'a4',   label: copy.icSupport.options.a4 },
];

function PctEntry({
  onSubmit,
}: {
  onSubmit: (claimerPct: number, userPct: number) => void;
}) {
  const [claimerPct, setClaimerPct] = useState('');
  const [userPct, setUserPct] = useState('');
  const [othersPct, setOthersPct] = useState('');
  const [highConfirmed, setHighConfirmed] = useState(false);

  const cp = parseFloat(claimerPct);
  const up = parseFloat(userPct);
  const op = parseFloat(othersPct);
  const allFilled = !isNaN(cp) && !isNaN(up) && !isNaN(op);
  const total = allFilled ? cp + up + op : NaN;
  const valid = allFilled && cp >= 0 && up >= 0 && op >= 0 && Math.round(total) === 100;
  const hasHighValue = allFilled && (cp >= 50 || up >= 50);
  const canContinue = valid && (!hasHighValue || highConfirmed);

  function resetConfirm() {
    setHighConfirmed(false);
  }

  const pc = copy.icSupport.pctEntry;
  return (
    <div className="a3-pct-entry">
      <p>{pc.intro}</p>
      <div className="a3-pct-fields">
        <label>
          {pc.claimerLabel}
          <input
            type="number"
            min={0}
            max={100}
            value={claimerPct}
            onChange={(e) => { setClaimerPct(e.target.value); resetConfirm(); }}
          />
        </label>
        <label>
          {pc.userLabel}
          <input
            type="number"
            min={0}
            max={100}
            value={userPct}
            onChange={(e) => { setUserPct(e.target.value); resetConfirm(); }}
          />
        </label>
        <label>
          {pc.othersLabel}
          <input
            type="number"
            min={0}
            max={100}
            value={othersPct}
            onChange={(e) => { setOthersPct(e.target.value); resetConfirm(); }}
          />
        </label>
      </div>
      {allFilled && !valid && (
        <p className="validation-error">{pc.validationError(total)}</p>
      )}
      {allFilled && hasHighValue && (
        <div className="validation-warning">
          {cp >= 50 && <p>{pc.highValueClaimer(cp)}</p>}
          {up >= 50 && <p>{pc.highValueUser(up)}</p>}
          <label>
            <input
              type="checkbox"
              checked={highConfirmed}
              onChange={(e) => setHighConfirmed(e.target.checked)}
            />
            {' '}{pc.confirmCheckbox}
          </label>
        </div>
      )}
      <button disabled={!canContinue} onClick={() => onSubmit(cp, up)}>
        {copy.shared.continue}
      </button>
    </div>
  );
}

export function ICSupportScreen() {
  const { state, dispatch, next, back } = useIndependenceCheck();

  function select(value: QRSupportTier) {
    dispatch({ type: 'SET_QR_SUPPORT_TIER', value });
    if (value !== 'a3') next();
  }

  const cs = copy.icSupport;
  const notes = (state.userAgeBranch === 'under-19' || state.userAgeBranch === 'under-24-student')
    ? [cs.fosterCareNote, cs.scholarshipNote]
    : [cs.fosterCareNote];

  return (
    <QuestionShell title={cs.title} hint={cs.hint} terms={cs.terms} notes={notes} onBack={back}>
      <ul className="option-list">
        {OPTIONS.map((opt) => (
          <li key={opt.value}>
            <button
              className={state.qrSupportTier === opt.value ? 'selected' : undefined}
              onClick={() => select(opt.value)}
            >
              {opt.label}
            </button>
          </li>
        ))}
      </ul>
      {state.qrSupportTier === 'a3' && (
        <PctEntry
          onSubmit={(cp, up) => {
            dispatch({ type: 'SET_QR_SUPPORT_PERCENTAGES', claimerPct: cp, userPct: up });
            next();
          }}
        />
      )}
    </QuestionShell>
  );
}
