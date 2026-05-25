import { WizardShell } from '../components/WizardShell';

interface Props {
  taxYear: number;
  onBack: () => void;
}

export function SupportCalculatorPlaceholder({ taxYear, onBack }: Props) {
  return (
    <WizardShell title="Who provided support?" subtitle={`Tax year ${taxYear}`}>
      <p>Support Calculator — coming in a later slice.</p>
      <button onClick={onBack}>← Back</button>
    </WizardShell>
  );
}
