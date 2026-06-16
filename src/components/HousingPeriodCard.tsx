import { useState, useRef, useEffect } from 'react';
import {
  computeHousingPeriod,
  type HousingPeriod,
  type HousingContribution,
  type Payer,
} from '../engine/calculator';
import { ContributionTable } from './ContributionTable';
import { copy } from '../screens/support/copy';

interface Props {
  period: HousingPeriod;
  index: number;
  subjectName: string;
  payers: Payer[];
  primaryPayerIds: string[];
  canRemove: boolean;
  onChange: (p: HousingPeriod) => void;
  onRemove: () => void;
  onAddPayer: (name: string, payerId?: string) => void;
}

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}


export function HousingPeriodCard({
  period: p,
  index,
  subjectName,
  payers,
  primaryPayerIds,
  canRemove,
  onChange,
  onRemove,
  onAddPayer,
}: Props) {
  const name = subjectName || 'the subject';
  const pid = `period-${p.id}`;

  const [equalSplit, setEqualSplit] = useState(p.fairShareMonthly === undefined);
  const [pendingFairShare, setPendingFairShare] = useState(
    p.fairShareMonthly !== undefined ? String(p.fairShareMonthly) : '',
  );
  const [confirmingFairShare, setConfirmingFairShare] = useState(false);

  const [utilEqualSplit, setUtilEqualSplit] = useState(
    !p.utilities || p.utilities.fairShareMonthly === undefined,
  );
  const [pendingUtilFairShare, setPendingUtilFairShare] = useState(
    p.utilities?.fairShareMonthly !== undefined ? String(p.utilities.fairShareMonthly) : '',
  );
  const [confirmingUtilFairShare, setConfirmingUtilFairShare] = useState(false);
  const [showUtilBreakdown, setShowUtilBreakdown] = useState(
    p.utilities !== undefined && (
      (p.utilities.electric ?? 0) > 0 || (p.utilities.gas ?? 0) > 0 ||
      (p.utilities.waterTrash ?? 0) > 0 || (p.utilities.cableInternet ?? 0) > 0 ||
      (p.utilities.other ?? 0) > 0
    ),
  );

  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modalInfo, setModalInfo] = useState<{ title: string; text: string } | null>(null);

  useEffect(() => {
    if (modalInfo) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [modalInfo]);

  function openInfo(info: { title: string; text: string }) {
    setModalInfo(info);
  }

  function closeModal() {
    setModalInfo(null);
  }

  function set<K extends keyof HousingPeriod>(key: K, value: HousingPeriod[K]) {
    onChange({ ...p, [key]: value });
  }

  const equalShare = p.occupants > 0 ? p.monthlyAmount / p.occupants : 0;

  function handleEqualSplitChange(isEqual: boolean) {
    setEqualSplit(isEqual);
    setConfirmingFairShare(false);
    if (isEqual) onChange({ ...p, fairShareMonthly: undefined });
  }

  function handleFairShareInput(raw: string) {
    setPendingFairShare(raw);
    const val = parseFloat(raw);
    if (!isNaN(val) && val !== equalShare) {
      setConfirmingFairShare(true);
    } else {
      setConfirmingFairShare(false);
      if (!isNaN(val)) onChange({ ...p, fairShareMonthly: undefined });
    }
  }

  function confirmFairShare() {
    const val = parseFloat(pendingFairShare);
    if (!isNaN(val)) onChange({ ...p, fairShareMonthly: val });
    setConfirmingFairShare(false);
  }

  const utils = p.utilities;
  const totalUtils = utils?.monthlyTotal ?? 0;
  const utilEqualShare = p.occupants > 0 ? totalUtils / p.occupants : 0;

  function handleUtilTotalChange(raw: string) {
    const val = parseNum(raw);
    onChange({ ...p, utilities: { ...(p.utilities ?? {}), monthlyTotal: val } });
  }

  function setUtil<K extends 'electric' | 'gas' | 'waterTrash' | 'cableInternet' | 'other'>(
    key: K,
    value: number,
  ) {
    const current = p.utilities ?? { monthlyTotal: 0 };
    const updated = { ...current, [key]: value };
    const sum =
      (updated.electric ?? 0) + (updated.gas ?? 0) +
      (updated.waterTrash ?? 0) + (updated.cableInternet ?? 0) +
      (updated.other ?? 0);
    onChange({ ...p, utilities: { ...updated, monthlyTotal: sum } });
  }

  function handleUtilEqualSplitChange(isEqual: boolean) {
    setUtilEqualSplit(isEqual);
    setConfirmingUtilFairShare(false);
    if (isEqual) onChange({ ...p, utilities: { ...p.utilities!, fairShareMonthly: undefined } });
  }

  function handleUtilFairShareInput(raw: string) {
    setPendingUtilFairShare(raw);
    const val = parseFloat(raw);
    if (!isNaN(val) && val !== utilEqualShare) {
      setConfirmingUtilFairShare(true);
    } else {
      setConfirmingUtilFairShare(false);
      if (!isNaN(val)) onChange({ ...p, utilities: { ...p.utilities!, fairShareMonthly: undefined } });
    }
  }

  function confirmUtilFairShare() {
    const val = parseFloat(pendingUtilFairShare);
    if (!isNaN(val)) onChange({ ...p, utilities: { ...p.utilities!, fairShareMonthly: val } });
    setConfirmingUtilFairShare(false);
  }

  const { lodging, utilities: utilsAmt, repairs, housingOther, total: periodTotal } =
    computeHousingPeriod(p);
  const subjectId = payers.find((py) => py.isSubject)?.id ?? 'subject';
  const isPrivate = p.housingType === 'private-residence';
  const ownerName = payers.find((py) => py.id === p.propertyOwnerId)?.name;

  // Default contributions: property owner wins for lodging in private residences.
  // Primary provider(s) used for utilities, repairs, and housingOther.
  function makePrimaryDefaults(total: number): HousingContribution[] {
    if (primaryPayerIds.length === 0) return [];
    const share = total / primaryPayerIds.length;
    return primaryPayerIds.map((id) => ({ payerId: id, amount: Math.round(share) }));
  }

  function getDefaultContributions(): HousingContribution[] {
    if (lodging === 0) return [];
    if (!isPrivate) {
      // Rental: primary provider(s) pay, else subject
      if (primaryPayerIds.length > 0) return makePrimaryDefaults(lodging);
      return [{ payerId: subjectId, amount: lodging }];
    }
    if (p.propertyOwnerId) return [{ payerId: p.propertyOwnerId, amount: lodging }];
    return [];
  }

  const contributions =
    p.contributions.length === 0 && lodging > 0
      ? getDefaultContributions()
      : p.contributions;

  function getDefaultUtilityContributions(): HousingContribution[] {
    if (utilsAmt === 0) return [];
    if (primaryPayerIds.length > 0) return makePrimaryDefaults(utilsAmt);
    if (!isPrivate) return [{ payerId: subjectId, amount: utilsAmt }];
    if (p.propertyOwnerId) return [{ payerId: p.propertyOwnerId, amount: utilsAmt }];
    return [];
  }

  const utilityContributions: HousingContribution[] =
    (p.utilityContributions?.length === 0 && utilsAmt > 0)
      ? getDefaultUtilityContributions()
      : (p.utilityContributions ?? []);

  function getDefaultRepairContributions(): HousingContribution[] {
    if (repairs === 0) return [];
    if (primaryPayerIds.length > 0) return makePrimaryDefaults(repairs);
    if (p.propertyOwnerId) return [{ payerId: p.propertyOwnerId, amount: repairs }];
    return [];
  }

  const repairContributions: HousingContribution[] =
    (p.repairContributions?.length === 0 && repairs > 0)
      ? getDefaultRepairContributions()
      : (p.repairContributions ?? []);

  function getDefaultHousingOtherContributions(): HousingContribution[] {
    if (primaryPayerIds.length > 0) return makePrimaryDefaults(housingOther);
    if (p.propertyOwnerId) return [{ payerId: p.propertyOwnerId, amount: housingOther }];
    return [];
  }

  const housingOtherContributions: HousingContribution[] =
    (p.housingOtherContributions?.length === 0 && housingOther > 0)
      ? getDefaultHousingOtherContributions()
      : (p.housingOtherContributions ?? []);


  return (
    <div className="lodging-period-card">

      {/* ── Card header: title + meta inline ── */}
      <div className="period-header">
        <div>
          <span className="period-title">{p.label || `Period ${index + 1}`}</span>
          <span className="period-meta">
            {p.months} mo · {p.occupants} occupant{p.occupants !== 1 ? 's' : ''} ·{' '}
            {isPrivate ? 'Private residence' : 'Rental'}
            {isPrivate && ownerName ? ` · Owner: ${ownerName}` : ''}
          </span>
        </div>
        {canRemove && (
          <button className="remove-payer" onClick={onRemove} aria-label={`Remove period ${index + 1}`}>
            ✕
          </button>
        )}
      </div>

      {/* ══════════════════════════════════════════ */}
      {/* SECTION: Housing                          */}
      {/* ══════════════════════════════════════════ */}
      <div className="period-section">
        <h4 className="period-section-title">
          Housing
          <button type="button" className="fund-info-toggle" onClick={() => openInfo(copy.housing.sectionInfo.housing)} aria-label="Info about housing">ℹ</button>
        </h4>

        <div className="wizard-fields">
          <label>
            {isPrivate ? 'Fair monthly rental value' : 'Total monthly rent'}
            <div className="amount-with-share">
              <input
                id={`${pid}-amount`}
                type="number" min="0" step="1" placeholder="0"
                value={p.monthlyAmount || ''}
                onChange={(e) => set('monthlyAmount', parseNum(e.target.value))}
              />
              {p.occupants > 1 && p.monthlyAmount > 0 && (
                <div className="share-inline">
                  <span className="wizard-note">${Math.round(equalShare).toLocaleString()}/mo per occupant</span>
                  <label className="unequal-check">
                    <input
                      type="checkbox"
                      checked={!equalSplit}
                      onChange={(e) => handleEqualSplitChange(!e.target.checked)}
                    />
                    {name} has a different share
                  </label>
                </div>
              )}
            </div>
          </label>

          {!equalSplit && (
            <div className="fair-share-entry">
              <label>
                {name}&apos;s monthly portion
                <input
                  id={`${pid}-fairshare`}
                  type="number" min="0" step="1"
                  placeholder={String(Math.round(equalShare))}
                  value={pendingFairShare}
                  onChange={(e) => handleFairShareInput(e.target.value)}
                />
              </label>
              {confirmingFairShare && (
                <div className="confirmation-prompt">
                  <p>
                    This differs from the equal share (${Math.round(equalShare).toLocaleString()}/mo).
                    Confirm this reflects an actual space or amenity difference (e.g., larger room,
                    private bath, smaller room, no bath).
                  </p>
                  <button onClick={confirmFairShare}>Confirm</button>
                  <button onClick={() => { setConfirmingFairShare(false); setPendingFairShare(''); }}>
                    Change
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {lodging > 0 && (
          <p className="support-derived">
            {name}&apos;s lodging support:{' '}
            <strong>${lodging.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>
            <span className="wizard-note">
              {' '}· ${Math.round(p.fairShareMonthly ?? equalShare).toLocaleString()}/mo × {p.months} mo
            </span>
          </p>
        )}

        {lodging > 0 ? (
          <ContributionTable
            payers={payers}
            total={lodging}
            contributions={contributions}
            onChange={(c) => onChange({ ...p, contributions: c })}
            onAddPayer={(payerName) => onAddPayer(payerName)}
          />
        ) : (
          <p className="wizard-note">Enter housing amount above to allocate contributions.</p>
        )}
      </div>

      {/* ══════════════════════════════════════════════════ */}
      {/* SECTION: Utilities (not included in housing cost) */}
      {/* ══════════════════════════════════════════════════ */}
      <div className="period-section">
        <h4 className="period-section-title">
          Utilities <span className="period-section-optional">(not included in housing cost)</span>
          <button type="button" className="fund-info-toggle" onClick={() => openInfo(copy.housing.sectionInfo.utilities)} aria-label="Info about utilities">ℹ</button>
        </h4>

        <div className="wizard-fields">
          <label>
            Total monthly utilities
            <div className="amount-with-share">
              <input
                id={`${pid}-util-total`}
                type="number" min="0" step="1" placeholder="0"
                value={utils?.monthlyTotal || ''}
                onChange={(e) => handleUtilTotalChange(e.target.value)}
              />
              {p.occupants > 1 && totalUtils > 0 && (
                <div className="share-inline">
                  <span className="wizard-note">${Math.round(utilEqualShare).toLocaleString()}/mo per occupant</span>
                  <label className="unequal-check">
                    <input
                      type="checkbox"
                      checked={!utilEqualSplit}
                      onChange={(e) => handleUtilEqualSplitChange(!e.target.checked)}
                    />
                    {name} has a different share
                  </label>
                </div>
              )}
            </div>
            <button
              className="details-toggle"
              type="button"
              onClick={() => setShowUtilBreakdown(!showUtilBreakdown)}
            >
              {showUtilBreakdown ? '▲ Hide breakdown' : '▼ Breakdown by utility type'}
            </button>
          </label>

          {!utilEqualSplit && (
            <div className="fair-share-entry">
              <label>
                {name}&apos;s monthly utility portion
                <input
                  id={`${pid}-util-fairshare`}
                  type="number" min="0" step="1"
                  placeholder={String(Math.round(utilEqualShare))}
                  value={pendingUtilFairShare}
                  onChange={(e) => handleUtilFairShareInput(e.target.value)}
                />
              </label>
              {confirmingUtilFairShare && (
                <div className="confirmation-prompt">
                  <p>
                    This differs from the equal share (${Math.round(utilEqualShare).toLocaleString()}/mo).
                    Confirm this reflects an actual difference in usage or responsibility.
                  </p>
                  <button onClick={confirmUtilFairShare}>Confirm</button>
                  <button onClick={() => { setConfirmingUtilFairShare(false); setPendingUtilFairShare(''); }}>
                    Change
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {showUtilBreakdown && (
          <table className="category-inputs">
            <tbody>
              {([
                ['electric', 'Electric'],
                ['gas', 'Natural gas'],
                ['waterTrash', 'Water / sewage / trash'],
                ['cableInternet', 'Cable / internet'],
                ['other', 'Other'],
              ] as const).map(([key, label]) => (
                <tr key={key}>
                  <td><label htmlFor={`${pid}-util-${key}`}>{label}</label></td>
                  <td>
                    <input
                      id={`${pid}-util-${key}`}
                      type="number" min="0" step="1" placeholder="0"
                      value={(utils?.[key] ?? 0) || ''}
                      onChange={(e) => setUtil(key, parseNum(e.target.value))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {utilsAmt > 0 && (
          <p className="support-derived">
            {name}&apos;s utilities support:{' '}
            <strong>${utilsAmt.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>
            <span className="wizard-note">
              {' '}· ${Math.round(p.utilities?.fairShareMonthly ?? utilEqualShare).toLocaleString()}/mo × {p.months} mo
            </span>
          </p>
        )}

        {utilsAmt > 0 ? (
          <ContributionTable
            payers={payers}
            total={utilsAmt}
            contributions={utilityContributions}
            onChange={(c) => onChange({ ...p, utilityContributions: c })}
            onAddPayer={(payerName) => onAddPayer(payerName)}
          />
        ) : (
          <p className="wizard-note">Enter utilities total above to allocate contributions.</p>
        )}
      </div>

      {/* ══════════════════════════════════════════ */}
      {/* SECTION: Repairs (private residence only) */}
      {/* ══════════════════════════════════════════ */}
      {isPrivate && (
        <div className="period-section">
          <h4 className="period-section-title">
            Repairs
            <button type="button" className="fund-info-toggle" onClick={() => openInfo(copy.housing.sectionInfo.repairs)} aria-label="Info about repairs">ℹ</button>
          </h4>

          <div className="wizard-fields">
            <label>
              Annual home repair costs (leave blank if none)
              <input
                id={`${pid}-repairs`}
                type="number" min="0" step="1" placeholder="0"
                value={p.annualRepairs || ''}
                onChange={(e) => onChange({ ...p, annualRepairs: parseNum(e.target.value), repairContributions: [] })}
              />
            </label>
          </div>

          {repairs > 0 && (
            <p className="support-derived">
              {name}&apos;s repair support:{' '}
              <strong>${Math.round(repairs).toLocaleString()}</strong>
              <span className="wizard-note">
                {' '}· ${p.annualRepairs?.toLocaleString()}/yr ÷ 12 × {p.months} mo ÷ {p.occupants} occupants
              </span>
            </p>
          )}

          {repairs > 0 ? (
            <ContributionTable
              payers={payers}
              total={repairs}
              contributions={repairContributions}
              onChange={(c) => onChange({ ...p, repairContributions: c })}
              onAddPayer={(payerName) => onAddPayer(payerName)}
            />
          ) : (
            <p className="wizard-note">Enter repair costs above to allocate contributions.</p>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════ */}
      {/* SECTION: Other (private residence only)   */}
      {/* ══════════════════════════════════════════ */}
      {isPrivate && (
        <div className="period-section">
          <h4 className="period-section-title">
            Other
            <button type="button" className="fund-info-toggle" onClick={() => openInfo(copy.housing.sectionInfo.other)} aria-label="Info about other housing expenses">ℹ</button>
          </h4>

          <div className="wizard-fields">
            <label>
              Other annual household expenses (leave blank if none)
              <input
                id={`${pid}-housing-other`}
                type="number" min="0" step="1" placeholder="0"
                value={p.annualHousingOther || ''}
                onChange={(e) => onChange({ ...p, annualHousingOther: parseNum(e.target.value), housingOtherContributions: [] })}
              />
            </label>
          </div>

          {housingOther > 0 && (
            <p className="support-derived">
              {name}&apos;s other expense support:{' '}
              <strong>${Math.round(housingOther).toLocaleString()}</strong>
              <span className="wizard-note">
                {' '}· ${p.annualHousingOther?.toLocaleString()}/yr ÷ 12 × {p.months} mo ÷ {p.occupants} occupants
              </span>
            </p>
          )}

          {housingOther > 0 ? (
            <ContributionTable
              payers={payers}
              total={housingOther}
              contributions={housingOtherContributions}
              onChange={(c) => onChange({ ...p, housingOtherContributions: c })}
              onAddPayer={(payerName) => onAddPayer(payerName)}
            />
          ) : (
            <p className="wizard-note">Enter other expenses above to allocate contributions.</p>
          )}
        </div>
      )}

      <dialog ref={dialogRef} className="info-modal" onClose={closeModal}>
        <h4 className="info-modal-title">{modalInfo?.title}</h4>
        <p className="info-modal-body">{modalInfo?.text}</p>
        <button type="button" className="info-modal-close" onClick={closeModal}>Close</button>
      </dialog>

      {/* ── Period support summary ── */}
      {periodTotal > 0 && (
        <div className="period-subtotal">
          <strong>Determined support this period:</strong>{' '}
          ${periodTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          <span className="wizard-note">
            {' '}(lodging ${lodging.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            {utilsAmt > 0 && ` + utilities $${utilsAmt.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            {repairs > 0 && ` + repairs $${Math.round(repairs).toLocaleString()}`}
            {housingOther > 0 && ` + other $${Math.round(housingOther).toLocaleString()}`})
          </span>
        </div>
      )}

    </div>
  );
}
