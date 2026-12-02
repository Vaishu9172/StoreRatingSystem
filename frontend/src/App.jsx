
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';

import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserDashboard from './pages/user/UserDashboard';
import OwnerDashboard from './pages/owner/OwnerDashboard';

import './App.css';

// Redirect users to their respective dashboards
const HomeRedirect = () => {

    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user.role === 'ADMIN') {
        return <Navigate to="/admin/dashboard" replace />;
    }

    if (user.role === 'OWNER') {
        return <Navigate to="/owner/dashboard" replace />;
    }

    return <Navigate to="/user/dashboard" replace />;
};

function App() {

    return (
        <AuthProvider>
            <BrowserRouter>

                <Routes>

                    {/* Public Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Admin Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                        <Route
                            path="/admin/dashboard"
                            element={<AdminDashboard />}
                        />
                    </Route>

                    {/* Store Owner Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['OWNER']} />}>
                        <Route
                            path="/owner/dashboard"
                            element={<OwnerDashboard />}
                        />
                    </Route>

                    {/* Normal User Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
                        <Route
                            path="/user/dashboard"
                            element={<UserDashboard />}
                        />
                    </Route>

                    {/* Home and Invalid Routes */}
                    <Route path="/" element={<HomeRedirect />} />
                    <Route path="*" element={<HomeRedirect />} />

                </Routes>

            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;

