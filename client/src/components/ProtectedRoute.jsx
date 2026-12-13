import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuthStore();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-24 sm:px-8 lg:px-12">
        <div className="surface-card max-w-md rounded-lg p-6">
          <p className="font-ui text-sm text-[#a1a1aa]">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />;
  }

  return children;
}
