import { FilingStatusProvider, useFilingStatus } from '../../context/FilingStatusContext';
import { FilingStatusResultsScreen } from './FilingStatusResultsScreen';
import { HomeCostsScreen } from './HomeCostsScreen';
import { MaritalStatusScreen } from './MaritalStatusScreen';
import { MarriageLivingSituationScreen } from './MarriageLivingSituationScreen';
import { QPAgeScreen } from './QPAgeScreen';
import { QPCheckScreen } from './QPCheckScreen';
import { QPDDDeclarationScreen } from './QPDDDeclarationScreen';
import { QPGrossIncomeScreen } from './QPGrossIncomeScreen';
import { QPJointReturnScreen } from './QPJointReturnScreen';
import { QPMarriedScreen } from './QPMarriedScreen';
import { QPParentCheckScreen } from './QPParentCheckScreen';
import { QPParentHomeCostsScreen } from './QPParentHomeCostsScreen';
import { QPProviderScreen } from './QPProviderScreen';
import { QPRelationshipScreen } from './QPRelationshipScreen';
import { QPResidencyScreen } from './QPResidencyScreen';
import { QPSupportScreen } from './QPSupportScreen';
import { QSSChildScreen } from './QSSChildScreen';
import { QSSChildAgeScreen } from './QSSChildAgeScreen';
import { QSSChildSupportScreen } from './QSSChildSupportScreen';
import { SpouseResidencyScreen } from './SpouseResidencyScreen';
import { QSSMFJYearScreen } from './QSSMFJYearScreen';
import { WidowedYearScreen } from './WidowedYearScreen';

function WizardRouter({ onBack }: { onBack: () => void }) {
  const { currentStep } = useFilingStatus();

  switch (currentStep) {
    case 'marital-status':              return <MaritalStatusScreen onBack={onBack} />;
    case 'widowed-year':                return <WidowedYearScreen />;
    case 'spouse-residency':            return <SpouseResidencyScreen />;
    case 'marriage-living-situation':   return <MarriageLivingSituationScreen />;
    case 'qss-mfj-year':               return <QSSMFJYearScreen />;
    case 'qss-child':                  return <QSSChildScreen />;
    case 'qss-child-age':              return <QSSChildAgeScreen />;
    case 'qss-child-support':          return <QSSChildSupportScreen />;
    case 'home-costs':                 return <HomeCostsScreen />;
    case 'qp-check':                   return <QPCheckScreen />;
    case 'qp-dd-declaration':          return <QPDDDeclarationScreen />;
    case 'qp-relationship':            return <QPRelationshipScreen />;
    case 'qp-residency':               return <QPResidencyScreen />;
    case 'qp-age':                     return <QPAgeScreen />;
    case 'qp-support':                 return <QPSupportScreen />;
    case 'qp-married':                 return <QPMarriedScreen />;
    case 'qp-joint-return':            return <QPJointReturnScreen />;
    case 'qp-gross-income':            return <QPGrossIncomeScreen />;
    case 'qp-provider':                return <QPProviderScreen />;
    case 'qp-parent-check':            return <QPParentCheckScreen />;
    case 'qp-parent-home-costs':       return <QPParentHomeCostsScreen />;
    case 'results':                    return <FilingStatusResultsScreen onRestart={onBack} />;
  }
}

export function FilingStatusWizard({ taxYear, onBack }: { taxYear: number; onBack: () => void }) {
  return (
    <FilingStatusProvider taxYear={taxYear}>
      <WizardRouter onBack={onBack} />
    </FilingStatusProvider>
  );
}
