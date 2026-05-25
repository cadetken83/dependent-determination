import { useState } from 'react';
import { QuestionShell } from '../../components/QuestionShell';
import { useDependentDetermination } from '../../context/DependentDeterminationContext';
import type { QRSupportTier, SupportTier } from '../../engine/determiner';
import { copy } from './copy';

const cs = copy.support;

type Phase = 'qc' | 'qr';

const QC_OPTIONS: { value: SupportTier; label: string }[] = [
  { value: 'all',          label: cs.qcOptions.all },
  { value: 'most',         label: cs.qcOptions.most },
  { value: 'unclear',      label: cs.qcOptions.unclear },
  { value: 'self-partial', label: cs.qcOptions['self-partial'] },
  { value: 'self',         label: cs.qcOptions.self },
];

const QR_OPTIONS: { value: QRSupportTier; label: string }[] = [
  { value: 'all',  label: cs.qrOptions.all },
  { value: 'most', label: cs.qrOptions.most },
  { value: 'a3',   label: cs.qrOptions.a3 },
  { value: 'a4',   label: cs.qrOptions.a4 },
  { value: 'self', label: cs.qrOptions.self },
];

const cp = cs.pctEntry;

// Shared inline percentage entry with ≥50% confirmation guard
function PctEntry({ onSubmit }: { onSubmit: (taxpayerPct: number, subjectPct: number) => void }) {
  const [taxpayerPct, setTaxpayerPct] = useState('');
  const [subjectPct, setSubjectPct] = useState('');
  const [othersPct, setOthersPct] = useState('');
  const [highConfirmed, setHighConfirmed] = useState(false);

  const tp = parseFloat(taxpayerPct);
  const sp = parseFloat(subjectPct);
  const op = parseFloat(othersPct);
  const allFilled = !isNaN(tp) && !isNaN(sp) && !isNaN(op);
  const total = allFilled ? tp + sp + op : NaN;
  const valid = allFilled && tp >= 0 && sp >= 0 && op >= 0 && Math.round(total) === 100;
  const hasHighValue = allFilled && (tp >= 50 || sp >= 50);
  const canContinue = valid && (!hasHighValue || highConfirmed);

  function resetConfirm() { setHighConfirmed(false); }

  return (
    <div className="a3-pct-entry">
      <p>{cp.intro}</p>
      <div className="a3-pct-fields">
        <label>
          {cp.taxpayerLabel}
          <input
            type="number"
            min={0}
            max={100}
            value={taxpayerPct}
            onChange={(e) => { setTaxpayerPct(e.target.value); resetConfirm(); }}
          />
        </label>
        <label>
          {cp.subjectLabel}
          <input
            type="number"
            min={0}
            max={100}
            value={subjectPct}
            onChange={(e) => { setSubjectPct(e.target.value); resetConfirm(); }}
          />
        </label>
        <label>
          {cp.othersLabel}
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
        <p className="validation-error">
          {cp.validationError(total)}
        </p>
      )}
      {allFilled && hasHighValue && (
        <div className="validation-warning">
          {tp >= 50 && <p>{cp.highTaxpayer(tp)}</p>}
          {sp >= 50 && <p>{cp.highSubject(sp)}</p>}
          <label>
            <input
              type="checkbox"
              checked={highConfirmed}
              onChange={(e) => setHighConfirmed(e.target.checked)}
            />
            {' '}{cp.confirm}
          </label>
        </div>
      )}
      <button disabled={!canContinue} onClick={() => onSubmit(tp, sp)}>
        {cp.continue}
      </button>
    </div>
  );
}

export function SupportTieredScreen({ phase }: { phase: Phase }) {
  const { state, dispatch, next, back } = useDependentDetermination();

  function selectQC(value: SupportTier) {
    dispatch({ type: 'SET_QC_SUPPORT_TIER', value });
    if (value !== 'unclear') {
      next();
    }
  }

  function selectQR(value: QRSupportTier) {
    dispatch({ type: 'SET_QR_SUPPORT_TIER', value });
    if (value !== 'a3') {
      next();
    }
  }

  const question = phase === 'qc' ? cs.qcQuestion : cs.qrQuestion;

  if (phase === 'qc') {
    const qcNotes = (state.ageBranch === 'under-19' || state.ageBranch === 'under-24-student')
      ? [cs.fosterCareNote, cs.scholarshipNote]
      : [cs.fosterCareNote];
    return (
      <QuestionShell title={question} notes={qcNotes} terms={cs.terms} onBack={back}>
        <ul className="option-list">
          {QC_OPTIONS.map((opt) => (
            <li key={opt.value}>
              <button
                className={state.qcSupportTier === opt.value ? 'selected' : undefined}
                onClick={() => selectQC(opt.value)}
              >
                {opt.label}
              </button>
            </li>
          ))}
        </ul>
        {state.qcSupportTier === 'unclear' && (
          <PctEntry
            onSubmit={(tp, sp) => {
              dispatch({ type: 'SET_QC_SUPPORT_PERCENTAGES', taxpayerPct: tp, subjectPct: sp });
              next();
            }}
          />
        )}
      </QuestionShell>
    );
  }

  const qrNotes = (state.ageBranch === 'under-19' || state.ageBranch === 'under-24-student')
    ? [cs.fosterCareNote, cs.scholarshipNote]
    : [cs.fosterCareNote];
  return (
    <QuestionShell title={question} notes={qrNotes} terms={cs.terms} onBack={back}>
      <ul className="option-list">
        {QR_OPTIONS.map((opt) => (
          <li key={opt.value}>
            <button
              className={state.qrSupportTier === opt.value ? 'selected' : undefined}
              onClick={() => selectQR(opt.value)}
            >
              {opt.label}
            </button>
          </li>
        ))}
      </ul>
      {state.qrSupportTier === 'a3' && (
        <PctEntry
          onSubmit={(tp, sp) => {
            dispatch({ type: 'SET_QR_SUPPORT_PERCENTAGES', taxpayerPct: tp, subjectPct: sp });
            next();
          }}
        />
      )}
    </QuestionShell>
  );
}
