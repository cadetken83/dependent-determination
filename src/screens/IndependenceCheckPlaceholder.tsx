import { WizardShell } from '../components/WizardShell';

interface Props {
  taxYear: number;
  onBack: () => void;
}

export function IndependenceCheckPlaceholder({ taxYear, onBack }: Props) {
  return (
    <WizardShell title="Can someone claim me?" subtitle={`Tax Year ${taxYear}`}>
      <p>Independence Check — coming in a later slice.</p>
      <button onClick={onBack}>← Back</button>
    </WizardShell>
  );
}
