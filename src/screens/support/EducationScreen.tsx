import { useState, useRef, useEffect } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { ContributionTable } from '../../components/ContributionTable';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';
import type { HousingContribution, Payer } from '../../engine/calculator';
import { copy } from './copy';

const EDUCATION_SUB_ITEMS = [
  { key: 'tuition', label: 'Tuition' },
  { key: 'books', label: 'Books' },
  { key: 'equipmentSupplies', label: 'Equipment & supplies' },
  { key: 'uniforms', label: 'Uniforms' },
  { key: 'fees', label: 'Fees' },
  { key: 'other', label: 'Other' },
] as const;

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

export function EducationScreen() {
  const { state, updatePayer, addPayer, next, back } = useSupportCalculator();
  const { payers, subjectName, taxYear, primaryPayerIds } = state;

  const [eduTotal, setEduTotal] = useState(0);
  const [eduDetail, setEduDetail] = useState<Record<string, number>>({
    tuition: 0, books: 0, equipmentSupplies: 0, uniforms: 0, fees: 0, other: 0,
  });
  const [showSubDetail, setShowSubDetail] = useState(false);
  const [contributions, setContributions] = useState<HousingContribution[]>([]);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    if (showInfo) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [showInfo]);

  function getDefaultContributions(total: number): HousingContribution[] {
    if (primaryPayerIds.length > 0) {
      const n = primaryPayerIds.length;
      const perPayer = Math.floor(total / n);
      return primaryPayerIds.map((id, i) => ({
        payerId: id,
        amount: i < n - 1 ? perPayer : total - perPayer * (n - 1),
      }));
    }
    const subjectId = payers.find((p) => p.isSubject)?.id ?? 'subject';
    return [{ payerId: subjectId, amount: total }];
  }

  const effectiveContributions =
    contributions.length === 0 && eduTotal > 0
      ? getDefaultContributions(eduTotal)
      : contributions;

  const allocated = effectiveContributions.reduce((sum, c) => sum + c.amount, 0);
  const canNext = eduTotal === 0 || Math.round(allocated) === Math.round(eduTotal);

  function syncAmounts(contribs: HousingContribution[]) {
    for (const p of payers) {
      const amount = contribs.find((c) => c.payerId === p.id)?.amount ?? 0;
      updatePayer({ ...p, amounts: { ...p.amounts, education: amount } });
    }
  }

  function handleTotalChange(total: number) {
    setEduTotal(total);
    setContributions([]);
    syncAmounts(total > 0 ? getDefaultContributions(total) : []);
  }

  function handleContributionsChange(newContribs: HousingContribution[]) {
    setContributions(newContribs);
    syncAmounts(newContribs);
  }

  function handleAddPayer(name: string) {
    const id = crypto.randomUUID();
    const payer: Payer = { id, name, isSubject: false, amounts: {} };
    addPayer(payer);
  }

  const c = copy.education;

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${taxYear}`}>
      <h3>
        {c.heading(subjectName)}
        <button
          type="button"
          className="fund-info-toggle"
          onClick={() => setShowInfo(true)}
          aria-label="Info about education expenses"
        >
          ℹ
        </button>
      </h3>
      <p>{c.intro(subjectName)}</p>

      <div className="wizard-fields">
        <label>
          Total annual education expense
          <input
            type="number" min="0" step="1" placeholder="0"
            value={eduTotal || ''}
            onChange={(e) => handleTotalChange(parseNum(e.target.value))}
          />
        </label>
        <button
          className="details-toggle"
          type="button"
          onClick={() => setShowSubDetail((s) => !s)}
        >
          {showSubDetail ? '▲ Hide breakdown' : '▼ Break down by expense type'}
        </button>
        {showSubDetail && (
          <table className="category-inputs">
            <tbody>
              {EDUCATION_SUB_ITEMS.map(({ key, label }) => (
                <tr key={key}>
                  <td><label>{label}</label></td>
                  <td>
                    <input
                      type="number" min="0" step="1" placeholder="0"
                      value={eduDetail[key] || ''}
                      onChange={(e) => {
                          const next = { ...eduDetail, [key]: parseNum(e.target.value) };
                          setEduDetail(next);
                          handleTotalChange(Object.values(next).reduce((a, b) => a + b, 0));
                        }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {eduTotal > 0 && (
        <ContributionTable
          payers={payers}
          total={eduTotal}
          contributions={effectiveContributions}
          onChange={handleContributionsChange}
          onAddPayer={handleAddPayer}
        />
      )}

      <dialog ref={dialogRef} className="info-modal" onClose={() => setShowInfo(false)}>
        <h4 className="info-modal-title">{c.sectionInfo.title}</h4>
        <p className="info-modal-body">{c.sectionInfo.text}</p>
        <button type="button" className="info-modal-close" onClick={() => setShowInfo(false)}>Close</button>
      </dialog>

      {!canNext && (
        <p className="error">{c.allocationError}</p>
      )}

      <div className="nav-buttons">
        <button onClick={back}>{c.back}</button>
        <button onClick={next} disabled={!canNext}>{c.next}</button>
      </div>
    </WizardShell>
  );
}
