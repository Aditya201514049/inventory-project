export default function Spinner({ className = '', label }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-8 ${className}`}>
      <span className="loading loading-spinner loading-md text-primary" />
      {label && <span className="text-sm text-base-content/70">{label}</span>}
    </div>
  );
}