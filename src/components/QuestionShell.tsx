import { ExpandableNote } from './ExpandableNote';
import { HomeLink } from './HomeLink';
import { KeyTerms } from './KeyTerms';

interface NoteConfig {
  label: string;
  body: string;
}

interface TermsConfig {
  label?: string;
  termIds: string[];
}

interface Props {
  title: string;
  badge?: string;
  subtitle?: string;
  hint?: string | string[];
  terms?: TermsConfig;
  notes?: NoteConfig[];
  onBack?: () => void;
  backLabel?: string;
  children: React.ReactNode;
}

export function QuestionShell({ title, badge, subtitle, hint, terms, notes, onBack, backLabel, children }: Props) {
  const hints = hint === undefined ? [] : Array.isArray(hint) ? hint : [hint];
  const hasNotes = notes && notes.length > 0;
  return (
    <div className="wizard-shell">
      <HomeLink />
      {badge ? (
        <div className="wizard-shell-header">
          <h2>{title}</h2>
          <span className="wizard-tax-year">{badge}</span>
        </div>
      ) : (
        <h2>{title}</h2>
      )}
      {subtitle && <p className="subtitle">{subtitle}</p>}
      {hints.map((h, i) => h ? <p key={i} className="hint">{h}</p> : null)}
      {children}
      <div className="shell-lower">
        <div className="shell-lower-main">
          {hasNotes && notes.map((n, i) => (
            <ExpandableNote key={i} label={n.label}>
              <p>{n.body}</p>
            </ExpandableNote>
          ))}
          {terms && <KeyTerms label={terms.label} termIds={terms.termIds} />}
          {onBack && (
            <div className="button-group" style={{ marginTop: '1.5rem' }}>
              <button className="back-btn" onClick={onBack}>{backLabel ?? '← Back'}</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
