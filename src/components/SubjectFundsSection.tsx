import { useState } from 'react';
import type { SubjectFunds } from '../engine/calculator';

type FundKey = keyof SubjectFunds;

interface SubItemDef {
  key: FundKey;
  label: string;
}

interface CategoryDef {
  key: FundKey;
  label: string;
  note?: string;
  subItems?: SubItemDef[];
}

const CATEGORIES: CategoryDef[] = [
  {
    key: 'earnedIncome',
    label: 'Earned Income',
    note: '* after-tax only',
    subItems: [
      { key: 'earnedIncomeWages', label: 'Employee wages' },
      { key: 'earnedIncomeSelfEmployment', label: 'Self-employment profit' },
      { key: 'earnedIncomeTips', label: 'Tips' },
    ],
  },
  {
    key: 'investmentIncome',
    label: 'Investment Income',
    note: '* after-tax only',
    subItems: [
      { key: 'investmentSalesGains', label: 'Gains from sales/trades' },
      { key: 'investmentCapGainsDist', label: 'Capital gains distributions' },
      { key: 'investmentDividends', label: 'Dividends' },
      { key: 'investmentInterest', label: 'Interest' },
    ],
  },
  { key: 'savingsWithdrawals', label: 'Savings Withdrawals' },
  { key: 'lifeInsurance', label: 'Life Insurance Proceeds' },
  { key: 'giftsFromOthers', label: 'Gifts from Others' },
  {
    key: 'educationAssistance',
    label: 'Education Assistance',
    note: '** amount not used for tuition/books/fees',
    subItems: [
      { key: 'educationScholarship', label: 'Scholarship income' },
      { key: 'educationGrants', label: 'Grants' },
      { key: 'education529', label: '529 distributions' },
      { key: 'educationStudentLoans', label: 'Student loans' },
    ],
  },
  {
    key: 'governmentFunds',
    label: 'Government/Agency Funds',
    subItems: [
      { key: 'governmentSocialSecurity', label: 'Social Security' },
      { key: 'governmentDisability', label: 'Disability' },
      { key: 'governmentFosterCare', label: 'Foster care payments' },
      { key: 'governmentOther', label: 'Other' },
    ],
  },
  { key: 'other', label: 'Other' },
];

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

interface Props {
  subjectName: string;
  funds: SubjectFunds;
  onChange: (funds: SubjectFunds) => void;
}

export function SubjectFundsSection({ subjectName, funds, onChange }: Props) {
  const [openKeys, setOpenKeys] = useState<Set<FundKey>>(new Set());

  function toggleDetail(key: FundKey) {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  function handleSubItemChange(catKey: FundKey, subItems: SubItemDef[], subKey: FundKey, value: number) {
    const updated = { ...funds, [subKey]: value };
    const newTotal = subItems.reduce((sum, s) => sum + (s.key === subKey ? value : (funds[s.key] ?? 0)), 0);
    onChange({ ...updated, [catKey]: newTotal });
  }

  function handleTotalChange(catKey: FundKey, value: number) {
    onChange({ ...funds, [catKey]: value });
  }

  const displayName = subjectName.trim() || 'the subject';

  return (
    <div className="fund-sources-section">
      <h4 className="fund-sources-title">
        {displayName}&apos;s Funds Used for Living Expenses
      </h4>
      <p className="wizard-note">Enter annual amounts (after-tax where noted)</p>

      <div className="fund-categories">
        {CATEGORIES.map((cat) => {
          const isOpen = openKeys.has(cat.key);
          const total = funds[cat.key] ?? 0;

          return (
            <div key={cat.key} className="fund-category-row">
              <div className="fund-category-main">
                <div className="fund-category-label">
                  {cat.label}
                  {cat.note && <span className="fund-category-note"> {cat.note}</span>}
                </div>

                <div className="fund-category-right">
                  {cat.subItems && isOpen ? (
                    <span className="fund-category-total-computed">
                      ${total.toLocaleString()}
                    </span>
                  ) : (
                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      className="fund-category-input"
                      value={total || ''}
                      onChange={(e) => handleTotalChange(cat.key, parseNum(e.target.value))}
                      aria-label={cat.label}
                    />
                  )}

                  {cat.subItems && (
                    <button
                      type="button"
                      className="fund-detail-toggle"
                      onClick={() => toggleDetail(cat.key)}
                    >
                      {isOpen ? 'Hide Detail' : 'Show Detail'}
                    </button>
                  )}
                </div>
              </div>

              {cat.subItems && isOpen && (
                <div className="fund-sub-items">
                  {cat.subItems.map((sub) => (
                    <div key={sub.key} className="fund-sub-item">
                      <label htmlFor={`fund-${sub.key}`} className="fund-sub-label">
                        {sub.label}
                      </label>
                      <input
                        id={`fund-${sub.key}`}
                        type="number"
                        min="0"
                        step="1"
                        placeholder="0"
                        className="fund-sub-input"
                        value={funds[sub.key] ?? ''}
                        onChange={(e) =>
                          handleSubItemChange(cat.key, cat.subItems!, sub.key, parseNum(e.target.value))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
