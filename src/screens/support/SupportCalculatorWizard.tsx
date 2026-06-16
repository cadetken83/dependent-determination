import { SupportCalculatorProvider } from '../../context/SupportCalculatorContext';
import { PartiesScreen } from './PartiesScreen';
import { SubjectFundsScreen } from './SubjectFundsScreen';
import { LivingArrangementsScreen } from './LivingArrangementsScreen';
import { HousingScreen } from './HousingScreen';
import { FoodScreen } from './FoodScreen';
import { EducationScreen } from './EducationScreen';
import { SimpleCategoriesScreen } from './SimpleCategoriesScreen';
import { SupportResultsScreen } from './SupportResultsScreen';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';

function SupportWizardInner({ onBack }: { onBack: () => void }) {
  const { currentStep } = useSupportCalculator();

  switch (currentStep) {
    case 'parties':
      return <PartiesScreen onBack={onBack} />;
    case 'subject-funds':
      return <SubjectFundsScreen />;
    case 'living-arrangements':
      return <LivingArrangementsScreen />;
    case 'housing':
      return <HousingScreen />;
    case 'food':
      return <FoodScreen />;
    case 'education':
      return <EducationScreen />;
    case 'simple-categories':
      return <SimpleCategoriesScreen />;
    case 'results':
      return <SupportResultsScreen onStartOver={onBack} />;
    default:
      return null;
  }
}

interface Props {
  taxYear: number;
  onBack: () => void;
}

export function SupportCalculatorWizard({ taxYear, onBack }: Props) {
  return (
    <SupportCalculatorProvider taxYear={taxYear}>
      <SupportWizardInner onBack={onBack} />
    </SupportCalculatorProvider>
  );
}
