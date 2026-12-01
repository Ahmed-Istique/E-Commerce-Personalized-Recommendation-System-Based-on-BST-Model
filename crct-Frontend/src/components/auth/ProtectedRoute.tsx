import { Navigate, Outlet } from 'react-router-dom';
import useStore from '../../store/useStore';

interface ProtectedRouteProps {
  requiredRole?: 'admin' | 'user';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole = 'user' }) => {
  const { isAuthenticated, user } = useStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole === 'admin' && user?.role !== 'admin') {
    return <Navigate to="/shopping" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;