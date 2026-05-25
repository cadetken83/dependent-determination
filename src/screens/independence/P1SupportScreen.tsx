import { useState } from 'react';
import { QuestionShell } from '../../components/QuestionShell';
import { useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { copy } from './copy';

function PctEntry({
  onSubmit,
}: {
  onSubmit: (claimerPct: number, selfPct: number) => void;
}) {
  const [claimerPct, setClaimerPct] = useState('');
  const [selfPct, setSelfPct]       = useState('');
  const [othersPct, setOthersPct]   = useState('');
  const [highConfirmed, setHighConfirmed] = useState(false);

  const cp = parseFloat(claimerPct);
  const sp = parseFloat(selfPct);
  const op = parseFloat(othersPct);
  const allFilled = !isNaN(cp) && !isNaN(sp) && !isNaN(op);
  const total = allFilled ? cp + sp + op : NaN;
  const valid = allFilled && cp >= 0 && sp >= 0 && op >= 0 && Math.round(total) === 100;
  const hasHighValue = allFilled && (cp >= 50 || sp > 50);
  const canContinue = valid && (!hasHighValue || highConfirmed);

  function resetConfirm() { setHighConfirmed(false); }

  const pc = copy.p1Support.pctEntry;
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
          {pc.selfLabel}
          <input
            type="number"
            min={0}
            max={100}
            value={selfPct}
            onChange={(e) => { setSelfPct(e.target.value); resetConfirm(); }}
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
          {sp > 50  && <p>{pc.highValueSelf(sp)}</p>}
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
      <button disabled={!canContinue} onClick={() => onSubmit(cp, sp)}>
        {copy.shared.continue}
      </button>
    </div>
  );
}

export function P1SupportScreen({ onBack }: { onBack: () => void }) {
  const { state, dispatch, next } = useIndependenceCheck();

  function select(value: 'more-than-half' | 'half-or-less' | 'unsure') {
    dispatch({ type: 'SET_P1_PROVIDED_OWN_SUPPORT', value });
    if (value !== 'unsure') next();
  }

  return (
    <QuestionShell
      title={copy.p1Support.title(state.taxYear)}
      hint={copy.p1Support.hint}
      terms={copy.p1Support.terms}
      onBack={onBack}
    >
      <ul className="option-list">
        <li>
          <button
            className={state.p1ProvidedOwnSupport === 'more-than-half' ? 'selected' : undefined}
            onClick={() => select('more-than-half')}
          >
            {copy.p1Support.options.moreThanHalf}
          </button>
        </li>
        <li>
          <button
            className={state.p1ProvidedOwnSupport === 'half-or-less' ? 'selected' : undefined}
            onClick={() => select('half-or-less')}
          >
            {copy.p1Support.options.halfOrLess}
          </button>
        </li>
        <li>
          <button
            className={state.p1ProvidedOwnSupport === 'unsure' ? 'selected' : undefined}
            onClick={() => select('unsure')}
          >
            {copy.p1Support.options.unsure}
          </button>
        </li>
      </ul>
      {state.p1ProvidedOwnSupport === 'unsure' && (
        <PctEntry
          onSubmit={(claimerPct, selfPct) => {
            dispatch({ type: 'SET_P1_SUPPORT_PERCENTAGES', selfPct, claimerPct });
            next();
          }}
        />
      )}
    </QuestionShell>
  );
}
