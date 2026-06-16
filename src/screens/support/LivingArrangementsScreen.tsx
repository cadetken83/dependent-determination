import { useState } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { useSupportCalculator, newHousingPeriod } from '../../context/SupportCalculatorContext';
import type { HousingPeriod } from '../../engine/calculator';
import { copy } from './copy';

function parseNum(raw: string): number {
  const v = parseInt(raw, 10);
  return isNaN(v) ? 0 : v;
}

const OWNER_OTHER = '__other__';

interface PeriodCardProps {
  period: HousingPeriod;
  index: number;
  payers: Array<{ id: string; name: string }>;
  remainingMonths: number;
  canRemove: boolean;
  onChange: (p: HousingPeriod) => void;
  onRemove: () => void;
  onAddOwner: (name: string) => string;
}

function PeriodCard({
  period: p,
  index,
  payers,
  remainingMonths,
  canRemove,
  onChange,
  onRemove,
  onAddOwner,
}: PeriodCardProps) {
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [otherOwnerName, setOtherOwnerName] = useState('');

  function set<K extends keyof HousingPeriod>(key: K, value: HousingPeriod[K]) {
    onChange({ ...p, [key]: value });
  }

  const maxMonths = p.months + remainingMonths;
  const ownerSelectValue = showOtherInput
    ? OWNER_OTHER
    : (payers.some((py) => py.id === p.propertyOwnerId) ? p.propertyOwnerId! : '');

  function handleOwnerSelectChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = e.target.value;
    if (val === OWNER_OTHER) {
      setShowOtherInput(true);
      onChange({ ...p, propertyOwnerId: undefined });
    } else {
      setShowOtherInput(false);
      setOtherOwnerName('');
      set('propertyOwnerId', val || undefined);
    }
  }

  function commitOtherOwner() {
    const name = otherOwnerName.trim();
    if (!name) return;
    const id = onAddOwner(name);
    onChange({ ...p, propertyOwnerId: id });
    setShowOtherInput(false);
    setOtherOwnerName('');
  }

  return (
    <div className="housing-period-card">
      <div className="period-card-header">
        <input
          className="period-label-input"
          type="text"
          value={p.label ?? ''}
          placeholder={`Period ${index + 1}`}
          onChange={(e) => set('label', e.target.value || undefined)}
          aria-label={`Period ${index + 1} name`}
        />
        {canRemove && (
          <button className="remove-payer" onClick={onRemove} aria-label={`Remove period ${index + 1}`}>
            ✕
          </button>
        )}
      </div>

      <div className="period-fields">
        <div className="field-row">
          <label htmlFor={`months-${p.id}`}>Duration (months)</label>
          <input
            id={`months-${p.id}`}
            type="number"
            min="1"
            max={maxMonths}
            value={p.months || ''}
            onChange={(e) => set('months', Math.min(maxMonths, Math.max(1, parseNum(e.target.value))))}
            className="months-input"
          />
        </div>

        <div className="field-row">
          <label htmlFor={`occupants-${p.id}`}>Occupants (including subject)</label>
          <input
            id={`occupants-${p.id}`}
            type="number"
            min="1"
            value={p.occupants || ''}
            onChange={(e) => set('occupants', Math.max(1, parseNum(e.target.value)))}
            className="occupants-input"
          />
        </div>

        <div className="field-row">
          <span className="field-label">Property type</span>
          <div className="radio-group">
            <label>
              <input
                type="radio"
                name={`housing-type-${p.id}`}
                value="rental"
                checked={p.housingType === 'rental'}
                onChange={() => set('housingType', 'rental')}
              />
              {' '}Rental
            </label>
            <label>
              <input
                type="radio"
                name={`housing-type-${p.id}`}
                value="private-residence"
                checked={p.housingType === 'private-residence'}
                onChange={() => onChange({ ...p, housingType: 'private-residence' })}
              />
              {' '}Private residence
            </label>
          </div>
        </div>

        {p.housingType === 'private-residence' && (
          <div className="field-row">
            <label htmlFor={`owner-${p.id}`}>Property owner</label>
            <div className="owner-select-group">
              <select
                id={`owner-${p.id}`}
                value={ownerSelectValue}
                onChange={handleOwnerSelectChange}
              >
                <option value="">{copy.livingArrangements.ownerSelectDefault}</option>
                {payers.map((py) => (
                  <option key={py.id} value={py.id}>
                    {py.name}
                  </option>
                ))}
                <option value={OWNER_OTHER}>Other (not listed)…</option>
              </select>
              {showOtherInput && (
                <input
                  type="text"
                  className="other-owner-input"
                  placeholder="Owner's name"
                  value={otherOwnerName}
                  onChange={(e) => setOtherOwnerName(e.target.value)}
                  onBlur={commitOtherOwner}
                  onKeyDown={(e) => { if (e.key === 'Enter') commitOtherOwner(); }}
                  autoFocus
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function LivingArrangementsScreen() {
  const {
    state,
    addHousingPeriod,
    updateHousingPeriod,
    removeHousingPeriod,
    addPayer,
    next,
    back,
  } = useSupportCalculator();

  const { housingPeriods, payers, subjectName, taxYear } = state;

  const totalMonths = housingPeriods.reduce((sum, p) => sum + p.months, 0);
  const remainingMonths = 12 - totalMonths;
  const monthsComplete = totalMonths === 12;

  const ownerOptions = payers.map((p) => ({
    id: p.id,
    name: p.name || (p.isSubject ? 'Subject' : 'Unnamed'),
  }));

  function handleAddPeriod() {
    const id = crypto.randomUUID();
    addHousingPeriod({ ...newHousingPeriod(id), months: Math.max(1, remainingMonths) });
  }

  function handleAddOwner(name: string): string {
    const id = crypto.randomUUID();
    addPayer({ id, name, isSubject: false, amounts: {} });
    return id;
  }

  const c = copy.livingArrangements;

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${taxYear}`}>
      <h3>{c.heading(subjectName)}</h3>
      <p>{c.intro(subjectName)}</p>

      {totalMonths > 12 && (
        <p className="error-inline">Total months exceeds 12</p>
      )}
      {!monthsComplete && remainingMonths > 0 && (
        <p className="wizard-note">{remainingMonths} month{remainingMonths !== 1 ? 's' : ''} remaining</p>
      )}

      {housingPeriods.map((period, i) => (
        <PeriodCard
          key={period.id}
          period={period}
          index={i}
          payers={ownerOptions}
          remainingMonths={remainingMonths}
          canRemove={housingPeriods.length > 1}
          onChange={updateHousingPeriod}
          onRemove={() => removeHousingPeriod(period.id)}
          onAddOwner={handleAddOwner}
        />
      ))}

      {remainingMonths > 0 && (
        <button className="add-payer" style={{ marginTop: '1rem' }} onClick={handleAddPeriod}>
          {c.addPeriod}
        </button>
      )}

      <div className="nav-buttons">
        <button onClick={back}>{c.back}</button>
        <button onClick={next} disabled={!monthsComplete || totalMonths > 12}>
          {c.next}
        </button>
      </div>
    </WizardShell>
  );
}
