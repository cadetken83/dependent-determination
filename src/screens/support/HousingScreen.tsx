import { WizardShell } from '../../components/WizardShell';
import { HousingPeriodCard } from '../../components/HousingPeriodCard';
import { useSupportCalculator, newHousingPeriod } from '../../context/SupportCalculatorContext';
import { computeHousingPeriod, type Payer } from '../../engine/calculator';
import { copy } from './copy';

export function HousingScreen() {
  const {
    state,
    addHousingPeriod,
    updateHousingPeriod,
    removeHousingPeriod,
    addPayer,
    next,
    back,
  } = useSupportCalculator();

  const { housingPeriods, payers, subjectName, primaryPayerIds, taxYear } = state;
  const displayName = subjectName;

  const totalMonths = housingPeriods.reduce((sum, p) => sum + p.months, 0);
  const remainingMonths = 12 - totalMonths;

  // Validation: all 12 months covered, every period with lodging/utilities > 0 has 100% allocated.
  const monthsComplete = totalMonths === 12;
  const allAllocated = housingPeriods.every((hp) => {
    const { lodging, utilities } = computeHousingPeriod(hp);
    const subjectId = payers.find((py) => py.isSubject)?.id ?? 'subject';
    const isPrivate = hp.housingType === 'private-residence';

    if (lodging > 0) {
      let contribs = hp.contributions;
      if (contribs.length === 0) {
        if (primaryPayerIds.length > 0) {
          contribs = primaryPayerIds.map((id) => ({ payerId: id, amount: lodging / primaryPayerIds.length }));
        } else if (!isPrivate) {
          contribs = [{ payerId: subjectId, amount: lodging }];
        } else if (hp.propertyOwnerId) {
          contribs = [{ payerId: hp.propertyOwnerId, amount: lodging }];
        }
      }
      if (Math.round(contribs.reduce((s, c) => s + c.amount, 0)) !== Math.round(lodging)) return false;
    }

    if (utilities > 0) {
      let contribs = hp.utilityContributions ?? [];
      if (contribs.length === 0) {
        if (primaryPayerIds.length > 0) {
          contribs = primaryPayerIds.map((id) => ({ payerId: id, amount: utilities / primaryPayerIds.length }));
        } else if (!isPrivate) {
          contribs = [{ payerId: subjectId, amount: utilities }];
        } else if (hp.propertyOwnerId) {
          contribs = [{ payerId: hp.propertyOwnerId, amount: utilities }];
        }
      }
      if (Math.round(contribs.reduce((s, c) => s + c.amount, 0)) !== Math.round(utilities)) return false;
    }

    return true;
  });
  const canNext = monthsComplete && allAllocated;

  function handleAddPeriod() {
    const id = crypto.randomUUID();
    const p = newHousingPeriod(id);
    addHousingPeriod({ ...p, months: Math.min(12, remainingMonths) });
  }

  function handleAddPayer(name: string, payerId?: string) {
    const id = payerId ?? crypto.randomUUID();
    const payer: Payer = { id, name, isSubject: false, amounts: {} };
    addPayer(payer);
  }

  const c = copy.housing;

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${taxYear}`}>
      <h3>{c.heading(displayName)}</h3>
      <p>{c.intro}</p>

      {housingPeriods.map((period, i) => (
        <HousingPeriodCard
          key={period.id}
          period={period}
          index={i}
          subjectName={subjectName}
          payers={payers}
          primaryPayerIds={primaryPayerIds}
          canRemove={housingPeriods.length > 1}
          onChange={updateHousingPeriod}
          onRemove={() => removeHousingPeriod(period.id)}
          onAddPayer={handleAddPayer}
        />
      ))}

      {remainingMonths > 0 && (
        <button className="add-payer" onClick={handleAddPeriod}>
          {c.addPeriod}
        </button>
      )}

      {!canNext && monthsComplete && !allAllocated && (
        <p className="error">{c.allocationError}</p>
      )}

      <div className="nav-buttons">
        <button onClick={back}>{c.back}</button>
        <button onClick={next} disabled={!canNext}>
          {c.next}
        </button>
      </div>
    </WizardShell>
  );
}
