import { Loader2 } from 'lucide-react';

/** Covers the app while a chosen file is read and drawn. Fades in after a moment, so quick files never flash it. */
export function OpeningOverlay({ name }: { name: string }) {
  return (
    <div className="opening" role="status">
      <div className="opening-card">
        <Loader2 size={18} className="spin" aria-hidden="true" />
        <span className="opening-name">Opening {name}</span>
      </div>
    </div>
  );
}
