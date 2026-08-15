import { useState } from 'react';
import { StartScreen } from './screens/StartScreen';
import { ToolIntroScreen } from './screens/ToolIntroScreen';
import { DependentDeterminationWizard } from './screens/dependent/DependentDeterminationWizard';
import { FilingRequirementWizard } from './screens/filing-requirement/FilingRequirementWizard';
import { FilingStatusWizard } from './screens/filing-status/FilingStatusWizard';
import { IndependenceCheckWizard } from './screens/independence/IndependenceCheckWizard';
import { SupportCalculatorWizard } from './screens/support/SupportCalculatorWizard';
import { NavigationProvider } from './context/NavigationContext';
import { DEFAULT_TAX_YEAR } from './engine/taxYear';
import type { Flow } from './types';

type AppScreen =
  | { screen: 'start' }
  | { screen: 'tool-intro'; flow: Flow; taxYear: number }
  | { screen: 'tool'; flow: Flow; taxYear: number };

export function App() {
  const [appScreen, setAppScreen] = useState<AppScreen>({ screen: 'start' });
  const [startTaxYear, setStartTaxYear] = useState(DEFAULT_TAX_YEAR);
  const [citizen, setCitizen] = useState(false);
  const goHome = () => setAppScreen({ screen: 'start' });

  return (
    <NavigationProvider goHome={goHome}>
      {renderScreen()}
    </NavigationProvider>
  );

  function renderScreen() {
    if (appScreen.screen === 'start') {
      return (
        <StartScreen
          taxYear={startTaxYear}
          onTaxYearChange={setStartTaxYear}
          citizen={citizen}
          onCitizenChange={setCitizen}
          onSelect={(flow, taxYear) => setAppScreen({ screen: 'tool-intro', flow, taxYear })}
        />
      );
    }

    if (appScreen.screen === 'tool-intro') {
      const { flow, taxYear } = appScreen;
      return (
        <ToolIntroScreen
          flow={flow}
          taxYear={taxYear}
          onBegin={() => setAppScreen({ screen: 'tool', flow, taxYear })}
          onBack={goHome}
        />
      );
    }

    const { flow, taxYear } = appScreen;
    const onBack = () => setAppScreen({ screen: 'tool-intro', flow, taxYear });

    if (flow === 'dependent') return <DependentDeterminationWizard taxYear={taxYear} onBack={onBack} />;
    if (flow === 'independence') return <IndependenceCheckWizard taxYear={taxYear} onBack={onBack} />;
    if (flow === 'filing-status') return <FilingStatusWizard taxYear={taxYear} onBack={onBack} />;
    if (flow === 'filing-requirement') return <FilingRequirementWizard taxYear={taxYear} onBack={onBack} />;
    return <SupportCalculatorWizard taxYear={taxYear} onBack={onBack} />;
  }
}
