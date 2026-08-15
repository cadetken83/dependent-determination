import { HomeLink } from './HomeLink';

interface WizardShellProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function WizardShell({ title, subtitle, children }: WizardShellProps) {
  return (
    <div className="wizard-shell">
      <HomeLink />
      {title && (
        <div className="wizard-shell-header">
          <h2>{title}</h2>
          {subtitle && <span className="wizard-tax-year">{subtitle}</span>}
        </div>
      )}
      {children}
    </div>
  );
}
