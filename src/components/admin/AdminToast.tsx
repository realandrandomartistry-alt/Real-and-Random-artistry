import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export interface ToastNotice {
  type: 'success' | 'error';
  message: string;
}

interface AdminToastProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

export function AdminToast({ notice, onDismiss }: AdminToastProps) {
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(onDismiss, 4500);
    return () => window.clearTimeout(timer);
  }, [notice, onDismiss]);

  if (!notice) return null;

  const isSuccess = notice.type === 'success';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[70] max-w-sm w-[calc(100vw-2.5rem)] rounded border px-4 py-3 flex items-start gap-3 animate-scale-in ${
        isSuccess
          ? 'bg-light-surface-container-lowest border-whatsapp/40 text-light-on-surface'
          : 'bg-light-error-container border-light-error/30 text-light-on-error-container'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 text-whatsapp shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <AlertCircle className="w-4 h-4 text-light-error shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <p className="font-body text-body-md flex-1 break-words">{notice.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="shrink-0 p-0.5 rounded hover:bg-black/5 cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
