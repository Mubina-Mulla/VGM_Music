import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Music, User, Mail, Lock, AlertCircle } from 'lucide-react';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { database } from '../firebase';
import { ref, set } from 'firebase/database';

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Basic validation
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        try {
            const auth = getAuth();
            
            // Create user in Firebase Authentication
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );
            
            const user = userCredential.user;

            // Create super admin in Realtime Database
            const adminData = {
                uid: user.uid,
                email: formData.email,
                name: formData.name,
                role: 'super_admin',
                adminLevel: 'super_admin',
                department: 'Administration',
                permissions: [
                    'approve_songs',
                    'reject_songs',
                    'manage_users',
                    'view_analytics',
                    'manage_revenue',
                    'manage_content',
                    'add_admins',
                    'manage_roles'
                ],
                createdAt: new Date().toISOString(),
                status: 'active'
            };

            const adminRef = ref(database, `admin/${user.uid}`);
            await set(adminRef, adminData);

            setSuccess('Super Admin account created successfully! Redirecting to login...');
            
            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (error) {
            if (error.code === 'auth/email-already-in-use') {
                setError('Email already in use. Please login instead.');
            } else {
                setError(error.message);
            }
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container register-container">
                <div className="auth-card glass-card">
                    <div className="auth-header">
                        <div className="auth-logo">
                            <Music size={40} strokeWidth={2.5} />
                        </div>
                        <h1>Create Super Admin Account</h1>
                        <p>Register as Super Admin to manage the platform</p>
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            <AlertCircle size={20} />
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success">
                            <AlertCircle size={20} />
                            <span>{success}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <div className="input-with-icon">
                                    <User size={20} />
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-input"
                                        placeholder="John Doe"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <div className="input-with-icon">
                                    <Mail size={20} />
                                    <input
                                        type="email"
                                        name="email"
                                        className="form-input"
                                        placeholder="you@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <div className="input-with-icon">
                                    <Lock size={20} />
                                    <input
                                        type="password"
                                        name="password"
                                        className="form-input"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Phone Number</label>
                                <div className="input-with-icon">
                                    <Phone size={20} />
                                    <input
                                        type="tel"
                                        name="phone"
                                        className="form-input"
                                        placeholder="+91 98765 43210"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="form-section-header">
                            <FileText size={20} />
                            <span>KYC Details (Required for verification)</span>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">PAN Number</label>
                                <input
                                    type="text"
                                    name="pan"
                                    className="form-input"
                                    placeholder="ABCDE1234F"
                                    value={formData.pan}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Aadhar Number</label>
                                <input
                                    type="text"
                                    name="aadhar"
                                    className="form-input"
                                    placeholder="1234 5678 9012"
                                    value={formData.aadhar}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-section-header">
                            <CreditCard size={20} />
                            <span>Bank Details (For payments)</span>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label">Bank Account Number</label>
                                <input
                                    type="text"
                                    name="bankAccount"
                                    className="form-input"
                                    placeholder="1234567890"
                                    value={formData.bankAccount}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">IFSC Code</label>
                                <input
                                    type="text"
                                    name="ifsc"
                                    className="form-input"
                                    placeholder="SBIN0001234"
                                    value={formData.ifsc}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-notice">
                            <AlertCircle size={18} />
                            <span>Your account will be verified by admin before you can upload songs</span>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            Create Account
                        </button>
                    </form>

                    <div className="auth-footer">
                        Already have an account? <Link to="/login">Sign in</Link>
                    </div>
                </div>
            </div>

            <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-2xl);
        }

        .register-container {
          max-width: 900px;
          width: 100%;
          margin: 0 auto;
        }

        .auth-card {
          padding: var(--space-2xl);
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-md);
        }

        .form-group {
          margin-bottom: 0;
        }

        .form-section-header {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-lg) 0 var(--space-md);
          margin-top: var(--space-xl);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--color-primary);
          font-weight: 600;
          font-size: 1rem;
        }

        .form-notice {
          display: flex;
          align-items: flex-start;
          gap: var(--space-sm);
          padding: var(--space-md);
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          border-radius: var(--radius-md);
          color: hsl(210, 90%, 70%);
          font-size: 0.875rem;
          margin: var(--space-lg) 0;
        }

        @media (max-width: 768px) {
          .form-row {
            grid-template-columns: 1fr;
          }
          
          .auth-page {
            padding: var(--space-lg);
          }
        }
      `}</style>
        </div>
    );
};

export default RegisterPage;
