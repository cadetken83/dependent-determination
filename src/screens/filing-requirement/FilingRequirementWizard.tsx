import { FilingRequirementProvider, useFilingRequirement } from '../../context/FilingRequirementContext';
import { AgeBlindnessScreen } from './AgeBlindnessScreen';
import { AptcScreen } from './AptcScreen';
import { DependentStatusScreen } from './DependentStatusScreen';
import { EarnedIncomeScreen } from './EarnedIncomeScreen';
import { EstimatedTaxScreen } from './EstimatedTaxScreen';
import { FilingRequirementResultScreen } from './FilingRequirementResultScreen';
import { FilingStatusScreen } from './FilingStatusScreen';
import { GrossIncomeScreen } from './GrossIncomeScreen';
import { MarketplaceCoverageScreen } from './MarketplaceCoverageScreen';
import { MsaHsaDistributionScreen } from './MsaHsaDistributionScreen';
import { SeIncomeScreen } from './SeIncomeScreen';
import { SelfEmploymentStatusScreen } from './SelfEmploymentStatusScreen';
import { SpouseAgeBlindnessScreen } from './SpouseAgeBlindnessScreen';
import { SpouseItemizesScreen } from './SpouseItemizesScreen';
import { SsBenefitsScreen } from './SsBenefitsScreen';
import { SsIncomeDetailScreen } from './SsIncomeDetailScreen';
import { UnearnedIncomeScreen } from './UnearnedIncomeScreen';
import { WithholdingScreen } from './WithholdingScreen';

function WizardRouter({ onBack }: { onBack: () => void }) {
  const { currentStep } = useFilingRequirement();

  switch (currentStep) {
    case 'filing-status':     return <FilingStatusScreen onBack={onBack} />;
    case 'dependent-status':  return <DependentStatusScreen />;
    case 'age-blindness':     return <AgeBlindnessScreen />;
    case 'spouse-age-blindness': return <SpouseAgeBlindnessScreen />;
    case 'spouse-itemizes':   return <SpouseItemizesScreen />;
    case 'ss-benefits':       return <SsBenefitsScreen />;
    case 'ss-income-detail':  return <SsIncomeDetailScreen />;
    case 'gross-income':      return <GrossIncomeScreen />;
    case 'earned-income':     return <EarnedIncomeScreen />;
    case 'unearned-income':   return <UnearnedIncomeScreen />;
    case 'self-employment-status': return <SelfEmploymentStatusScreen />;
    case 'se-income':         return <SeIncomeScreen />;
    case 'marketplace-coverage': return <MarketplaceCoverageScreen />;
    case 'aptc':              return <AptcScreen />;
    case 'msa-hsa-distribution': return <MsaHsaDistributionScreen />;
    case 'withholding':       return <WithholdingScreen />;
    case 'estimated-tax':     return <EstimatedTaxScreen />;
    case 'result':            return <FilingRequirementResultScreen onRestart={onBack} />;
  }
}

export function FilingRequirementWizard({ taxYear, onBack }: { taxYear: number; onBack: () => void }) {
  return (
    <FilingRequirementProvider taxYear={taxYear}>
      <WizardRouter onBack={onBack} />
    </FilingRequirementProvider>
  );
}
