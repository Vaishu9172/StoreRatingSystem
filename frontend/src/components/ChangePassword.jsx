
import { useState } from 'react';
import api from '../services/api';
import './ChangePassword.css';

const ChangePassword = ({ variant }) => {
    const [formData, setFormData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [showPasswords, setShowPasswords] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const togglePassword = (field) => {
        setShowPasswords((previous) => ({
            ...previous,
            [field]: !previous[field]
        }));
    };

    const passwordChecks = [
        formData.newPassword.length >= 8 &&
        formData.newPassword.length <= 16,
        /[A-Z]/.test(formData.newPassword),
        /[^A-Za-z0-9]/.test(formData.newPassword)
    ];

    const strength = passwordChecks.filter(Boolean).length;

    const strengthLabels = [
        'Not entered',
        'Weak',
        'Fair',
        'Strong'
    ];

    const passwordsMatch =
        formData.confirmPassword.length > 0 &&
        formData.newPassword === formData.confirmPassword;

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage('');
        setError('');

        if (formData.newPassword !== formData.confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const response = await api.put('/auth/change-password', {
                currentPassword: formData.currentPassword,
                newPassword: formData.newPassword
            });

            setMessage(response.data.message);

            setFormData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to change password'
            );
        } finally {
            setLoading(false);
        }
    };

    // Enhanced interface for Admin only
    if (variant === 'admin') {
        return (
            <div className="change-password-admin">

                <div className="change-password-admin__intro">
                    <div>
                        <span className="change-password-admin__eyebrow">
                            ACCOUNT SECURITY
                        </span>

                        <h2>Change Password</h2>

                        <p>
                            Keep your administrator account secure
                            by updating your password regularly.
                        </p>
                    </div>

                    <div className="change-password-admin__intro-icon">
                        🔒
                    </div>
                </div>

                <div className="change-password-admin__grid">

                    <section className="change-password-admin__card">

                        <div className="change-password-admin__card-heading">
                            <h3>Update Your Password</h3>
                            <p>
                                Enter your current password and choose
                                a new password for your account.
                            </p>
                        </div>

                        {message && (
                            <div
                                className="change-password-admin__alert change-password-admin__alert--success"
                                role="status"
                                aria-live="polite"
                            >
                                {message}
                            </div>
                        )}

                        {error && (
                            <div
                                className="change-password-admin__alert change-password-admin__alert--error"
                                role="alert"
                                aria-live="assertive"
                            >
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="change-password-admin__field">
                                <label htmlFor="admin-current-password">
                                    Current Password
                                </label>

                                <div className="change-password-admin__input-wrap">
                                    <input
                                        id="admin-current-password"
                                        type={
                                            showPasswords.currentPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        name="currentPassword"
                                        placeholder="Enter current password"
                                        value={formData.currentPassword}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="change-password-admin__toggle"
                                        onClick={() =>
                                            togglePassword('currentPassword')
                                        }
                                        aria-label={
                                            showPasswords.currentPassword
                                                ? 'Hide current password'
                                                : 'Show current password'
                                        }
                                    >
                                        {showPasswords.currentPassword
                                            ? 'Hide'
                                            : 'Show'}
                                    </button>
                                </div>
                            </div>

                            <div className="change-password-admin__field">
                                <label htmlFor="admin-new-password">
                                    New Password
                                </label>

                                <div className="change-password-admin__input-wrap">
                                    <input
                                        id="admin-new-password"
                                        type={
                                            showPasswords.newPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        name="newPassword"
                                        placeholder="Enter new password"
                                        value={formData.newPassword}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        minLength="8"
                                        maxLength="16"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="change-password-admin__toggle"
                                        onClick={() =>
                                            togglePassword('newPassword')
                                        }
                                        aria-label={
                                            showPasswords.newPassword
                                                ? 'Hide new password'
                                                : 'Show new password'
                                        }
                                    >
                                        {showPasswords.newPassword
                                            ? 'Hide'
                                            : 'Show'}
                                    </button>
                                </div>

                                {formData.newPassword && (
                                    <div className="change-password-admin__strength">
                                        <div className="change-password-admin__strength-track">
                                            <div
                                                className="change-password-admin__strength-fill"
                                                style={{
                                                    width: `${(strength / 3) * 100}%`
                                                }}
                                            />
                                        </div>

                                        <div className="change-password-admin__strength-label">
                                            <span>Password strength</span>
                                            <strong>
                                                {strengthLabels[strength]}
                                            </strong>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="change-password-admin__field">
                                <label htmlFor="admin-confirm-password">
                                    Confirm New Password
                                </label>

                                <div className="change-password-admin__input-wrap">
                                    <input
                                        id="admin-confirm-password"
                                        type={
                                            showPasswords.confirmPassword
                                                ? 'text'
                                                : 'password'
                                        }
                                        name="confirmPassword"
                                        placeholder="Confirm new password"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="change-password-admin__toggle"
                                        onClick={() =>
                                            togglePassword('confirmPassword')
                                        }
                                        aria-label={
                                            showPasswords.confirmPassword
                                                ? 'Hide confirm password'
                                                : 'Show confirm password'
                                        }
                                    >
                                        {showPasswords.confirmPassword
                                            ? 'Hide'
                                            : 'Show'}
                                    </button>
                                </div>

                                {formData.confirmPassword && (
                                    <div
                                        className={`change-password-admin__match ${
                                            passwordsMatch
                                                ? 'change-password-admin__match--success'
                                                : 'change-password-admin__match--error'
                                        }`}
                                    >
                                        {passwordsMatch
                                            ? '✓ Passwords match'
                                            : '✕ Passwords do not match'}
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                className="change-password-admin__submit"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Updating Password...'
                                    : 'Update Password'}
                            </button>

                            <small className="change-password-admin__hint">
                                Password must be 8–16 characters and include
                                an uppercase letter and a special character.
                            </small>

                        </form>
                    </section>

                    <aside className="change-password-admin__security">

                        <div className="change-password-admin__security-icon">
                            🔐
                        </div>

                        <h3>Keep Your Account Secure</h3>

                        <p>
                            Follow these simple practices to protect
                            your administrator account.
                        </p>

                        <ul>
                            <li>
                                <span>✓</span>
                                <span>Use a strong and unique password.</span>
                            </li>

                            <li>
                                <span>✓</span>
                                <span>Never share your password with anyone.</span>
                            </li>

                            <li>
                                <span>✓</span>
                                <span>Avoid using easily guessed personal details.</span>
                            </li>

                            <li>
                                <span>✓</span>
                                <span>Keep your login credentials private.</span>
                            </li>
                        </ul>

                    </aside>

                </div>
            </div>
        );
    }

    // Modern simple interface for User only
    if (variant === 'user') {
        return (
            <div className="change-password-user">

                <div className="change-password-user__heading">
                    <span className="change-password-user__eyebrow">
                        ACCOUNT SETTINGS
                    </span>

                    <h2>Update Your Password</h2>

                    <p>
                        Keep your account secure with a strong,
                        unique password.
                    </p>
                </div>

                {message && (
                    <div
                        className="change-password-user__alert change-password-user__alert--success"
                        role="status"
                    >
                        {message}
                    </div>
                )}

                {error && (
                    <div
                        className="change-password-user__alert change-password-user__alert--error"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="change-password-user__field">
                        <label htmlFor="user-current-password">
                            Current Password
                        </label>

                        <div className="change-password-user__input-wrap">
                            <input
                                id="user-current-password"
                                type={
                                    showPasswords.currentPassword
                                        ? 'text'
                                        : 'password'
                                }
                                name="currentPassword"
                                placeholder="Enter current password"
                                value={formData.currentPassword}
                                onChange={handleChange}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="change-password-user__toggle"
                                onClick={() =>
                                    togglePassword('currentPassword')
                                }
                            >
                                {showPasswords.currentPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <div className="change-password-user__field">
                        <label htmlFor="user-new-password">
                            New Password
                        </label>

                        <div className="change-password-user__input-wrap">
                            <input
                                id="user-new-password"
                                type={
                                    showPasswords.newPassword
                                        ? 'text'
                                        : 'password'
                                }
                                name="newPassword"
                                placeholder="Enter new password"
                                value={formData.newPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength="8"
                                maxLength="16"
                                required
                            />

                            <button
                                type="button"
                                className="change-password-user__toggle"
                                onClick={() =>
                                    togglePassword('newPassword')
                                }
                            >
                                {showPasswords.newPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <div className="change-password-user__field">
                        <label htmlFor="user-confirm-password">
                            Confirm New Password
                        </label>

                        <div className="change-password-user__input-wrap">
                            <input
                                id="user-confirm-password"
                                type={
                                    showPasswords.confirmPassword
                                        ? 'text'
                                        : 'password'
                                }
                                name="confirmPassword"
                                placeholder="Confirm new password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />

                            <button
                                type="button"
                                className="change-password-user__toggle"
                                onClick={() =>
                                    togglePassword('confirmPassword')
                                }
                            >
                                {showPasswords.confirmPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="change-password-user__submit"
                        disabled={loading}
                    >
                        {loading
                            ? 'Updating Password...'
                            : 'Update Password'}
                    </button>

                    <small className="change-password-user__hint">
                        Password must be 8–16 characters and include
                        an uppercase letter and a special character.
                    </small>

                </form>
            </div>
        );
    }

    // Original interface preserved for Store Owner
    return (
        <div style={{ maxWidth: '500px', padding: '24px' }}>
            <h2>Change Password</h2>
            <p>Update your account password securely.</p>

            {message && <p style={{ color: 'green' }}>{message}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            <form onSubmit={handleSubmit}>
                <input
                    type="password"
                    name="currentPassword"
                    placeholder="Current Password"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="newPassword"
                    placeholder="New Password"
                    value={formData.newPassword}
                    onChange={handleChange}
                    required
                    minLength="8"
                    maxLength="16"
                />

                <input
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm New Password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Password'}
                </button>
            </form>

            <small>
                Password must be 8–16 characters and include an uppercase
                letter and a special character.
            </small>
        </div>
    );
};

export default ChangePassword;
