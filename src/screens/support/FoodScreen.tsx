import { useState, useRef, useEffect } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { ContributionTable } from '../../components/ContributionTable';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';
import { computeHousingPeriod, type HousingPeriod, type FoodContribution, type Payer } from '../../engine/calculator';
import { copy } from './copy';

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

interface FoodPeriodCardProps {
  period: HousingPeriod;
  index: number;
  subjectName: string;
  primaryPayerIds: string[];
  payers: Payer[];
  onChange: (p: HousingPeriod) => void;
  onAddPayer: (name: string) => void;
}

function FoodPeriodCard({ period: p, index, subjectName, primaryPayerIds, payers, onChange, onAddPayer }: FoodPeriodCardProps) {
  const name = subjectName || 'the subject';
  const pid = `food-${p.id}`;
  const { foodShared } = computeHousingPeriod(p);
  const subjectId = payers.find((py) => py.isSubject)?.id ?? 'subject';
  const isSingleOccupant = p.occupants === 1;

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modalInfo, setModalInfo] = useState<{ title: string; text: string } | null>(null);

  useEffect(() => {
    if (modalInfo) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [modalInfo]);

  function closeModal() { setModalInfo(null); }

  function getDefaultFoodContributions(): FoodContribution[] {
    if (foodShared === 0) return [];
    if (primaryPayerIds.length > 0) {
      const share = foodShared / primaryPayerIds.length;
      return primaryPayerIds.map((id) => ({ payerId: id, amount: Math.round(share) }));
    }
    return [{ payerId: subjectId, amount: foodShared }];
  }

  const foodContributions: FoodContribution[] =
    (p.foodContributions?.length === 0 && foodShared > 0)
      ? getDefaultFoodContributions()
      : (p.foodContributions ?? []);

  const c = copy.food;

  return (
    <div className="lodging-period-card">

      {/* ── Card header: title + meta inline ── */}
      <div className="period-header">
        <div>
          <span className="period-title">{p.label || `Period ${index + 1}`}</span>
          <span className="period-meta">
            {p.months} mo · {p.occupants} occupant{p.occupants !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════ */}
      {/* SECTION: Food                             */}
      {/* ══════════════════════════════════════════ */}
      <div className="period-section">
        <h4 className="period-section-title">
          Food
          <button
            type="button"
            className="fund-info-toggle"
            onClick={() => setModalInfo(c.sectionInfo)}
            aria-label="Info about food"
          >
            ℹ
          </button>
        </h4>

        <div className="wizard-fields">
          {isSingleOccupant ? (
            <label>
              Monthly food cost
              <input
                id={`${pid}-direct`}
                type="number" min="0" step="1" placeholder="0"
                value={p.food?.monthlyDirectFood || ''}
                onChange={(e) =>
                  onChange({ ...p, food: { monthlyDirectFood: parseNum(e.target.value) }, foodContributions: [] })
                }
              />
            </label>
          ) : (
            <>
              <div className="food-hh-row">
                <label>
                  Monthly HH food
                  <input
                    id={`${pid}-hh`}
                    type="number" min="0" step="1" placeholder="0"
                    value={p.food?.monthlyHHFood || ''}
                    onChange={(e) =>
                      onChange({ ...p, food: { ...p.food, monthlyHHFood: parseNum(e.target.value) }, foodContributions: [] })
                    }
                  />
                </label>
                <label>
                  % meals participated
                  <input
                    id={`${pid}-pct`}
                    type="number" min="0" max="100" step="1" placeholder="100"
                    value={p.food?.participationPct ?? ''}
                    onChange={(e) =>
                      onChange({ ...p, food: { ...p.food, participationPct: clamp(parseNum(e.target.value), 0, 100) }, foodContributions: [] })
                    }
                  />
                </label>
              </div>

              <label>
                {name}&apos;s direct monthly food cost
                <input
                  id={`${pid}-direct`}
                  type="number" min="0" step="1" placeholder="0"
                  value={p.food?.monthlyDirectFood || ''}
                  onChange={(e) =>
                    onChange({ ...p, food: { ...p.food, monthlyDirectFood: parseNum(e.target.value) }, foodContributions: [] })
                  }
                />
              </label>
            </>
          )}
        </div>

        {foodShared > 0 && (() => {
          const hhRaw = p.food?.monthlyHHFood ?? 0;
          const pct = p.food?.participationPct ?? 100;
          const hhMonthly = hhRaw > 0 ? (hhRaw / p.occupants) * (pct / 100) : 0;
          const directMonthly = p.food?.monthlyDirectFood ?? 0;
          const monthlyTotal = hhMonthly + directMonthly;

          const parts: string[] = [];
          if (hhRaw > 0) {
            let s = `$${hhRaw.toLocaleString()} ÷ ${p.occupants}`;
            if (pct !== 100) s += ` × ${pct}%`;
            s += ` = $${Math.round(hhMonthly).toLocaleString()}/mo HH`;
            parts.push(s);
          }
          if (directMonthly > 0) {
            parts.push(`$${Math.round(directMonthly).toLocaleString()}/mo direct`);
          }
          const monthlyStr = parts.length > 1
            ? `${parts.join(' + ')} = $${Math.round(monthlyTotal).toLocaleString()}/mo`
            : `$${Math.round(monthlyTotal).toLocaleString()}/mo`;

          return (
            <p className="support-derived">
              {name}&apos;s food support:{' '}
              <strong>${Math.round(foodShared).toLocaleString()}</strong>
              <span className="wizard-note"> · {monthlyStr} × {p.months} mo</span>
            </p>
          );
        })()}

        {foodShared > 0 ? (
          <ContributionTable
            payers={payers}
            total={foodShared}
            contributions={foodContributions}
            onChange={(c) => onChange({ ...p, foodContributions: c as FoodContribution[] })}
            onAddPayer={onAddPayer}
          />
        ) : (
          <p className="wizard-note">Enter food costs above to allocate contributions.</p>
        )}
      </div>

      <dialog ref={dialogRef} className="info-modal" onClose={closeModal}>
        <h4 className="info-modal-title">{modalInfo?.title}</h4>
        <p className="info-modal-body">{modalInfo?.text}</p>
        <button type="button" className="info-modal-close" onClick={closeModal}>Close</button>
      </dialog>

    </div>
  );
}

export function FoodScreen() {
  const { state, updateHousingPeriod, addPayer, next, back } = useSupportCalculator();
  const { housingPeriods, payers, subjectName, primaryPayerIds, taxYear } = state;

  const allAllocated = housingPeriods.every((period) => {
    const { foodShared } = computeHousingPeriod(period);
    if (foodShared === 0) return true;
    const contribs = period.foodContributions ?? [];
    if (contribs.length === 0) return true; // defaults will apply and always sum correctly
    return Math.round(contribs.reduce((sum, c) => sum + c.amount, 0)) === Math.round(foodShared);
  });
  const canNext = allAllocated;
  const displayName = subjectName;

  function handleAddPayer(name: string) {
    const id = crypto.randomUUID();
    const payer: Payer = { id, name, isSubject: false, amounts: {} };
    addPayer(payer);
  }

  const c = copy.food;

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${taxYear}`}>
      <h3>{c.heading(displayName)}</h3>
      <p>{c.intro(displayName)}</p>

      {housingPeriods.map((period, i) => (
        <FoodPeriodCard
          key={period.id}
          period={period}
          index={i}
          subjectName={subjectName}
          primaryPayerIds={primaryPayerIds}
          payers={payers}
          onChange={updateHousingPeriod}
          onAddPayer={handleAddPayer}
        />
      ))}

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
