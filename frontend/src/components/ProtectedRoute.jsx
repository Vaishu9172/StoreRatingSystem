
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const ProtectedRoute = ({ allowedRoles }) => {

    const { isAuthenticated, user } = useAuth();

    // Redirect if user is not logged in
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Redirect if user does not have permission
    if (!allowedRoles.includes(user.role)) {
        if (user.role === 'ADMIN') {
            return <Navigate to="/admin/dashboard" replace />;
        }

        if (user.role === 'OWNER') {
            return <Navigate to="/owner/dashboard" replace />;
        }

        return <Navigate to="/user/dashboard" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;

