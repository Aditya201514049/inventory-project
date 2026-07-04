import { useNavigate } from 'react-router-dom';

// Page header with title, subtitle and optional actions/back link.
export default function PageHeader({ title, subtitle, backTo, actions }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
      <div className="flex items-start gap-3 min-w-0">
        {backTo && (
          <button
            type="button"
            className="btn btn-ghost btn-sm mt-1"
            onClick={() => navigate(backTo)}
            aria-label="Go back"
          >
            ←
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight truncate">{title}</h1>
          {subtitle && (
            <p className="text-sm text-base-content/60 mt-0.5 truncate">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}