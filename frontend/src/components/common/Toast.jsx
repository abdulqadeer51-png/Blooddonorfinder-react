import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className="toast-pill">
        <CheckCircle2 size={18} color="#22C55E" />
        <span>{message}</span>
      </div>
    </div>
  );
}
