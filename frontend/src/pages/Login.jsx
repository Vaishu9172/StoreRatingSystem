
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import './Login.css';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const user = await login(email, password);

            if (user.role === 'ADMIN') {
                navigate('/admin/dashboard');
            } else if (user.role === 'OWNER') {
                navigate('/owner/dashboard');
            } else {
                navigate('/user/dashboard');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                'Login failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <section className="login-visual">
                <div className="login-brand">
                    <div className="login-brand-mark">S</div>
                    <span>StoreRate</span>
                </div>

                <div className="login-visual-content">
                    <span className="login-eyebrow">
                        Smart Store Rating Platform
                    </span>

                    <h2>
                        Every rating tells a <span>story.</span>
                    </h2>

                    <p>
                        Discover stores, share your experiences and
                        make smarter decisions with a community built
                        on genuine customer feedback.
                    </p>

                    <div className="login-feature">
                        <div className="login-feature-icon">✓</div>
                        <span>Trusted store reviews and ratings</span>
                    </div>

                    <div className="login-feature">
                        <div className="login-feature-icon">✦</div>
                        <span>A better way to discover stores</span>
                    </div>
                </div>

                <div className="login-visual-footer">
                    © 2026 StoreRate. All rights reserved.
                </div>
            </section>

            <main className="login-form-side">
                <div className="login-form-card">

                    <div className="login-mobile-brand">
                        <div className="login-brand-mark">S</div>
                        <span>StoreRate</span>
                    </div>

                    <div className="login-heading">
                        <p className="login-small-title">WELCOME BACK</p>
                        <h1>Sign in to continue</h1>
                        <p>
                            Enter your account details to access your
                            Store Rating System dashboard.
                        </p>
                    </div>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>

                        <div className="login-field">
                            <label htmlFor="login-email">
                                Email Address
                            </label>

                            <div className="login-input-wrap">
                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-field">
                            <label htmlFor="login-password">
                                Password
                            </label>

                            <div className="login-input-wrap">
                                <input
                                    id="login-password"
                                    className="login-password-input"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="login-toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? 'Logging in...' : 'Login to Account →'}
                        </button>

                    </form>

                    <p className="login-footer">
                        Don't have an account?{' '}
                        <Link to="/register">Create an account</Link>
                    </p>

                </div>
            </main>

        </div>
    );
};

export default Login;
