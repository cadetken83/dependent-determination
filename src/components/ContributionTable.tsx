import { useState } from 'react';
import type { Payer, HousingContribution } from '../engine/calculator';

interface Props {
  payers: Payer[];
  total: number;
  contributions: HousingContribution[];
  onChange: (contributions: HousingContribution[]) => void;
  onAddPayer: (name: string) => void;
}

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

export function ContributionTable({ payers, total, contributions, onChange, onAddPayer }: Props) {
  const [newPayerName, setNewPayerName] = useState('');
  const [addingPayer, setAddingPayer] = useState(false);
  const [draftPcts, setDraftPcts] = useState<Record<string, string>>({});

  const allocated = contributions.reduce((sum, c) => sum + c.amount, 0);
  const unallocated = total - allocated;

  function getAmount(payerId: string): number {
    return contributions.find((c) => c.payerId === payerId)?.amount ?? 0;
  }

  function setAmount(payerId: string, amount: number) {
    const safe = isNaN(amount) ? 0 : amount;
    const capped = Math.min(Math.max(0, Math.round(safe)), total);
    const next = contributions.filter((c) => c.payerId !== payerId);
    next.push({ payerId, amount: capped });
    onChange(next);
  }

  function setPct(payerId: string, pct: number) {
    const amount = Math.round((pct / 100) * total);
    setAmount(payerId, amount);
  }

  function handleAddPayer() {
    const name = newPayerName.trim();
    if (!name) return;
    onAddPayer(name);
    setNewPayerName('');
    setAddingPayer(false);
  }

  return (
    <div className="contribution-table">
      <table className="category-inputs">
        <thead>
          <tr>
            <th>Payer</th>
            <th>Annual ($)</th>
            <th>Share (%)</th>
          </tr>
        </thead>
        <tbody>
          {payers.map((p) => {
            const amt = getAmount(p.id);
            const pct = total > 0 ? Math.round((amt / total) * 1000) / 10 : 0;
            return (
              <tr key={p.id}>
                <td>{p.isSubject ? `${p.name} (themselves)` : p.name}</td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max={total}
                    step="1"
                    placeholder="0"
                    value={amt || ''}
                    onChange={(e) => setAmount(p.id, parseNum(e.target.value))}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    placeholder="0"
                    value={draftPcts[p.id] ?? (pct || '')}
                    onChange={(e) => setDraftPcts((d) => ({ ...d, [p.id]: e.target.value }))}
                    onBlur={(e) => {
                      setDraftPcts((d) => { const n = { ...d }; delete n[p.id]; return n; });
                      if (e.target.value !== '') setPct(p.id, parseNum(e.target.value));
                    }}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className={unallocated === 0 ? 'allocated-complete' : 'allocated-partial'}>
            <td><strong>Remaining</strong></td>
            <td>
              <strong>
                {unallocated < 0 ? '-' : ''}${Math.abs(unallocated).toLocaleString()}
              </strong>
            </td>
            <td>
              <strong>
                {total > 0 ? `${Math.round(Math.abs(unallocated / total) * 1000) / 10}%` : '—'}
              </strong>
            </td>
          </tr>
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
  );
}
