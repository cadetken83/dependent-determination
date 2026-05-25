import { useState } from 'react';
import { definitions } from '../content/definitions';

interface Props {
  id: string;
  children?: React.ReactNode;
}

export function Defn({ id, children }: Props) {
  const [open, setOpen] = useState(false);
  const def = definitions[id];
  if (!def) return <>{children}</>;
  return (
    <span className="defn">
      <button
        className="defn-trigger"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
      >
        {children ?? def.term}
      </button>
      {open && <span className="defn-panel">{def.body}</span>}
    </span>
  );
}
