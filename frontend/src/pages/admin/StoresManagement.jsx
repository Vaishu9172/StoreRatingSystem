
import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import './StoresManagement.css';

const initialForm = {
    name: '',
    email: '',
    address: '',
    owner_id: ''
};

const StoresManagement = () => {
    const [stores, setStores] = useState([]);
    const [owners, setOwners] = useState([]);
    const [pagination, setPagination] = useState({
        totalStores: 0,
        currentPage: 1,
        totalPages: 1
    });

    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('DESC');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [selectedStore, setSelectedStore] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchStores = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/stores', {
                params: {
                    search,
                    sortBy,
                    sortOrder,
                    page,
                    limit: 10
                }
            });

            setStores(response.data.data || []);
            setPagination(response.data.pagination || {});
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load stores.'
            );
        } finally {
            setLoading(false);
        }
    }, [search, sortBy, sortOrder]);

    const fetchOwners = async () => {
        try {
            const response = await api.get('/admin/users', {
                params: {
                    role: 'OWNER',
                    limit: 100,
                    page: 1
                }
            });

            setOwners(response.data.data || []);
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                'Unable to load store owners.'
            );
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchStores(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchStores]);

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder((current) =>
                current === 'ASC' ? 'DESC' : 'ASC'
            );
        } else {
            setSortBy(field);
            setSortOrder('ASC');
        }
    };

    const openAddForm = () => {
        setFormData(initialForm);
        setFormError('');
        setFormSuccess('');
        setShowAddForm(true);
        fetchOwners();
    };

    const handleCreateStore = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setFormSuccess('');

            await api.post('/admin/stores', {
                ...formData,
                owner_id: Number(formData.owner_id)
            });

            setFormSuccess('Store created successfully!');
            setFormData(initialForm);

            await fetchStores(1);

            setTimeout(() => {
                setShowAddForm(false);
                setFormSuccess('');
            }, 1000);
        } catch (err) {
            setFormError(
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                'Unable to create store.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const viewStore = (store) => {
        setSelectedStore(store);
    };

    const getInitials = (name) => {
        return name
            ?.split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'ST';
    };

    const getRating = (rating) => {
        const value = Number(rating || 0);
        return value.toFixed(1);
    };

    return (
        <div className="stores-management">

            <div className="stores-header">
                <div>
                    <span className="section-eyebrow">
                        BUSINESS & LOCATION
                    </span>
                    <h2>Store directory</h2>
                    <p>
                        Manage registered stores, ownership and customer
                        feedback.
                    </p>
                </div>

                <button
                    className="store-add-button"
                    onClick={openAddForm}
                >
                    + Add new store
                </button>
            </div>

            <div className="stores-summary">
                <div className="store-summary-card">
                    <span className="store-summary-icon">▦</span>
                    <div>
                        <small>Total registered stores</small>
                        <strong>{pagination.totalStores ?? 0}</strong>
                    </div>
                </div>

                <div className="store-summary-card">
                    <span className="store-summary-icon">★</span>
                    <div>
                        <small>Records displayed</small>
                        <strong>{stores.length}</strong>
                    </div>
                </div>

                <div className="store-summary-card">
                    <span className="store-summary-icon">◫</span>
                    <div>
                        <small>Current page</small>
                        <strong>
                            {pagination.currentPage || 1} / {pagination.totalPages || 1}
                        </strong>
                    </div>
                </div>
            </div>

            <div className="stores-toolbar">
                <div className="store-search">
                    <span>⌕</span>
                    <input
                        type="text"
                        placeholder="Search by store name, email or address..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>

                <button
                    className="store-refresh-button"
                    onClick={() => fetchStores(pagination.currentPage || 1)}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <div className="stores-error">
                    {error}
                    <button onClick={() => fetchStores(1)}>
                        Try again
                    </button>
                </div>
            )}

            <div className="stores-table-card">
                <div className="stores-table-heading">
                    <div>
                        <h3>All stores</h3>
                        <p>Store accounts and performance information</p>
                    </div>
                    <span>STORE DIRECTORY</span>
                </div>

                {loading ? (
                    <div className="stores-empty">
                        Loading store records...
                    </div>
                ) : stores.length === 0 ? (
                    <div className="stores-empty">
                        <span>▦</span>
                        <h3>No stores found</h3>
                        <p>Try another search or add a new store.</p>
                    </div>
                ) : (
                    <div className="stores-table-wrapper">
                        <table className="stores-table">
                            <thead>
                                <tr>
                                    <th>STORE</th>
                                    <th>
                                        <button onClick={() => handleSort('email')}>
                                            EMAIL ↕
                                        </button>
                                    </th>
                                    <th>OWNER</th>
                                    <th>
                                        <button onClick={() => handleSort('average_rating')}>
                                            RATING ↕
                                        </button>
                                    </th>
                                    <th>
                                        <button onClick={() => handleSort('name')}>
                                            NAME ↕
                                        </button>
                                    </th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {stores.map((store) => (
                                    <tr key={store.id}>
                                        <td>
                                            <div className="store-table-name">
                                                <div className="store-avatar">
                                                    {getInitials(store.name)}
                                                </div>
                                                <div>
                                                    <strong>{store.name}</strong>
                                                    <small>UID #{store.id}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{store.email}</td>

                                        <td>
                                            <span className="store-owner-name">
                                                {store.owner_name || 'Not available'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="store-rating">
                                                <span>★</span>
                                                <strong>
                                                    {getRating(store.average_rating)}
                                                </strong>
                                                <small>
                                                    ({store.total_ratings || 0})
                                                </small>
                                            </div>
                                        </td>

                                        <td>
                                            {store.name}
                                        </td>

                                        <td>
                                            <button
                                                className="store-view-button"
                                                onClick={() => viewStore(store)}
                                            >
                                                View details →
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="stores-pagination">
                <span>
                    Showing {stores.length} of {pagination.totalStores || 0} stores
                </span>

                <div>
                    <button
                        disabled={loading || (pagination.currentPage || 1) <= 1}
                        onClick={() => fetchStores(pagination.currentPage - 1)}
                    >
                        ← Previous
                    </button>

                    <span>
                        Page {pagination.currentPage || 1} of {pagination.totalPages || 1}
                    </span>

                    <button
                        disabled={
                            loading ||
                            (pagination.currentPage || 1) >= (pagination.totalPages || 1)
                        }
                        onClick={() => fetchStores(pagination.currentPage + 1)}
                    >
                        Next →
                    </button>
                </div>
            </div>

            {showAddForm && (
                <div
                    className="store-modal-overlay"
                    onClick={() => setShowAddForm(false)}
                >
                    <div
                        className="store-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="store-modal-heading">
                            <div>
                                <span>BUSINESS REGISTRATION</span>
                                <h2>Add new store</h2>
                            </div>

                            <button onClick={() => setShowAddForm(false)}>
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreateStore}>
                            <label>Store name</label>
                            <input
                                type="text"
                                minLength="20"
                                maxLength="60"
                                required
                                value={formData.name}
                                onChange={(event) =>
                                    setFormData({
                                        ...formData,
                                        name: event.target.value
                                    })
                                }
                                placeholder="Enter store name"
                            />

                            <label>Store email address</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(event) =>
                                    setFormData({
                                        ...formData,
                                        email: event.target.value
                                    })
                                }
                                placeholder="store@example.com"
                            />

                            <label>Store address</label>
                            <textarea
                                required
                                maxLength="400"
                                value={formData.address}
                                onChange={(event) =>
                                    setFormData({
                                        ...formData,
                                        address: event.target.value
                                    })
                                }
                                placeholder="Enter complete store address"
                            />

                            <label>Assign store owner</label>
                            <select
                                required
                                value={formData.owner_id}
                                onChange={(event) =>
                                    setFormData({
                                        ...formData,
                                        owner_id: event.target.value
                                    })
                                }
                            >
                                <option value="">Select a store owner</option>
                                {owners.map((owner) => (
                                    <option key={owner.id} value={owner.id}>
                                        {owner.name} — {owner.email}
                                    </option>
                                ))}
                            </select>

                            {formError && (
                                <div className="stores-form-error">
                                    {formError}
                                </div>
                            )}

                            {formSuccess && (
                                <div className="stores-form-success">
                                    {formSuccess}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="store-submit-button"
                                disabled={submitting}
                            >
                                {submitting ? 'Creating...' : 'Create store'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {selectedStore && (
                <div
                    className="store-modal-overlay"
                    onClick={() => setSelectedStore(null)}
                >
                    <div
                        className="store-modal store-details-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="store-modal-heading">
                            <div>
                                <span>BUSINESS PROFILE</span>
                                <h2>Store details</h2>
                            </div>
                            <button onClick={() => setSelectedStore(null)}>
                                ×
                            </button>
                        </div>

                        <div className="store-profile">
                            <div className="store-profile-avatar">
                                {getInitials(selectedStore.name)}
                            </div>
                            <h3>{selectedStore.name}</h3>
                            <span>Store ID #{selectedStore.id}</span>
                        </div>

                        <div className="store-detail-list">
                            <div>
                                <small>Email address</small>
                                <strong>{selectedStore.email}</strong>
                            </div>
                            <div>
                                <small>Address</small>
                                <strong>{selectedStore.address}</strong>
                            </div>
                            <div>
                                <small>Store owner</small>
                                <strong>{selectedStore.owner_name || 'Not available'}</strong>
                            </div>
                            <div>
                                <small>Average rating</small>
                                <strong>
                                    ★ {getRating(selectedStore.average_rating)} / 5
                                </strong>
                            </div>
                            <div>
                                <small>Total customer ratings</small>
                                <strong>{selectedStore.total_ratings || 0}</strong>
                            </div>
                        </div>

                        <button
                            className="store-submit-button"
                            onClick={() => setSelectedStore(null)}
                        >
                            Close details
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default StoresManagement;



