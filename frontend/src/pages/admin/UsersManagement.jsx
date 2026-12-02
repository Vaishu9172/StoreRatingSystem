
import { useEffect, useState } from 'react';
import api from '../../services/api';
import './UsersManagement.css';
const UsersManagement = () => {

    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalUsers: 0
    });

    const [search, setSearch] = useState('');
    const [role, setRole] = useState('');
    const [sortBy, setSortBy] = useState('created_at');
    const [sortOrder, setSortOrder] = useState('DESC');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedUser, setSelectedUser] = useState(null);
    const [showAddForm, setShowAddForm] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        address: '',
        role: 'USER'
    });

    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const fetchUsers = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/users', {
                params: {
                    search,
                    role,
                    sortBy,
                    sortOrder,
                    page,
                    limit: 10
                }
            });

            setUsers(response.data.data);
            setPagination(response.data.pagination);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to retrieve users.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;

        api.get('/admin/users', {
            params: {
                search,
                role,
                sortBy,
                sortOrder,
                page: 1,
                limit: 10
            }
        })
            .then((response) => {
                if (isMounted) {
                    setUsers(response.data.data);
                    setPagination(response.data.pagination);
                    setError('');
                }
            })
            .catch((err) => {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to retrieve users.'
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
    }, [search, role, sortBy, sortOrder]);

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'ASC' ? 'DESC' : 'ASC');
        } else {
            setSortBy(field);
            setSortOrder('ASC');
        }
    };

    const viewUser = async (id) => {
        try {
            const response = await api.get(`/admin/users/${id}`);
            setSelectedUser(response.data.data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to retrieve user details.'
            );
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setFormError('');
            setFormSuccess('');

            await api.post('/admin/users', formData);

            setFormSuccess('User created successfully!');

            setFormData({
                name: '',
                email: '',
                password: '',
                address: '',
                role: 'USER'
            });

            await fetchUsers(1);

        } catch (err) {
            const validationErrors = err.response?.data?.errors;

            setFormError(
                validationErrors?.map(item => item.msg).join(', ') ||
                err.response?.data?.message ||
                'Unable to create user.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const getInitials = (name) => {
        return name
            ?.split(' ')
            .map(part => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'U';
    };

    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            })
            : '—';
    };

    return (
        <div className="users-management">

            <div className="users-heading">
                <div>
                    <span className="section-eyebrow">
                        PEOPLE & ACCESS
                    </span>
                    <h2>User directory</h2>
                    <p>Manage accounts, roles and platform access.</p>
                </div>

                <button
                    className="add-user-button"
                    onClick={() => {
                        setShowAddForm(true);
                        setFormError('');
                        setFormSuccess('');
                    }}
                >
                    + Add new user
                </button>
            </div>

            <div className="users-summary">
                <div>
                    <span>Total registered users</span>
                    <strong>{pagination.totalUsers}</strong>
                </div>
                <div>
                    <span>Current page</span>
                    <strong>
                        {pagination.currentPage} / {pagination.totalPages}
                    </strong>
                </div>
                <div>
                    <span>Records displayed</span>
                    <strong>{users.length}</strong>
                </div>
            </div>

            <div className="users-toolbar">
                <div className="users-search">
                    <span>⌕</span>
                    <input
                        type="text"
                        placeholder="Search name, email or address..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="">All roles</option>
                    <option value="ADMIN">Admin</option>
                    <option value="USER">User</option>
                    <option value="OWNER">Owner</option>
                </select>

                <button
                    className="users-refresh"
                    onClick={() => fetchUsers(pagination.currentPage)}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            {error && (
                <div className="users-error">
                    {error}
                    <button onClick={() => fetchUsers(1)}>
                        Retry
                    </button>
                </div>
            )}

            <div className="users-table-card">

                <div className="users-table-heading">
                    <div>
                        <h3>All users</h3>
                        <span>Account directory and access information</span>
                    </div>
                    <span className="directory-label">USER DIRECTORY</span>
                </div>

                <div className="users-table-wrapper">
                    <table className="users-table">
                        <thead>
                            <tr>
                                <th>USER</th>
                                <th>
                                    <button onClick={() => handleSort('email')}>
                                        EMAIL ↕
                                    </button>
                                </th>
                                <th>
                                    <button onClick={() => handleSort('role')}>
                                        ROLE ↕
                                    </button>
                                </th>
                                <th>
                                    <button onClick={() => handleSort('created_at')}>
                                        JOINED ↕
                                    </button>
                                </th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="users-empty">
                                        Loading user records...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="users-empty">
                                        No users found. Try another search.
                                    </td>
                                </tr>
                            ) : (
                                users.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <div className="user-identity">
                                                <div className="user-table-avatar">
                                                    {getInitials(item.name)}
                                                </div>
                                                <div>
                                                    <strong>{item.name}</strong>
                                                    <small>UID #{item.id}</small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{item.email}</td>

                                        <td>
                                            <span className={`role-badge ${item.role.toLowerCase()}`}>
                                                {item.role}
                                            </span>
                                        </td>

                                        <td>{formatDate(item.created_at)}</td>

                                        <td>
                                            <button
                                                className="view-user-button"
                                                onClick={() => viewUser(item.id)}
                                            >
                                                View details →
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="users-pagination">
                    <span>
                        Showing {users.length} of {pagination.totalUsers} users
                    </span>

                    <div>
                        <button
                            disabled={pagination.currentPage <= 1 || loading}
                            onClick={() => fetchUsers(pagination.currentPage - 1)}
                        >
                            ← Previous
                        </button>

                        <strong>{pagination.currentPage}</strong>

                        <button
                            disabled={
                                pagination.currentPage >= pagination.totalPages ||
                                loading
                            }
                            onClick={() => fetchUsers(pagination.currentPage + 1)}
                        >
                            Next →
                        </button>
                    </div>
                </div>

            </div>

            {showAddForm && (
                <div className="user-modal-overlay">
                    <div className="user-modal">

                        <div className="user-modal-heading">
                            <div>
                                <span className="section-eyebrow">
                                    ACCOUNT CREATION
                                </span>
                                <h2>Add new user</h2>
                            </div>

                            <button onClick={() => setShowAddForm(false)}>
                                ×
                            </button>
                        </div>

                        {formError && (
                            <div className="users-error">{formError}</div>
                        )}

                        {formSuccess && (
                            <div className="users-success">{formSuccess}</div>
                        )}

                        <form onSubmit={handleCreateUser}>
                            <label>Full name</label>
                            <input
                                required
                                minLength="20"
                                maxLength="60"
                                value={formData.name}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    name: e.target.value
                                })}
                                placeholder="Enter full name"
                            />

                            <label>Email address</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    email: e.target.value
                                })}
                                placeholder="name@example.com"
                            />

                            <label>Temporary password</label>
                            <input
                                type="password"
                                required
                                minLength="8"
                                maxLength="16"
                                value={formData.password}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    password: e.target.value
                                })}
                                placeholder="8–16 characters"
                            />

                            <label>Address</label>
                            <textarea
                                required
                                maxLength="400"
                                value={formData.address}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    address: e.target.value
                                })}
                                placeholder="Enter address"
                            />

                            <label>Account role</label>
                            <select
                                value={formData.role}
                                onChange={(e) => setFormData({
                                    ...formData,
                                    role: e.target.value
                                })}
                            >
                                <option value="USER">User</option>
                                <option value="OWNER">Store Owner</option>
                                <option value="ADMIN">Admin</option>
                            </select>

                            <button
                                type="submit"
                                className="add-user-button modal-submit"
                                disabled={submitting}
                            >
                                {submitting ? 'Creating...' : 'Create account'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {selectedUser && (
                <div className="user-modal-overlay">
                    <div className="user-modal details-modal">

                        <div className="user-modal-heading">
                            <div>
                                <span className="section-eyebrow">
                                    ACCOUNT PROFILE
                                </span>
                                <h2>User details</h2>
                            </div>

                            <button onClick={() => setSelectedUser(null)}>
                                ×
                            </button>
                        </div>

                        <div className="detail-profile">
                            <div className="detail-avatar">
                                {getInitials(selectedUser.name)}
                            </div>
                            <h3>{selectedUser.name}</h3>
                            <span className={`role-badge ${selectedUser.role.toLowerCase()}`}>
                                {selectedUser.role}
                            </span>
                        </div>

                        <div className="user-detail-list">
                            <div>
                                <span>User ID</span>
                                <strong>#{selectedUser.id}</strong>
                            </div>
                            <div>
                                <span>Email</span>
                                <strong>{selectedUser.email}</strong>
                            </div>
                            <div>
                                <span>Address</span>
                                <strong>{selectedUser.address}</strong>
                            </div>
                            <div>
                                <span>Registered</span>
                                <strong>{formatDate(selectedUser.created_at)}</strong>
                            </div>
                            <div>
                                <span>Last updated</span>
                                <strong>{formatDate(selectedUser.updated_at)}</strong>
                            </div>
                        </div>

                        <button
                            className="add-user-button modal-submit"
                            onClick={() => setSelectedUser(null)}
                        >
                            Close details
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default UsersManagement;

