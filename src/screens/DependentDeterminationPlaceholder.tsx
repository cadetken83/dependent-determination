import { WizardShell } from '../components/WizardShell';

interface Props {
  taxYear: number;
  onBack: () => void;
}

export function DependentDeterminationPlaceholder({ taxYear, onBack }: Props) {
  return (
    <WizardShell title="Can I claim someone?" subtitle={`Tax Year ${taxYear}`}>
      <p>Dependent Determination — coming in the next slice.</p>
      <button onClick={onBack}>← Back</button>
    </WizardShell>
  );
}
