import { IndependenceCheckProvider, useIndependenceCheck } from '../../context/IndependenceCheckContext';
import { ClaimerRelationshipScreen } from './ClaimerRelationshipScreen';
import { ICGrossIncomeScreen } from './ICGrossIncomeScreen';
import { ICHouseholdScreen } from './ICHouseholdScreen';
import { ICParentAGIScreen } from './ICParentAGIScreen';
import { ICNonCustodialEligibilityScreen } from './ICNonCustodialEligibilityScreen';
import { ICParentCustodyScreen } from './ICParentCustodyScreen';
import { ICParentRelationshipScreen } from './ICParentRelationshipScreen';
import { ICPreCheckScreen } from './ICPreCheckScreen';
import { ICResultsScreen } from './ICResultsScreen';
import { ICSupportScreen } from './ICSupportScreen';
import { ICResidencyScreen } from './ICResidencyScreen';
import { P1SupportScreen } from './P1SupportScreen';
import { UserAgeScreen } from './UserAgeScreen';

interface Props {
  taxYear: number;
  onBack: () => void;
}

function WizardRouter({ onBack }: { onBack: () => void }) {
  const { currentStep } = useIndependenceCheck();

  switch (currentStep) {
    case 'pre-check':                return <ICPreCheckScreen onBack={onBack} />;
    case 'p1-support':               return <P1SupportScreen onBack={onBack} />;
    case 'claimer-relationship':     return <ClaimerRelationshipScreen />;
    case 'user-age':                 return <UserAgeScreen />;
    case 'parent-relationship':      return <ICParentRelationshipScreen />;
    case 'parent-custody':              return <ICParentCustodyScreen />;
    case 'non-custodial-eligibility':   return <ICNonCustodialEligibilityScreen />;
    case 'parent-agi-comparison':       return <ICParentAGIScreen />;
    case 'qc-residency':             return <ICResidencyScreen />;
    case 'qr-gross-income':          return <ICGrossIncomeScreen />;
    case 'qr-household':             return <ICHouseholdScreen />;
    case 'qr-support':               return <ICSupportScreen />;
    case 'results':                  return <ICResultsScreen onRestart={onBack} />;
  }
}

export function IndependenceCheckWizard({ taxYear, onBack }: Props) {
  return (
    <IndependenceCheckProvider taxYear={taxYear}>
      <WizardRouter onBack={onBack} />
    </IndependenceCheckProvider>
  );
}
