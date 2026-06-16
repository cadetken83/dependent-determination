import { useState } from 'react';
import { Disclaimer } from './components/Disclaimer';
import { copy } from './homePageCopy';
import { DEFAULT_TAX_YEAR, SUPPORTED_TAX_YEARS } from './engine/taxYear';
import type { Flow } from './types';

interface AppSelectorProps {
  onSelect: (flow: Flow, taxYear: number) => void;
}

export function AppSelector({ onSelect }: AppSelectorProps) {
  const [taxYear, setTaxYear] = useState(DEFAULT_TAX_YEAR);

  return (
    <div>
      <h1>{copy.title}</h1>
      <p className="intro">{copy.intro}</p>
      <ul className="key-considerations">
        {copy.considerations.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
      <div className="tax-year-selector">
        <label htmlFor="tax-year">{copy.taxYearLabel}</label>
        <select
          id="tax-year"
          value={taxYear}
          onChange={(e) => setTaxYear(Number(e.target.value))}
        >
          {SUPPORTED_TAX_YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>
      <div className="flow-options">
        <button onClick={() => onSelect('dependent', taxYear)}>
          {copy.flows.dependent}
        </button>
        <button onClick={() => onSelect('independence', taxYear)}>
          {copy.flows.independence}
        </button>
        <button onClick={() => onSelect('support', taxYear)}>
          {copy.flows.support}
        </button>
      </div>
      <Disclaimer />
    </div>
  );
}
