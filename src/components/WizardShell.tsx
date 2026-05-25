interface WizardShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function WizardShell({ title, subtitle, children }: WizardShellProps) {
  return (
    <div className="wizard-shell">
      <h2>{title}</h2>
      {subtitle && <p className="subtitle">{subtitle}</p>}
      {children}
    </div>
  );
}
