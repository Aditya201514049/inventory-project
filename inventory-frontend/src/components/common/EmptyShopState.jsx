import { Link } from 'react-router-dom';
import { Store, Plus } from 'lucide-react';
import { EmptyState } from '../ui/States.jsx';

export function EmptyShopState() {
  return (
    <EmptyState
      icon={Store}
      title="No active shop selected"
      description="Create or select a shop to start using this screen."
      action={
        <Link to="/app/shops" className="btn btn-primary btn-sm gap-2">
          <Plus size={16} /> Manage shops
        </Link>
      }
    />
  );
}