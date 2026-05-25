import {
  DependentDeterminationProvider,
  useDependentDetermination,
} from '../../context/DependentDeterminationContext';
import { EligibilityToClaimScreen } from './EligibilityToClaimScreen';
import { SubjectRelationshipScreen } from './SubjectRelationshipScreen';
import { MFJCheckScreen } from './MFJCheckScreen';
import { AgeScreen } from './AgeScreen';
import { ParentRelationshipScreen } from './ParentRelationshipScreen';
import { ParentCustodyScreen } from './ParentCustodyScreen';
import { NonCustodialJointSupportScreen } from './NonCustodialJointSupportScreen';
import { EqualCustodyAGIScreen } from './EqualCustodyAGIScreen';
import { QCResidencyScreen } from './QCResidencyScreen';
import { SupportTieredScreen } from './SupportTieredScreen';
import { QRHouseholdScreen } from './QRHouseholdScreen';
import { QRGrossIncomeScreen } from './QRGrossIncomeScreen';
import { DeterminerResultsScreen } from './DeterminerResultsScreen';

function WizardRouter({ onBack }: { onBack: () => void }) {
  const { currentStep } = useDependentDetermination();

  switch (currentStep) {
    case 'eligibility-to-claim':
      return <EligibilityToClaimScreen onBack={onBack} />;
    case 'subject-relationship':
      return <SubjectRelationshipScreen />;
    case 'mfj-check':
      return <MFJCheckScreen />;
    case 'age':
      return <AgeScreen />;
    case 'parent-relationship':
      return <ParentRelationshipScreen />;
    case 'parent-custody':
      return <ParentCustodyScreen />;
    case 'non-custodial-joint-support':
      return <NonCustodialJointSupportScreen />;
    case 'equal-custody-agi':
      return <EqualCustodyAGIScreen />;
    case 'qc-residency':
      return <QCResidencyScreen />;
    case 'qc-support':
      return <SupportTieredScreen phase="qc" />;
    case 'qr-gross-income':
      return <QRGrossIncomeScreen />;
    case 'qr-support':
      return <SupportTieredScreen phase="qr" />;
    case 'qr-household':
      return <QRHouseholdScreen />;
    case 'results':
      return <DeterminerResultsScreen onRestart={onBack} />;
  }
}

export function DependentDeterminationWizard({
  taxYear,
  onBack,
}: {
  taxYear: number;
  onBack: () => void;
}) {
  return (
    <DependentDeterminationProvider taxYear={taxYear}>
      <WizardRouter onBack={onBack} />
    </DependentDeterminationProvider>
  );
}
