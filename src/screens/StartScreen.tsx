import { Disclaimer } from '../components/Disclaimer';
import { HomeLink } from '../components/HomeLink';
import { copy } from '../homePageCopy';
import { SUPPORTED_TAX_YEARS } from '../engine/taxYear';
import type { Flow } from '../types';

interface StartScreenProps {
  taxYear: number;
  onTaxYearChange: (taxYear: number) => void;
  citizen: boolean;
  onCitizenChange: (citizen: boolean) => void;
  onSelect: (flow: Flow, taxYear: number) => void;
}

export function StartScreen({ taxYear, onTaxYearChange, citizen, onCitizenChange, onSelect }: StartScreenProps) {
  const sc = copy.start;

  return (
    <div>
      <HomeLink />
      <h1>{copy.title}</h1>
      <p className="intro">{sc.welcome}</p>

      <div className="setup-section">
        <p className="setup-label">{sc.setupLabel}</p>
        <div className="home-controls">
          <div className="tax-year-selector">
            <label htmlFor="tax-year">{sc.taxYearLabel}</label>
            <select
              id="tax-year"
              value={taxYear}
              onChange={(e) => onTaxYearChange(Number(e.target.value))}
            >
              {SUPPORTED_TAX_YEARS.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <label className="citizenship-check">
            <input
              type="checkbox"
              checked={citizen}
              onChange={(e) => onCitizenChange(e.target.checked)}
            />
            {sc.residencyCheckbox}
          </label>
        </div>

        {!citizen && (
          <p className="confirm-prompt">{sc.confirmPrompt}</p>
        )}
      </div>

      {copy.selector.tools.map((tool) => (
        <section key={tool.heading}>
          <p className="tool-heading">
            <strong>{tool.heading}</strong>
            <span className="tool-heading-desc"> — {tool.description}</span>
          </p>
          <div className="flow-options">
            {tool.flows.map((f) => (
              <button
                key={f.value}
                disabled={!citizen}
                onClick={() => onSelect(f.value, taxYear)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>
      ))}

      <Disclaimer />
    </div>
  );
}
