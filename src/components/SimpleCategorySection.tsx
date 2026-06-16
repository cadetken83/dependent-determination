import { useState, useRef, useEffect } from 'react';
import type { Payer, SupportCategory } from '../engine/calculator';

interface SubExpenseItem {
  key: string;
  label: string;
}

interface Props {
  category: SupportCategory;
  categoryLabel: string;
  payers: Payer[];
  amounts: Partial<Record<string, number>>;  // payerId → amount
  onChange: (payerId: string, amount: number) => void;
  onAddPayer: (name: string) => void;
  collapsible?: boolean;
  info?: { title: string; text: string };
  subExpenses?: {
    totalLabel: string;
    total: number;
    onTotalChange: (v: number) => void;
    items: ReadonlyArray<SubExpenseItem>;
    values: Record<string, number>;
    onChange: (key: string, value: number) => void;
  };
}

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

export function SimpleCategorySection({
  category,
  categoryLabel,
  payers,
  amounts,
  onChange,
  onAddPayer,
  collapsible = true,
  info,
  subExpenses,
}: Props) {
  const [open, setOpen] = useState(!collapsible);
  const isOpen = !collapsible || open;
  const [showSubDetail, setShowSubDetail] = useState(false);
  const [addingPayer, setAddingPayer] = useState(false);
  const [newPayerName, setNewPayerName] = useState('');
  const [showInfo, setShowInfo] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (showInfo) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [showInfo]);

  const payerTotal = Object.values(amounts).reduce((sum: number, v) => sum + (v ?? 0), 0);
  const displayTotal = subExpenses ? subExpenses.total : payerTotal;
  const unallocated = subExpenses && subExpenses.total > 0 ? subExpenses.total - payerTotal : 0;

  function handleAddPayer() {
    const name = newPayerName.trim();
    if (!name) return;
    onAddPayer(name);
    setNewPayerName('');
    setAddingPayer(false);
  }

  return (
    <div className="simple-category-section">
      {collapsible && (
        <div className="category-section-header">
          <span className="category-label">
            {categoryLabel}
            {info && (
              <button
                type="button"
                className="fund-info-toggle"
                onClick={() => setShowInfo(true)}
                aria-label={`Info about ${categoryLabel}`}
              >ℹ</button>
            )}
          </span>
          <span className="category-total">
            {displayTotal > 0 ? `$${displayTotal.toLocaleString()}` : '—'}
          </span>
          <button
            type="button"
            className="collapse-toggle"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? 'Collapse' : 'Expand'}
          >
            {open ? '▲' : '▼'}
          </button>
        </div>
      )}

      {info && (
        <dialog ref={dialogRef} className="info-modal" onClose={() => setShowInfo(false)}>
          <h4 className="info-modal-title">{info.title}</h4>
          <p className="info-modal-body">{info.text}</p>
          <button type="button" className="info-modal-close" onClick={() => setShowInfo(false)}>Close</button>
        </dialog>
      )}

      {isOpen && (
        <div className="category-section-body">
          {subExpenses && (
            <div className="wizard-fields">
              <label>
                {subExpenses.totalLabel}
                <input
                  type="number" min="0" step="1" placeholder="0"
                  value={subExpenses.total || ''}
                  onChange={(e) => subExpenses.onTotalChange(parseNum(e.target.value))}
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
                    {subExpenses.items.map(({ key, label }) => (
                      <tr key={key}>
                        <td><label>{label}</label></td>
                        <td>
                          <input
                            type="number" min="0" step="1" placeholder="0"
                            value={subExpenses.values[key] || ''}
                            onChange={(e) => subExpenses.onChange(key, parseNum(e.target.value))}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          <table className="category-inputs">
            <tbody>
              {payers.map((p) => (
                <tr key={p.id}>
                  <td>
                    <label htmlFor={`${category}-${p.id}`}>
                      {p.isSubject ? `${p.name} (themselves)` : p.name}
                    </label>
                  </td>
                  <td>
                    <input
                      id={`${category}-${p.id}`}
                      type="number" min="0" step="1" placeholder="0"
                      value={amounts[p.id] ?? ''}
                      onChange={(e) => onChange(p.id, parseNum(e.target.value))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td><strong>Total</strong></td>
                <td><strong>${payerTotal.toLocaleString()}</strong></td>
              </tr>
              {unallocated > 0 && (
                <tr>
                  <td><span className="unallocated-note">Unallocated</span></td>
                  <td><span className="unallocated-note">${unallocated.toLocaleString()}</span></td>
                </tr>
              )}
            </tfoot>
          </table>

          {addingPayer ? (
            <div className="add-payer-inline">
              <input
                type="text"
                placeholder="Payer name"
                value={newPayerName}
                onChange={(e) => setNewPayerName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddPayer()}
                autoFocus
              />
              <button onClick={handleAddPayer} disabled={!newPayerName.trim()}>Add</button>
              <button onClick={() => { setAddingPayer(false); setNewPayerName(''); }}>Cancel</button>
            </div>
          ) : (
            <button className="add-payer" onClick={() => setAddingPayer(true)}>+ Add payer</button>
          )}
        </div>
      )}
    </div>
  );
}
