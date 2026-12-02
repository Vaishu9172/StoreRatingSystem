
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import './AdminDashboard.css';
import UsersManagement from './UsersManagement';
import StoresManagement from './StoresManagement';
import ChangePassword from '../../components/ChangePassword';

const AdminDashboard = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        total_users: 0,
        total_stores: 0,
        total_ratings: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeSection, setActiveSection] = useState('Overview');

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/dashboard');
            setStats(response.data.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load dashboard statistics.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Load dashboard statistics when component mounts
    useEffect(() => {
        let isMounted = true;

        api.get('/admin/dashboard')
            .then((response) => {
                if (isMounted) {
                    setStats(response.data.data);
                    setError('');
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load dashboard statistics.'
                    );
                }
            })
            .finally(() => {
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { name: 'Overview', icon: '◫' },
        { name: 'Users', icon: '♙' },
        { name: 'Stores', icon: '▦' },
        { name: 'Change Password', icon: '🔒' }
    ];

    const getInitials = (name) => {
        return name
            ?.split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'AD';
    };

    return (
        <div className="admin-layout">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <div className="admin-brand">
                    <div className="brand-symbol">S</div>
                    <div>
                        <h2>STOREPULSE</h2>
                        <span>CONTROL CENTER</span>
                    </div>
                </div>

                <div className="sidebar-label">WORKSPACE</div>

                <nav className="admin-navigation">
                    {menuItems.map((item) => (
                        <button
                            key={item.name}
                            className={`nav-item ${
                                activeSection === item.name ? 'active' : ''
                            }`}
                            onClick={() => setActiveSection(item.name)}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span>{item.name}</span>

                            {activeSection === item.name && (
                                <span className="nav-indicator"></span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-status">
                        <span className="status-dot"></span>
                        System connected
                    </div>

                    <div className="sidebar-profile">
                        <div className="profile-avatar">
                            {getInitials(user?.name)}
                        </div>

                        <div className="profile-details">
                            <strong>{user?.name || 'Administrator'}</strong>
                            <span>Administrator</span>
                        </div>

                        <button
                            className="logout-icon"
                            onClick={handleLogout}
                            title="Logout"
                        >
                            ⟵
                        </button>
                    </div>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <div className="breadcrumb">
                            Workspace <span>/</span> {activeSection}
                        </div>
                        <h1>{activeSection}</h1>
                    </div>

                    <div className="topbar-right">
                        {activeSection === 'Overview' && (
                            <div className="live-indicator">
                                <span></span>
                                LIVE OVERVIEW
                            </div>
                        )}

                        <div className="topbar-avatar">
                            {getInitials(user?.name)}
                        </div>
                    </div>
                </header>

                {activeSection === 'Overview' ? (

                    <div className="admin-page-content">

                        <section className="welcome-banner">
                            <div className="welcome-content">
                                <span className="welcome-tag">
                                    ADMINISTRATION PORTAL
                                </span>

                                <h2>
                                    Welcome back,
                                    <br />
                                    <span>{user?.name || 'Administrator'}</span>
                                </h2>

                                <p>
                                    Your platform at a glance. Monitor users,
                                    stores and customer activity from one place.
                                </p>
                            </div>

                            <div className="welcome-art">
                                <div className="art-circle circle-one"></div>
                                <div className="art-circle circle-two"></div>
                                <div className="art-center">S</div>
                                <div className="art-orbit orbit-one"></div>
                                <div className="art-orbit orbit-two"></div>
                            </div>

                            <div className="banner-decoration"></div>
                        </section>

                        <section className="section-heading">
                            <div>
                                <span className="section-eyebrow">
                                    PLATFORM ANALYTICS
                                </span>
                                <h2>Performance overview</h2>
                                <p>Key metrics from your store rating platform.</p>
                            </div>

                            <button
                                className="refresh-button"
                                onClick={fetchDashboardStats}
                                disabled={loading}
                            >
                                <span>↻</span>
                                Refresh data
                            </button>
                        </section>

                        {error && (
                            <div className="admin-error">
                                <span>!</span>
                                {error}
                                <button onClick={fetchDashboardStats}>
                                    Try again
                                </button>
                            </div>
                        )}

                        <section className="stats-grid">

                            <div className="stat-card users-card">
                                <div className="stat-top">
                                    <div className="stat-icon">♙</div>
                                    <span className="stat-category">
                                        USERS
                                    </span>
                                </div>

                                <div className="stat-value">
                                    {loading ? '—' : stats.total_users}
                                </div>

                                <div className="stat-bottom">
                                    <span className="stat-caption">
                                        Registered accounts
                                    </span>
                                    <span className="stat-arrow">↗</span>
                                </div>
                            </div>

                            <div className="stat-card stores-card">
                                <div className="stat-top">
                                    <div className="stat-icon">▦</div>
                                    <span className="stat-category">
                                        STORES
                                    </span>
                                </div>

                                <div className="stat-value">
                                    {loading ? '—' : stats.total_stores}
                                </div>

                                <div className="stat-bottom">
                                    <span className="stat-caption">
                                        Listed on platform
                                    </span>
                                    <span className="stat-arrow">↗</span>
                                </div>
                            </div>

                            <div className="stat-card ratings-card">
                                <div className="stat-top">
                                    <div className="stat-icon">★</div>
                                    <span className="stat-category">
                                        RATINGS
                                    </span>
                                </div>

                                <div className="stat-value">
                                    {loading ? '—' : stats.total_ratings}
                                </div>

                                <div className="stat-bottom">
                                    <span className="stat-caption">
                                        Customer submissions
                                    </span>
                                    <span className="stat-arrow">↗</span>
                                </div>
                            </div>

                        </section>

                        <section className="insight-grid">

                            <div className="insight-panel">
                                <div className="panel-heading">
                                    <div>
                                        <span className="section-eyebrow">
                                            QUICK ACCESS
                                        </span>
                                        <h3>Manage your platform</h3>
                                    </div>
                                    <span className="panel-symbol">⌘</span>
                                </div>

                                <button
                                    className="quick-action"
                                    onClick={() => setActiveSection('Users')}
                                >
                                    <span className="quick-icon user-quick">
                                        ♙
                                    </span>
                                    <span className="quick-text">
                                        <strong>User management</strong>
                                        <small>View and manage user accounts</small>
                                    </span>
                                    <span className="quick-arrow">→</span>
                                </button>

                                <button
                                    className="quick-action"
                                    onClick={() => setActiveSection('Stores')}
                                >
                                    <span className="quick-icon store-quick">
                                        ▦
                                    </span>
                                    <span className="quick-text">
                                        <strong>Store management</strong>
                                        <small>Manage registered stores</small>
                                    </span>
                                    <span className="quick-arrow">→</span>
                                </button>
                            </div>

                            <div className="system-panel">
                                <span className="section-eyebrow">
                                    SYSTEM STATUS
                                </span>

                                <div className="system-visual">
                                    <div className="system-ring">
                                        <span>●</span>
                                    </div>
                                </div>

                                <h3>Dashboard is ready</h3>
                                <p>
                                    Your admin workspace is available.
                                    Statistics are retrieved from the backend.
                                </p>

                                <div className="system-footer">
                                    <span className="status-dot"></span>
                                    API connection status is checked when data loads
                                </div>
                            </div>

                        </section>

                        <footer className="admin-footer">
                            <span>STOREPULSE ADMIN</span>
                            <span>Store Rating System · Control Center</span>
                        </footer>

                    </div>

                ) : activeSection === 'Users' ? (

                    <UsersManagement />

                ) : activeSection === 'Stores' ? (

                    <StoresManagement />

                ) : activeSection === 'Change Password' ? (

                    <ChangePassword variant="admin" />

                ) : (

                    <div className="module-placeholder">
                        <div className="placeholder-icon">
                            ▦
                        </div>

                        <span className="section-eyebrow">
                            MANAGEMENT MODULE
                        </span>

                        <h2>Stores Management</h2>

                        <p>
                            This workspace will contain the tools to manage
                            registered stores.
                        </p>

                        <button
                            className="refresh-button"
                            onClick={() => setActiveSection('Overview')}
                        >
                            ← Back to overview
                        </button>
                    </div>

                )}

            </main>

        </div>
    );
};

export default AdminDashboard;

