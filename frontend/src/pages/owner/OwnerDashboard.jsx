
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import ChangePassword from '../../components/ChangePassword';
import './OwnerDashboard.css';

const OwnerDashboard = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState({
        totalStores: 0,
        totalRatings: 0,
        stores: []
    });

    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showChangePassword, setShowChangePassword] = useState(false);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const [dashboardResponse, ratingsResponse] = await Promise.all([
                api.get('/owner/dashboard'),
                api.get('/owner/ratings')
            ]);

            setDashboard(dashboardResponse.data.data);
            setRatings(ratingsResponse.data.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your dashboard.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        Promise.all([
            api.get('/owner/dashboard'),
            api.get('/owner/ratings')
        ])
            .then(([dashboardResponse, ratingsResponse]) => {
                if (isMounted) {
                    setDashboard(dashboardResponse.data.data);
                    setRatings(ratingsResponse.data.data);
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load your dashboard.'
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

    const getAverageRating = () => {
        if (!dashboard.stores.length) return '0.00';

        const total = dashboard.stores.reduce(
            (sum, store) => sum + Number(store.average_rating),
            0
        );

        return (total / dashboard.stores.length).toFixed(2);
    };

    if (loading) {
        return (
            <div className="owner-loading">
                <div className="owner-spinner"></div>
                <p>Preparing your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="owner-layout">

            <aside className="owner-sidebar">

                <div className="owner-brand">
                    <div className="owner-brand-icon">S</div>
                    <div>
                        <h2>StorePulse</h2>
                        <span>OWNER PORTAL</span>
                    </div>
                </div>

                <div className="owner-profile">
                    <div className="owner-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || 'O'}
                    </div>
                    <div>
                        <strong>{user?.name}</strong>
                        <span>Store Owner</span>
                    </div>
                </div>

                <div className="owner-nav-label">WORKSPACE</div>

                <div className="owner-nav-item active">
                    <span>◈</span>
                    Dashboard
                </div>

                <div className="owner-nav-item">
                    <span>☆</span>
                    Store Performance
                </div>

                <div className="owner-nav-item">
                    <span>◷</span>
                    Customer Feedback
                </div>

                <button
                    type="button"
                    className="owner-nav-item"
                    onClick={() => setShowChangePassword(!showChangePassword)}
                >
                    <span>⚙</span>
                    Change Password
                </button>

                <div className="owner-sidebar-bottom">
                    <button onClick={fetchDashboard}>
                        ↻ Refresh Dashboard
                    </button>

                    <button className="owner-logout" onClick={handleLogout}>
                        ↗ Sign Out
                    </button>
                </div>

            </aside>

            <main className="owner-main">

                <header className="owner-topbar">
                    <div>
                        <span className="owner-breadcrumb">
                            WORKSPACE / OVERVIEW
                        </span>
                        <h1>Owner Dashboard</h1>
                    </div>

                    <div className="owner-date">
                        <span className="owner-status-dot"></span>
                        Account Active
                    </div>
                </header>

                {showChangePassword && (
                    <section className="owner-section">
                        <ChangePassword />
                    </section>
                )}

                {error && (
                    <div className="owner-error">
                        {error}
                        <button onClick={fetchDashboard}>Retry</button>
                    </div>
                )}

                <section className="owner-welcome">
                    <div>
                        <span className="owner-welcome-tag">
                            YOUR BUSINESS AT A GLANCE
                        </span>

                        <h2>
                            Welcome back, {user?.name?.split(' ')[0] || 'Owner'}!
                        </h2>

                        <p>
                            Track your stores, monitor customer ratings
                            and understand your business performance.
                        </p>
                    </div>

                    <div className="owner-welcome-art">
                        <div className="owner-art-circle">✦</div>
                        <span>GROW WITH FEEDBACK</span>
                    </div>
                </section>

                <section className="owner-stats">

                    <div className="owner-stat-card">
                        <div className="owner-stat-top">
                            <span>YOUR STORES</span>
                            <div className="owner-stat-icon purple">▦</div>
                        </div>

                        <h2>{dashboard.totalStores}</h2>
                        <p>Registered business locations</p>
                    </div>

                    <div className="owner-stat-card">
                        <div className="owner-stat-top">
                            <span>TOTAL RATINGS</span>
                            <div className="owner-stat-icon blue">☆</div>
                        </div>

                        <h2>{dashboard.totalRatings}</h2>
                        <p>Customer ratings received</p>
                    </div>

                    <div className="owner-stat-card">
                        <div className="owner-stat-top">
                            <span>AVERAGE RATING</span>
                            <div className="owner-stat-icon orange">★</div>
                        </div>

                        <h2>{getAverageRating()}<small>/ 5</small></h2>
                        <p>Average across your stores</p>
                    </div>

                </section>

                <section className="owner-section">

                    <div className="owner-section-heading">
                        <div>
                            <span className="owner-section-label">
                                BUSINESS OVERVIEW
                            </span>
                            <h2>Your Store Portfolio</h2>
                        </div>

                        <span className="owner-count">
                            {dashboard.stores.length} STORES
                        </span>
                    </div>

                    {dashboard.stores.length === 0 ? (
                        <div className="owner-empty">
                            <div>▦</div>
                            <h3>No stores assigned yet</h3>
                            <p>Your stores will appear here once assigned by the administrator.</p>
                        </div>
                    ) : (
                        <div className="owner-store-grid">

                            {dashboard.stores.map((store) => (
                                <article className="owner-store-card" key={store.id}>

                                    <div className="owner-store-top">
                                        <div className="owner-store-symbol">
                                            {store.name.charAt(0).toUpperCase()}
                                        </div>

                                        <span className="owner-store-id">
                                            STORE #{store.id}
                                        </span>
                                    </div>

                                    <h3>{store.name}</h3>
                                    <p className="owner-store-email">
                                        {store.email}
                                    </p>

                                    <p className="owner-store-address">
                                        ◉ {store.address}
                                    </p>

                                    <div className="owner-store-divider"></div>

                                    <div className="owner-store-metrics">
                                        <div>
                                            <span>AVERAGE RATING</span>
                                            <strong>
                                                ★ {Number(store.average_rating).toFixed(2)}
                                                <small>/5</small>
                                            </strong>
                                        </div>

                                        <div>
                                            <span>REVIEWS</span>
                                            <strong>{store.total_ratings}</strong>
                                        </div>
                                    </div>

                                    <div className="owner-rating-track">
                                        <div
                                            style={{
                                                width: `${Math.min(
                                                    Number(store.average_rating) * 20,
                                                    100
                                                )}%`
                                            }}
                                        ></div>
                                    </div>

                                </article>
                            ))}

                        </div>
                    )}

                </section>

                <section className="owner-section owner-feedback-section">

                    <div className="owner-section-heading">
                        <div>
                            <span className="owner-section-label">
                                CUSTOMER VOICE
                            </span>
                            <h2>Recent Customer Ratings</h2>
                        </div>

                        <span className="owner-count">
                            {ratings.length} REVIEWS
                        </span>
                    </div>

                    {ratings.length === 0 ? (
                        <div className="owner-empty">
                            <div>☆</div>
                            <h3>No customer ratings yet</h3>
                            <p>Customer feedback will appear here when someone rates your stores.</p>
                        </div>
                    ) : (
                        <div className="owner-ratings-list">

                            {ratings.map((rating) => (
                                <article className="owner-rating-item" key={rating.id}>

                                    <div className="owner-rating-avatar">
                                        {rating.user_name?.charAt(0)?.toUpperCase() || 'C'}
                                    </div>

                                    <div className="owner-rating-content">
                                        <h4>{rating.user_name}</h4>
                                        <span>{rating.store_name}</span>
                                        <small>
                                            {new Date(rating.created_at).toLocaleDateString()}
                                        </small>
                                    </div>

                                    <div className="owner-rating-score">
                                        <strong>★ {rating.rating}/5</strong>
                                    </div>

                                </article>
                            ))}

                        </div>
                    )}

                </section>

                <footer className="owner-footer">
                    <span>StorePulse Owner Workspace</span>
                    <span>Business insights, made clearer.</span>
                </footer>

            </main>

        </div>
    );
};

export default OwnerDashboard;


