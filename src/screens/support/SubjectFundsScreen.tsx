import { useState, useRef, useEffect } from 'react';
import { WizardShell } from '../../components/WizardShell';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';
import type { SubjectFunds } from '../../engine/calculator';
import { copy } from './copy';

type FundKey = keyof SubjectFunds;

interface SubItemDef {
  key: FundKey;
  label: string;
}

interface CategoryDef {
  key: FundKey;
  label: string;
  info?: string;
  collegeOnly?: boolean;
  subItems?: SubItemDef[];
}

const { categoryInfo } = copy.subjectFunds;

const CATEGORIES: CategoryDef[] = [
  {
    key: 'earnedIncome',
    label: 'Earned Income',
    info: categoryInfo.earnedIncome,
    subItems: [
      { key: 'earnedIncomeWages', label: 'Employee wages' },
      { key: 'earnedIncomeSelfEmployment', label: 'Self-employment profit' },
      { key: 'earnedIncomeTips', label: 'Tips' },
    ],
  },
  {
    key: 'investmentIncome',
    label: 'Investment Income',
    info: categoryInfo.investmentIncome,
    subItems: [
      { key: 'investmentSalesGains', label: 'Gains from sales/trades' },
      { key: 'investmentCapGainsDist', label: 'Capital gains distributions' },
      { key: 'investmentDividends', label: 'Dividends' },
      { key: 'investmentInterest', label: 'Interest' },
    ],
  },
  {
    key: 'savingsWithdrawals',
    label: 'Savings Withdrawals',
    info: categoryInfo.savingsWithdrawals,
  },
  {
    key: 'giftsFromOthers',
    label: 'Gifts from Others',
    info: categoryInfo.giftsFromOthers,
  },
  {
    key: 'educationAssistance',
    label: 'Education Funding',
    info: categoryInfo.educationFunding,
    collegeOnly: true,
    subItems: [
      { key: 'educationScholarship', label: 'Scholarship income' },
      { key: 'educationGrants', label: 'Grants' },
      { key: 'education529', label: '529 distributions' },
      { key: 'educationStudentLoans', label: "Student loans (only if in the subject's name)" },
    ],
  },
  {
    key: 'governmentFunds',
    label: 'Government / Agency Funds',
    info: categoryInfo.governmentFunds,
    subItems: [
      { key: 'governmentSocialSecurity', label: 'Social Security' },
      { key: 'governmentDisability', label: 'Disability' },
      { key: 'governmentOther', label: 'Other' },
    ],
  },
  {
    key: 'other',
    label: 'Other',
    info: categoryInfo.other,
  },
];

function parseNum(raw: string): number {
  const v = parseFloat(raw);
  return isNaN(v) ? 0 : v;
}

// Top-level keys that represent a person's own support funds (sub-items roll up into these).
const OWN_FUND_KEYS: (keyof SubjectFunds)[] = [
  'earnedIncome', 'investmentIncome', 'savingsWithdrawals',
  'giftsFromOthers', 'educationAssistance', 'governmentFunds', 'other',
];


function fmt(n: number) {
  return n.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export function SubjectFundsScreen() {
  const { state, setSubjectFunds, next, back } = useSupportCalculator();
  const { subjectName, isCollegeStudent } = state;
  const subjectPayer = state.payers.find((p) => p.isSubject);
  const [funds, setFunds] = useState<SubjectFunds>(subjectPayer?.fundSources ?? {});
  const [openKeys, setOpenKeys] = useState<Set<FundKey>>(new Set());
  const [modalInfo, setModalInfo] = useState<{ label: string; text: string } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const ownFundsTotal = OWN_FUND_KEYS.reduce((sum, k) => sum + (funds[k] ?? 0), 0);

  const displayName = subjectName.trim() || 'the subject';
  const possessive = `${subjectName.trim() || 'Subject'}'s`;
  const visibleCategories = CATEGORIES.filter((c) => !c.collegeOnly || isCollegeStudent);

  function toggleDetail(key: FundKey) {
    setOpenKeys((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }

  useEffect(() => {
    if (modalInfo) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [modalInfo]);

  function openInfo(cat: CategoryDef) {
    if (cat.info) setModalInfo({ label: cat.label, text: cat.info });
  }

  function closeModal() {
    setModalInfo(null);
  }

  function handleSubItemChange(catKey: FundKey, subItems: SubItemDef[], subKey: FundKey, value: number) {
    const updated = { ...funds, [subKey]: value };
    const newTotal = subItems.reduce(
      (sum, s) => sum + (s.key === subKey ? value : (funds[s.key] ?? 0)),
      0,
    );
    setFunds({ ...updated, [catKey]: newTotal });
  }

  function handleTotalChange(key: FundKey, value: number) {
    setFunds((prev) => ({ ...prev, [key]: value }));
  }

  function handleNext() {
    setSubjectFunds(funds);
    next();
  }

  const c = copy.subjectFunds;

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${state.taxYear}`}>
      <h3>{c.heading(displayName)}</h3>
      <p>{c.intro}</p>

      <div className="fund-categories">
        {visibleCategories.map((cat) => {
          const isOpen = openKeys.has(cat.key);
          const total = funds[cat.key] ?? 0;

          return (
            <div key={cat.key} className="fund-category-row">
              <div className="fund-category-main">
                <div className="fund-category-label">
                  {cat.label}
                  {cat.info && (
                    <button
                      type="button"
                      className="fund-info-toggle"
                      onClick={() => openInfo(cat)}
                      aria-label={`Info about ${cat.label}`}
                      title="What to include"
                    >
                      ℹ
                    </button>
                  )}
                </div>

                <div className="fund-category-value">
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
                </div>

                <div className="fund-category-toggle">
                  {cat.subItems && (
                    <button
                      type="button"
                      className="fund-detail-toggle"
                      onClick={() => toggleDetail(cat.key)}
                    >
                      {isOpen ? '▲ Hide breakdown' : '▼ Breakdown by income type'}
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

        <div className="fund-category-row fund-category-row--total">
          <div className="fund-category-main">
            <div className="fund-category-label">{c.totalLabel}</div>
            <div className="fund-category-value">
              <span className="fund-category-total-computed">${ownFundsTotal.toLocaleString()}</span>
            </div>
            <div className="fund-category-toggle" />
          </div>
        </div>
      </div>

      {ownFundsTotal > 0 && (
        <div className="funds-insight-panel">
          <div className="funds-insight-section">
            <h5 className="funds-insight-heading">{c.notesHeading}</h5>
            <ul className="funds-insight-list">
              <li>{c.notesOthersMustContribute(fmt(ownFundsTotal), possessive)}</li>
              <li>{c.notesSelfSupporting(displayName, fmt(ownFundsTotal * 2))}</li>
            </ul>
          </div>
        </div>
      )}

      <dialog ref={dialogRef} className="info-modal" onClose={closeModal}>
        <h4 className="info-modal-title">{modalInfo?.label}</h4>
        <p className="info-modal-body">{modalInfo?.text}</p>
        <button type="button" className="info-modal-close" onClick={closeModal}>
          Close
        </button>
      </dialog>

      <div className="nav-buttons">
        <button onClick={back}>{c.back}</button>
        <button onClick={handleNext}>{c.next}</button>
      </div>
    </WizardShell>
  );
}
