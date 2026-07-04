import { Inbox, AlertCircle, RefreshCw } from 'lucide-react';

export function EmptyState({ title = 'Nothing here yet', description, action, icon: Icon = Inbox }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      <div className="grid place-content-center w-14 h-14 rounded-full bg-base-200 text-base-content/60 mb-4">
        <Icon size={24} />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && (
        <p className="text-sm text-base-content/60 mt-1 max-w-md">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4">
      <div className="grid place-content-center w-14 h-14 rounded-full bg-error/10 text-error mb-4">
        <AlertCircle size={24} />
      </div>
      <h3 className="text-base font-semibold">{message}</h3>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline mt-4 gap-2" onClick={onRetry}>
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </div>
  );
}