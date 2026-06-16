import { Disclaimer } from '../../components/Disclaimer';
import { ResultsBreakdownChart } from '../../components/ResultsBreakdownChart';
import { WizardShell } from '../../components/WizardShell';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';
import { computeSupport, SUPPORT_CATEGORIES, type SubjectFunds, type SupportCategory } from '../../engine/calculator';
import { copy as homeCopy } from '../../homePageCopy';
import { copy } from './copy';

type FundKey = keyof SubjectFunds;

const FUND_DISPLAY: Array<{ key: FundKey; label: string }> = [
  { key: 'earnedIncome', label: 'Earned income' },
  { key: 'investmentIncome', label: 'Investment income' },
  { key: 'savingsWithdrawals', label: 'Savings withdrawals' },
  { key: 'lifeInsurance', label: 'Life insurance proceeds' },
  { key: 'giftsFromOthers', label: 'Gifts from others' },
  { key: 'educationAssistance', label: 'Education assistance' },
  { key: 'governmentFunds', label: 'Government/agency funds' },
  { key: 'other', label: 'Other' },
];

const CATEGORY_LABELS: Record<SupportCategory, string> = {
  lodging: 'Lodging',
  utilities: 'Utilities',
  food: 'Food',
  clothing: 'Clothing',
  education: 'Education',
  medical: 'Medical & dental',
  transportation: 'Transportation',
  recreation: 'Recreation',
  repairs: 'Repairs',
  housingOther: 'Housing (other)',
  other: 'Other',
};

function pad(s: string, w: number) { return s.padEnd(w); }
function padL(s: string, w: number) { return s.padStart(w); }

export function SupportResultsScreen({ onStartOver }: { onStartOver: () => void }) {
  const { state, back } = useSupportCalculator();
  const { total, results, categoryTotals } = computeSupport(state.payers);
  const c = copy.results;

  const subjectResult = results.find((r) => r.isSubject);

  const fundRows = subjectResult?.fundSources
    ? FUND_DISPLAY.filter((f) => (subjectResult.fundSources![f.key] ?? 0) > 0)
    : [];

  const fundSourcesTotal = FUND_DISPLAY.reduce(
    (sum, f) => sum + (subjectResult?.fundSources?.[f.key] ?? 0),
    0,
  );

  const categoryRows = SUPPORT_CATEGORIES.filter((cat) => categoryTotals[cat] > 0);

  // Alert computations
  const subjectContribution = subjectResult?.totalContribution ?? 0;
  const hasFundsMismatch =
    (fundSourcesTotal > 0 || subjectContribution > 0) &&
    Math.abs(subjectContribution - fundSourcesTotal) > 1;

  const zeroContributors = results.filter((r) => r.totalContribution === 0);
  const subjectMajority = (subjectResult?.percentage ?? 0) > 50;
  const majorityNonSubject = results.find((r) => !r.isSubject && r.percentage > 50);
  const msaEligible = results.filter((r) => !r.isSubject && r.percentage > 10);
  const msaScenario = !subjectMajority && !majorityNonSubject && msaEligible.length >= 2;

  const hasAlerts =
    subjectMajority || majorityNonSubject || msaScenario ||
    hasFundsMismatch || zeroContributors.length > 0;

  function downloadResults() {
    const SEP = '-'.repeat(50);
    const lines: string[] = [];
    lines.push('Support Calculator Results');
    lines.push(`Tax Year: ${state.taxYear}`);
    lines.push(`Generated: ${new Date().toLocaleDateString()}`);

    lines.push('');
    lines.push('=== Support Breakdown ===');
    lines.push(`${pad('Payer', 28)} ${padL('Amount', 12)} ${padL('Share', 8)}`);
    lines.push(SEP);
    for (const r of results) {
      const label = r.isSubject ? `${r.name} (self)` : r.name;
      lines.push(`${pad(label, 28)} ${padL(`$${r.totalContribution.toLocaleString()}`, 12)} ${padL(`${r.percentage}%`, 8)}`);
    }
    lines.push(SEP);
    lines.push(`${pad('Total', 28)} ${padL(`$${total.toLocaleString()}`, 12)} ${padL('100%', 8)}`);

    if (categoryRows.length > 0) {
      lines.push('');
      lines.push('=== Living Expenses by Category ===');
      lines.push(`${pad('Category', 28)} ${padL('Amount', 12)} ${padL('Share', 8)}`);
      lines.push(SEP);
      for (const cat of categoryRows) {
        const pct = Math.round((categoryTotals[cat] / total) * 1000) / 10;
        lines.push(`${pad(CATEGORY_LABELS[cat], 28)} ${padL(`$${categoryTotals[cat].toLocaleString()}`, 12)} ${padL(`${pct}%`, 8)}`);
      }
      lines.push(SEP);
      lines.push(`${pad('Total', 28)} ${padL(`$${total.toLocaleString()}`, 12)} ${padL('100%', 8)}`);
    }

    if (categoryRows.length > 0) {
      lines.push('');
      lines.push('=== Breakdown by Payer and Category ===');
      for (const r of results) {
        const label = r.isSubject ? `${r.name} (self)` : r.name;
        const catAmounts = categoryRows.filter((cat) => (r.amounts[cat] ?? 0) > 0);
        if (catAmounts.length === 0) continue;
        lines.push('');
        lines.push(label);
        for (const cat of catAmounts) {
          lines.push(`  ${pad(CATEGORY_LABELS[cat], 26)} ${padL(`$${(r.amounts[cat] ?? 0).toLocaleString()}`, 12)}`);
        }
        lines.push(`  ${pad('', 26)} ${padL('-'.repeat(10), 12)}`);
        lines.push(`  ${pad('Total', 26)} ${padL(`$${r.totalContribution.toLocaleString()}`, 12)}`);
      }
    }

    if (fundRows.length > 0 && subjectResult) {
      lines.push('');
      lines.push(`=== Sources of ${subjectResult.name || 'Subject'}'s Funds ===`);
      lines.push(SEP);
      for (const f of fundRows) {
        lines.push(`${pad(f.label, 28)} ${padL(`$${(subjectResult.fundSources![f.key] ?? 0).toLocaleString()}`, 12)}`);
      }
      lines.push(SEP);
      lines.push(`${pad('Total', 28)} ${padL(`$${fundSourcesTotal.toLocaleString()}`, 12)}`);
    }

    const alertLines: string[] = [];
    if (subjectMajority) alertLines.push(c.alertSubjectMajority(String(subjectResult!.percentage)));
    if (majorityNonSubject) alertLines.push(c.alertNonSubjectMajority(majorityNonSubject.name, String(majorityNonSubject.percentage)));
    if (msaScenario) alertLines.push(c.alertMSA);
    if (hasFundsMismatch) alertLines.push(c.alertFundsMismatch(subjectContribution.toLocaleString(), fundSourcesTotal.toLocaleString()));
    for (const r of zeroContributors) alertLines.push(c.alertZeroContribution(r.isSubject ? `${r.name} (subject)` : r.name));
    if (alertLines.length > 0) {
      lines.push('');
      lines.push('=== Notes ===');
      for (const a of alertLines) lines.push(`• ${a}`);
    }

    lines.push('');
    lines.push('---');
    lines.push(homeCopy.disclaimer);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = (state.subjectName || 'subject').replace(/[^a-z0-9]/gi, '-').toLowerCase();
    a.download = `support-results-${state.taxYear}-${safeName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${state.taxYear}`}>
      <h3>{c.heading}</h3>

      {total === 0 ? (
        <p className="no-amounts-message">{c.noAmountsMessage}</p>
      ) : (
        <>
          {hasAlerts && (
            <div className="results-alerts">
              {subjectMajority && (
                <div className="results-alert results-alert--info">
                  {c.alertSubjectMajority(String(subjectResult!.percentage))}
                </div>
              )}
              {majorityNonSubject && (
                <div className="results-alert results-alert--info">
                  {c.alertNonSubjectMajority(majorityNonSubject.name, String(majorityNonSubject.percentage))}
                </div>
              )}
              {msaScenario && (
                <div className="results-alert results-alert--info">
                  {c.alertMSA}
                </div>
              )}
              {hasFundsMismatch && (
                <div className="results-alert results-alert--warn">
                  {c.alertFundsMismatch(
                    subjectContribution.toLocaleString(),
                    fundSourcesTotal.toLocaleString(),
                  )}
                </div>
              )}
              {zeroContributors.map((r) => (
                <div key={r.id} className="results-alert results-alert--warn">
                  {c.alertZeroContribution(r.isSubject ? `${r.name} (subject)` : r.name)}
                </div>
              ))}
            </div>
          )}

          <div className="results-layout">
            <div className="results-layout-table">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>{c.tableHeaderPayer}</th>
                    <th className="col-num">{c.tableHeaderAmount}</th>
                    <th className="col-num">{c.tableHeaderPct}</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td>{r.isSubject ? `${r.name} (self)` : r.name}</td>
                      <td className="col-num">${r.totalContribution.toLocaleString()}</td>
                      <td className="col-num">{r.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td><strong>Total</strong></td>
                    <td className="col-num"><strong>${total.toLocaleString()}</strong></td>
                    <td className="col-num"><strong>100%</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="results-layout-chart">
              <ResultsBreakdownChart results={results} />
            </div>
          </div>

          {categoryRows.length > 0 && (
            <div className="results-section">
              <h4 className="results-section-heading">{c.categoryBreakdownHeading}</h4>
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th className="col-num">Amount ($)</th>
                    <th className="col-num">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {categoryRows.map((cat) => (
                    <tr key={cat}>
                      <td>{CATEGORY_LABELS[cat]}</td>
                      <td className="col-num">${categoryTotals[cat].toLocaleString()}</td>
                      <td className="col-num">
                        {Math.round((categoryTotals[cat] / total) * 1000) / 10}%
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td><strong>Total</strong></td>
                    <td className="col-num"><strong>${total.toLocaleString()}</strong></td>
                    <td className="col-num"><strong>100%</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}

          {categoryRows.length > 0 && (
            <div className="results-section">
              <h4 className="results-section-heading">{c.detailedBreakdownHeading}</h4>
              <div style={{ overflowX: 'auto' }}>
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>Payer</th>
                      {categoryRows.map((cat) => (
                        <th key={cat} className="col-num">{CATEGORY_LABELS[cat]}</th>
                      ))}
                      <th className="col-num">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r) => (
                      <tr key={r.id}>
                        <td>{r.isSubject ? `${r.name} (self)` : r.name}</td>
                        {categoryRows.map((cat) => (
                          <td key={cat} className="col-num">
                            {(r.amounts[cat] ?? 0) > 0 ? `$${(r.amounts[cat] ?? 0).toLocaleString()}` : '—'}
                          </td>
                        ))}
                        <td className="col-num"><strong>${r.totalContribution.toLocaleString()}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td><strong>Total</strong></td>
                      {categoryRows.map((cat) => (
                        <td key={cat} className="col-num"><strong>${categoryTotals[cat].toLocaleString()}</strong></td>
                      ))}
                      <td className="col-num"><strong>${total.toLocaleString()}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {fundRows.length > 0 && subjectResult && (
            <div className="results-section">
              <h4 className="results-section-heading">{c.fundSourcesHeading(subjectResult.name || 'Subject')}</h4>
              <table className="results-table">
                <tbody>
                  {fundRows.map((f) => (
                    <tr key={f.key}>
                      <td>{f.label}</td>
                      <td className="col-num">${(subjectResult.fundSources![f.key] ?? 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td><strong>Total</strong></td>
                    <td className="col-num"><strong>${fundSourcesTotal.toLocaleString()}</strong></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </>
      )}

      <Disclaimer />

      <div className="nav-buttons">
        <button onClick={back}>{c.back}</button>
        {total > 0 && <button onClick={downloadResults}>{c.downloadResults}</button>}
        <button onClick={onStartOver}>{c.startOver}</button>
      </div>
    </WizardShell>
  );
}
