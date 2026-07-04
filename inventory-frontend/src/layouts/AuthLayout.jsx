import { Outlet, Link } from 'react-router-dom';
import { Package } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="grid place-content-center w-10 h-10 rounded-xl bg-primary text-primary-content">
              <Package size={20} />
            </span>
            <span className="text-xl font-semibold tracking-tight">
              Inventory MS
            </span>
          </Link>
        </div>
        <div className="card bg-base-100 shadow-lg border border-base-300">
          <div className="card-body">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}