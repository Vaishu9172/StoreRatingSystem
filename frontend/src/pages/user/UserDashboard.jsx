
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/useAuth';
import ChangePassword from '../../components/ChangePassword';

const UserDashboard = () => {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [stores, setStores] = useState([]);
    const [search, setSearch] = useState('');
    const [submittedSearch, setSubmittedSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeSection, setActiveSection] = useState('Stores');

    const fetchStores = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/user/stores', {
                params: {
                    search: submittedSearch,
                    page,
                    limit: 10,
                    sortBy: 'created_at',
                    sortOrder: 'DESC'
                }
            });

            setStores(response.data.data);
            setPagination(response.data.pagination);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load stores.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeSection !== 'Stores') {
            return;
        }

        let isMounted = true;

        api.get('/user/stores', {
            params: {
                search: submittedSearch,
                page,
                limit: 3,
                sortBy: 'created_at',
                sortOrder: 'DESC'
            }
        })
            .then((response) => {
                if (isMounted) {
                    setStores(response.data.data);
                    setPagination(response.data.pagination);
                    setError('');
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load stores.'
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
    }, [page, activeSection, submittedSearch]);

    const handleSearch = (e) => {
        e.preventDefault();

        if (page === 1 && submittedSearch === search) {
            fetchStores();
            return;
        }

        setLoading(true);
        setError('');
        setPage(1);
        setSubmittedSearch(search);
    };

    const handleRating = async (storeId, rating) => {
        setError('');
        setSuccess('');

        try {
            const response = await api.post('/user/ratings', {
                store_id: storeId,
                rating
            });

            setSuccess(response.data.message);
            fetchStores();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to submit rating.'
            );
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <div>
                    <h1>Store Rating System</h1>
                    <p>Welcome, {user?.name}</p>
                </div>

                <div>
                    <button
                        className="logout-button"
                        onClick={() => setActiveSection('Change Password')}
                    >
                        Change Password
                    </button>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </header>

            {activeSection === 'Change Password' ? (

                <div>
                    <button
                        type="button"
                        className="change-password-user__back"
                        onClick={() => setActiveSection('Stores')}
                    >
                        ← Back to stores
                    </button>

                    <ChangePassword variant="user" />
                </div>

            ) : (

                <main className="dashboard-content">

                    <section className="dashboard-heading">
                        <h2>Explore Stores</h2>
                        <p>
                            Find stores and share your experience
                            by submitting ratings.
                        </p>
                    </section>

                    <form
                        className="search-form"
                        onSubmit={handleSearch}
                    >
                        <input
                            type="text"
                            placeholder="Search by store name or address..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        <button type="submit">
                            Search
                        </button>
                    </form>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="success-message">
                            {success}
                        </div>
                    )}

                    {loading ? (

                        <p className="loading-message">
                            Loading stores...
                        </p>

                    ) : stores.length === 0 ? (

                        <div className="empty-message">
                            No stores found.
                        </div>

                    ) : (

                        <section className="store-grid">

                            {stores.map((store) => (

                                <article
                                    className="store-card"
                                    key={store.id}
                                >

                                    <h3>{store.name}</h3>

                                    <p className="store-address">
                                        {store.address}
                                    </p>

                                    <div className="store-rating-info">
                                        <span>Average Rating:</span>

                                        <strong>
                                            ★ {Number(
                                                store.average_rating
                                            ).toFixed(2)} / 5
                                        </strong>
                                    </div>

                                    <p className="rating-count">
                                        {store.total_ratings} ratings
                                    </p>

                                    <div className="user-rating">

                                        <p>
                                            Your Rating:
                                            {' '}
                                            {store.user_rating
                                                ? `${store.user_rating} / 5`
                                                : 'Not rated yet'}
                                        </p>

                                        <div className="star-buttons">

                                            {[1, 2, 3, 4, 5].map((star) => (

                                                <button
                                                    key={star}
                                                    type="button"
                                                    className={
                                                        Number(store.user_rating) >= star
                                                            ? 'star-button selected'
                                                            : 'star-button'
                                                    }
                                                    title={`Rate ${star} out of 5`}
                                                    onClick={() =>
                                                        handleRating(
                                                            store.id,
                                                            star
                                                        )
                                                    }
                                                >
                                                    ★
                                                </button>

                                            ))}

                                        </div>

                                        <small>
                                            Click a star to submit or update
                                            your rating.
                                        </small>

                                    </div>

                                </article>

                            ))}

                        </section>

                    )}

                    <div className="pagination">

                        <button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage(page - 1)}
                        >
                            Previous
                        </button>

                        <span>
                            Page {pagination.currentPage || page}
                            {' '}of{' '}
                            {pagination.totalPages || 1}
                        </span>

                        <button
                            disabled={
                                page >= (pagination.totalPages || 1) ||
                                loading
                            }
                            onClick={() => setPage(page + 1)}
                        >
                            Next
                        </button>

                    </div>

                </main>
            )}

        </div>
    );
};

export default UserDashboard;
