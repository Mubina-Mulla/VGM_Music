import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Music, Mail, Lock, AlertCircle } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect logic removed to always show login form as per user request
  // useEffect(() => {
  //   if (isAuthenticated && user) {
  //     if (user.role === 'admin') {
  //       navigate('/admin/dashboard', { replace: true });
  //     } else if (user.role === 'artist') {
  //       // Check if profile is complete
  //       const hasPersonalInfo = user.name && user.email && user.phone;
  //       const hasKYCInfo = user.pan && user.aadhar;
  //       const hasBankInfo = user.bankAccount && user.ifsc && user.bankName && user.accountHolderName;
  //       const isProfileComplete = (hasPersonalInfo && hasKYCInfo && hasBankInfo) || user.profileCompleted === true;

  //       if (isProfileComplete) {
  //         navigate('/artist/dashboard', { replace: true });
  //       } else {
  //         navigate('/artist/profile', { replace: true });
  //       }
  //     }
  //   }
  // }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    console.log('🔐 [LoginPage] Login attempt started');
    console.log('📧 [LoginPage] Email:', email.trim());
    console.log('🔑 [LoginPage] Password length:', password.length);

    const result = await login(email.trim(), password);

    console.log('📊 [LoginPage] Login result:', result);
    console.log('✅ [LoginPage] Login success?:', result.success);
    console.log('👤 [LoginPage] User object:', result.user);
    console.log('🎭 [LoginPage] User role:', result.user?.role);
    console.log('📝 [LoginPage] Message:', result.message);

    if (result.success) {
      console.log('✅ [LoginPage] Login successful, navigating...');
      console.log('🎭 [LoginPage] User role for navigation:', result.user.role);

      // Navigate based on role
      if (result.user.role === 'admin') {
        console.log('🔀 [LoginPage] Navigating to /admin/dashboard');
        navigate('/admin/dashboard');
      } else if (result.user.role === 'artist') {
        // Check if profile is complete
        const hasPersonalInfo = result.user.name && result.user.email && result.user.phone;
        const hasKYCInfo = result.user.pan && result.user.aadhar;
        const hasBankInfo = result.user.bankAccount && result.user.ifsc && result.user.bankName && result.user.accountHolderName;
        const hasOTPVerification = result.user.otpVerified === true || result.user.aadharVerified === true;
        const isProfileComplete = (hasPersonalInfo && hasKYCInfo && hasBankInfo && hasOTPVerification) || result.user.profileCompleted === true;

        console.log('🔍 [LoginPage] Profile check:', {
          hasPersonalInfo,
          hasKYCInfo,
          hasBankInfo,
          hasOTPVerification,
          profileCompleted: result.user.profileCompleted,
          isProfileComplete
        });


        if (isProfileComplete) {
          console.log('🔀 [LoginPage] Profile complete, navigating to /artist/dashboard');
          navigate('/artist/dashboard');
        } else {
          console.log('🔀 [LoginPage] Profile incomplete, navigating to /artist/profile');
          navigate('/artist/profile');
        }
      } else {
        console.log('⚠️ [LoginPage] Unknown role, defaulting to /admin/dashboard');
        navigate('/admin/dashboard');
      }
    } else {
      console.error('❌ [LoginPage] Login failed');
      console.error('📝 [LoginPage] Error message:', result.message);
      setError(result.message);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card glass-card">
          <div className="auth-header">
            <div className="auth-logo">
              <Music size={40} strokeWidth={2.5} />
            </div>
            <h1>Welcome Back</h1>
            <p>Sign in to your LokSetu Music account</p>
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-with-icon">
                <Mail size={20} />
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-with-icon">
                <Lock size={20} />
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Sign In
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account? <a href="/#contact" onClick={(e) => { e.preventDefault(); window.location.href = '/#contact'; }}>Please Contact Us</a>
          </div>

        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-xl);
          position: relative;
        }

        .auth-page::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: 
            radial-gradient(circle at 20% 30%, hsla(280, 85%, 60%, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, hsla(330, 85%, 60%, 0.12) 0%, transparent 50%);
          z-index: -1;
        }

        .auth-container {
          width: 100%;
          max-width: 480px;
        }

        .auth-card {
          padding: var(--space-2xl);
          animation: fadeIn 0.5s ease-out;
        }

        .auth-header {
          text-align: center;
          margin-bottom: var(--space-2xl);
        }

        .auth-logo {
          width: 80px;
          height: 80px;
          margin: 0 auto var(--space-lg);
          background: var(--gradient-primary);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .auth-header h1 {
          font-size: 2rem;
          margin-bottom: var(--space-sm);
        }

        .auth-header p {
          color: var(--color-text-secondary);
        }

        .alert {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-md);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-lg);
        }

        .alert-error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: hsl(0, 84%, 70%);
        }

        .auth-form {
          margin-bottom: var(--space-xl);
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-with-icon svg {
          position: absolute;
          left: 1rem;
          color: var(--color-text-tertiary);
        }

        .input-with-icon .form-input {
          padding-left: 3rem;
        }

        .auth-divider {
          text-align: center;
          margin: var(--space-xl) 0;
          position: relative;
        }

        .auth-divider::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 0;
          width: 100%;
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
        }

        .auth-divider span {
          position: relative;
          padding: 0 var(--space-md);
          background: var(--color-bg-secondary);
          color: var(--color-text-tertiary);
          font-size: 0.875rem;
        }

        .demo-credentials {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-md);
          padding: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .demo-item {
          padding: var(--space-sm) 0;
          color: var(--color-text-secondary);
          font-size: 0.875rem;
        }

        .demo-item strong {
          color: var(--color-text-primary);
          display: inline-block;
          min-width: 120px;
        }

        .auth-footer {
          text-align: center;
          color: var(--color-text-secondary);
        }

        .auth-footer a {
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 600;
        }

        .auth-footer a:hover {
          color: #D44CBB;
          text-decoration: none;
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
