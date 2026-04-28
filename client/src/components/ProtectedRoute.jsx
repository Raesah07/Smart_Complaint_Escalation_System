import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleHome } from '../utils/formatters';

const ProtectedRoute = ({ allowedRoles }) => {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="panel mx-auto mt-16 max-w-xl p-10 text-center text-slate-600">
        Validating your session...
      </div>
    );
  }

  if (!user) {
    return <Navigate replace to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate replace to={roleHome[user.role] || '/'} />;
  }

  return <Outlet />;
};

export default ProtectedRoute;

