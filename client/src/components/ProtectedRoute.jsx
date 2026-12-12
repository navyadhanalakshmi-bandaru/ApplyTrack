import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// Only logged-in users can see these routes.
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullScreen />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// Logged-in users are sent to the dashboard instead of login/register.
export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullScreen />;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}
