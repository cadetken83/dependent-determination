import { useState } from 'react';
import { AppSelector } from './AppSelector';
import { DependentDeterminationWizard } from './screens/dependent/DependentDeterminationWizard';
import { IndependenceCheckWizard } from './screens/independence/IndependenceCheckWizard';
import { SupportCalculatorPlaceholder } from './screens/SupportCalculatorPlaceholder';
import type { Flow } from './types';

interface AppState {
  flow: Flow;
  taxYear: number;
}

export function App() {
  const [state, setState] = useState<AppState | null>(null);

  if (!state) {
    return (
      <AppSelector onSelect={(flow, taxYear) => setState({ flow, taxYear })} />
    );
  }

  const onBack = () => setState(null);

  if (state.flow === 'dependent') {
    return <DependentDeterminationWizard taxYear={state.taxYear} onBack={onBack} />;
  }
  if (state.flow === 'independence') {
    return <IndependenceCheckWizard taxYear={state.taxYear} onBack={onBack} />;
  }
  return (
    <SupportCalculatorPlaceholder taxYear={state.taxYear} onBack={onBack} />
  );
}
