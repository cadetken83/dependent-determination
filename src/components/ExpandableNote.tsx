import { useState } from 'react';

interface Props {
  label: string;
  children: React.ReactNode;
}

export function ExpandableNote({ label, children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="expandable-note">
      <button
        className="expandable-note-trigger"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
      >
        {label}
      </button>
      {open && <div className="expandable-note-content">{children}</div>}
    </div>
  );
}
