
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const Register = () => {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        address: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');
        setLoading(true);

        if (formData.name.trim().length < 20 ||
            formData.name.trim().length > 60) {
            setError('Name must contain 20 to 60 characters');
            setLoading(false);
            return;
        }

        if (!/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/.test(formData.password)) {
            setError(
                'Password must be 8-16 characters with an uppercase letter and special character'
            );
            setLoading(false);
            return;
        }

        try {
            const user = await register({
                ...formData,
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                address: formData.address.trim()
            });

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
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            <div className="auth-card">

                <h1>Create Account</h1>

                <p className="auth-subtitle">
                    Register to access the Store Rating System
                </p>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Full Name</label>

                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            minLength={20}
                            maxLength={60}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            name="password"
                            placeholder="8-16 characters, uppercase and special character"
                            value={formData.password}
                            onChange={handleChange}
                            minLength={8}
                            maxLength={16}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Address</label>

                        <textarea
                            name="address"
                            placeholder="Enter your address"
                            value={formData.address}
                            onChange={handleChange}
                            maxLength={400}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading ? 'Registering...' : 'Register'}
                    </button>

                </form>

                <p className="auth-footer">
                    Already have an account?{' '}
                    <Link to="/login">Login here</Link>
                </p>

            </div>

        </div>
    );
};

export default Register;

