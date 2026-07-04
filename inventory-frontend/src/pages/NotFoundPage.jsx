import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-content-center bg-base-200 px-4">
      <div className="text-center">
        <div className="grid place-content-center w-16 h-16 rounded-2xl bg-base-100 border border-base-300 mx-auto mb-5">
          <Compass size={28} className="text-primary" />
        </div>
        <h1 className="text-3xl font-bold">404</h1>
        <p className="text-base-content/70 mt-2">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          Go home
        </Link>
      </div>
    </div>
  );
}