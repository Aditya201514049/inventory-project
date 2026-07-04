import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({
  open,
  title = 'Are you sure?',
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  tone = 'error',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape' && !loading) onCancel?.();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal modal-open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <div className="modal-box max-w-md">
        <div className="flex items-start gap-3">
          <div
            className={`grid place-content-center w-10 h-10 rounded-full ${
              tone === 'error' ? 'bg-error/10 text-error' : 'bg-warning/10 text-warning'
            }`}
          >
            <AlertTriangle size={18} />
          </div>
          <div className="flex-1">
            <h3 id="confirm-title" className="font-semibold text-base">
              {title}
            </h3>
            {message && (
              <p className="text-sm text-base-content/70 mt-1">{message}</p>
            )}
          </div>
        </div>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={`btn ${tone === 'error' ? 'btn-error' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <span className="loading loading-spinner loading-xs" />}
            {confirmText}
          </button>
        </div>
      </div>
      <div
        className="modal-backdrop bg-black/40"
        onClick={() => !loading && onCancel?.()}
        aria-hidden="true"
      />
    </div>
  );
}