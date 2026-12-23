import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Loader from '../ui/Loader.jsx';

/**
 * IMPORTANT: Frontend route guards are for User Experience (UX) ONLY.
 * They prevent accidental navigation and show appropriate views, but they can
 * always be bypassed in the browser. Real Authentication & Role-Based Access
 * Control (RBAC) MUST be enforced on the Express backend via verifyToken and
 * authorizeRoles(...) middleware on every protected API endpoint.
 */
export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader label="Checking session..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
