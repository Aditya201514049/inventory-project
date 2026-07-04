export function FieldError({ error, id }) {
  if (!error) return null;
  return (
    <label id={id} className="label">
      <span className="label-text-alt text-error">{error.message || error}</span>
    </label>
  );
}

export function Field({ label, htmlFor, error, required, hint, children, className }) {
  return (
    <div className={`form-control w-full ${className || ''}`}>
      {label && (
        <label className="label" htmlFor={htmlFor}>
          <span className="label-text font-medium">
            {label} {required && <span className="text-error">*</span>}
          </span>
        </label>
      )}
      {children}
      {hint && !error && (
        <label className="label">
          <span className="label-text-alt text-base-content/50">{hint}</span>
        </label>
      )}
      {error && (
        <label className="label">
          <span className="label-text-alt text-error">
            {error.message || error}
          </span>
        </label>
      )}
    </div>
  );
}