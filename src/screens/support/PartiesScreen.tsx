import { useState, useRef } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';
import { copy } from './copy';

type ExtraPayer = { id: string; name: string };

export function PartiesScreen({ onBack }: { onBack: () => void }) {
  const { state, setParties, next } = useSupportCalculator();

  const [subjectName, setSubjectName] = useState(state.subjectName);
  const [isCollegeStudent, setIsCollegeStudent] = useState(state.isCollegeStudent);
  const [extraPayers, setExtraPayers] = useState<ExtraPayer[]>(() =>
    state.payers
      .filter((p) => p.id !== 'subject')
      .map((p) => ({ id: p.id, name: p.name })),
  );
  const [primaryPayerIds, setPrimaryPayerIds] = useState<string[]>(state.primaryPayerIds);
  const [newPayerName, setNewPayerName] = useState('');
  const newPayerInputRef = useRef<HTMLInputElement>(null);

  const subjectTrimmed = subjectName.trim();

  function namesMatch(a: string, b: string) {
    return !!a && !!b && a.toLowerCase() === b.toLowerCase();
  }

  function isDuplicatePayerName(name: string, excludeId: string): boolean {
    const t = name.trim();
    if (!t) return false;
    if (namesMatch(t, subjectTrimmed)) return true;
    return extraPayers.some((p) => p.id !== excludeId && namesMatch(p.name.trim(), t));
  }

  const hasPayerConflict = extraPayers.some((p) => isDuplicatePayerName(p.name, p.id));
  const newPayerIsDuplicate = isDuplicatePayerName(newPayerName, '');
  const canContinue = !!subjectTrimmed && !hasPayerConflict;

  const allNamedPayers: Array<{ id: string; name: string }> = [
    ...(subjectTrimmed ? [{ id: 'subject', name: subjectTrimmed }] : []),
    ...extraPayers.filter((p) => p.name.trim()).map((p) => ({ id: p.id, name: p.name })),
  ];

  const validPrimaryIds = primaryPayerIds.filter((id) => allNamedPayers.some((p) => p.id === id));

  function togglePrimary(id: string) {
    setPrimaryPayerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function handleNext() {
    if (!canContinue) return;
    setParties(subjectTrimmed, extraPayers, validPrimaryIds, isCollegeStudent);
    next();
  }

  function addPayer() {
    const trimmed = newPayerName.trim();
    if (!trimmed || newPayerIsDuplicate) return;
    setExtraPayers((prev) => [...prev, { id: crypto.randomUUID(), name: trimmed }]);
    setNewPayerName('');
    newPayerInputRef.current?.focus();
  }

  function updatePayer(id: string, name: string) {
    setExtraPayers((prev) => prev.map((p) => (p.id === id ? { ...p, name } : p)));
  }

  function removePayer(id: string) {
    setExtraPayers((prev) => prev.filter((p) => p.id !== id));
    setPrimaryPayerIds((prev) => prev.filter((x) => x !== id));
  }

  const c = copy.parties;

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${state.taxYear}`}>

      {/* ── Question 1: Subject ── */}
      <h3>{c.subjectQuestion}</h3>
      <p>{c.subjectIntro}</p>

      <div className="field">
        <input
          id="subject-name"
          type="text"
          placeholder={c.subjectPlaceholder}
          aria-label={c.subjectLabel}
          value={subjectName}
          onChange={(e) => setSubjectName(e.target.value)}
          autoFocus
        />
      </div>

      <div className="field">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={isCollegeStudent}
            onChange={(e) => setIsCollegeStudent(e.target.checked)}
          />
          {' '}{c.collegeStudentLabel}
        </label>
      </div>

      {/* ── Question 2: Payers ── */}
      <div className="section-break">
        <h3>{c.payersQuestion}</h3>
        <p>{c.payersIntro(subjectName)}</p>

        <table className="payers-list">
          <thead>
            <tr>
              <th className="payer-name-col">{c.payerNameHeader}</th>
              <th className="payer-primary-col" title={c.primaryHeaderTooltip}>
                {c.primaryHeader}
              </th>
              <th />
            </tr>
          </thead>
          <tbody>
            {subjectTrimmed && (
              <tr className="payer-row payer-row--subject">
                <td className="payer-name-cell">
                  <span className="payer-name">{subjectTrimmed}</span>
                  <span className="payer-badge">{c.subjectBadge}</span>
                </td>
                <td className="payer-primary-cell">
                  <input
                    type="checkbox"
                    aria-label={`Mark ${subjectTrimmed} as primary provider`}
                    checked={validPrimaryIds.includes('subject')}
                    onChange={() => togglePrimary('subject')}
                  />
                </td>
                <td className="payer-delete-cell" />
              </tr>
            )}

            {extraPayers.map((ep) => {
              const isDup = isDuplicatePayerName(ep.name, ep.id);
              return (
                <tr key={ep.id} className="payer-row">
                  <td className="payer-name-cell">
                    <input
                      type="text"
                      className={`payer-name-input${isDup ? ' input--error' : ''}`}
                      value={ep.name}
                      onChange={(e) => updatePayer(ep.id, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && newPayerInputRef.current?.focus()}
                      aria-label="Payer name"
                      title={isDup ? c.errorPayerDuplicate : undefined}
                    />
                    {isDup && <span className="error-inline">{c.errorPayerDuplicate}</span>}
                  </td>
                  <td className="payer-primary-cell">
                    {ep.name.trim() && (
                      <input
                        type="checkbox"
                        aria-label={`Mark ${ep.name || 'payer'} as primary provider`}
                        checked={validPrimaryIds.includes(ep.id)}
                        onChange={() => togglePrimary(ep.id)}
                      />
                    )}
                  </td>
                  <td className="payer-delete-cell">
                    <button
                      className="remove-payer"
                      onClick={() => removePayer(ep.id)}
                      aria-label={`Remove ${ep.name || 'payer'}`}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="add-payer-row">
          <input
            ref={newPayerInputRef}
            type="text"
            placeholder={c.addPayerPlaceholder}
            value={newPayerName}
            onChange={(e) => setNewPayerName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addPayer()}
            onBlur={addPayer}
          />
          <button className="add-payer" onClick={addPayer} disabled={!newPayerName.trim() || newPayerIsDuplicate}>
            +
          </button>
          {newPayerIsDuplicate && newPayerName.trim() && (
            <span className="error-inline">{c.errorPayerDuplicate}</span>
          )}
        </div>

        {validPrimaryIds.length > 0 && (
          <p className="wizard-note">
            {validPrimaryIds.length === 1
              ? c.primaryNoteSingular
              : c.primaryNotePlural(validPrimaryIds.length)}
            {' '}{c.privateResidenceNote}
          </p>
        )}
      </div>

      <div className="nav-buttons">
        <button onClick={onBack}>{c.back}</button>
        <button onClick={handleNext} disabled={!canContinue}>
          {c.next}
        </button>
      </div>
    </WizardShell>
  );
}
