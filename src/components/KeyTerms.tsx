import { useState } from 'react';
import { definitions } from '../content/definitions';

function TermItem({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const def = definitions[id];
  if (!def) return null;
  return (
    <li className="key-terms-item">
      <button
        className="expandable-note-trigger"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        {def.term}
      </button>
      {open && (
        <div className="expandable-note-content">
          {def.body}
          {def.children && def.children.length > 0 && (
            <ul className="key-terms-list key-terms-children">
              {def.children.map(cid => <TermItem key={cid} id={cid} />)}
            </ul>
          )}
        </div>
      )}
    </li>
  );
}

interface Props {
  label?: string;
  termIds: string[];
}

export function KeyTerms({ label = 'Key Terms', termIds }: Props) {
  return (
    <div className="key-terms">
      <p className="key-terms-label">{label}</p>
      <ul className="key-terms-list">
        {termIds.map(id => <TermItem key={id} id={id} />)}
      </ul>
    </div>
  );
}
