export function SkeletonRows({ rows = 6, cols = 5 }) {
  return (
    <div className="overflow-x-auto">
      <table className="table">
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r} className="border-b border-base-200">
              {Array.from({ length: cols }).map((_, c) => (
                <td key={c}>
                  <div className="h-4 bg-base-200 rounded animate-pulse" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SkeletonCards({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card bg-base-100 border border-base-300">
          <div className="card-body gap-3">
            <div className="h-4 w-1/2 bg-base-200 rounded animate-pulse" />
            <div className="h-8 w-1/3 bg-base-200 rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-base-200 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonStatCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card bg-base-100 border border-base-300">
          <div className="card-body gap-2">
            <div className="h-3 w-20 bg-base-200 rounded animate-pulse" />
            <div className="h-7 w-24 bg-base-200 rounded animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
}