import { useState } from 'react';
import { createTestAdmin, createTestArtist } from '../utils/testAuth';
import { Users, UserPlus, Music, Shield, AlertCircle, CheckCircle } from 'lucide-react';

const TestUserSetup = () => {
    const [adminEmail, setAdminEmail] = useState('admin@test.com');
    const [adminPassword, setAdminPassword] = useState('admin123');
    const [adminName, setAdminName] = useState('Super Admin');

    const [artistEmail, setArtistEmail] = useState('artist@test.com');
    const [artistPassword, setArtistPassword] = useState('artist123');
    const [artistName, setArtistName] = useState('Test Artist');

    const [message, setMessage] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        const result = await createTestAdmin(adminEmail, adminPassword, adminName);

        setLoading(false);
        if (result.success) {
            setMessage({ type: 'success', text: `✅ Admin created successfully! You can now login with ${adminEmail}` });
        } else {
            if (result.code === 'auth/email-already-in-use') {
                setMessage({ type: 'info', text: `ℹ️ User already exists. Try logging in with ${adminEmail}` });
            } else {
                setMessage({ type: 'error', text: `❌ Error: ${result.error}` });
            }
        }
    };

    const handleCreateArtist = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        const result = await createTestArtist(artistEmail, artistPassword, artistName);

        setLoading(false);
        if (result.success) {
            setMessage({ type: 'success', text: `✅ Artist created successfully! You can now login with ${artistEmail}` });
        } else {
            if (result.code === 'auth/email-already-in-use') {
                setMessage({ type: 'info', text: `ℹ️ User already exists. Try logging in with ${artistEmail}` });
            } else {
                setMessage({ type: 'error', text: `❌ Error: ${result.error}` });
            }
        }
    };

    return (
        <div className="setup-page">
            <div className="setup-container">
                <div className="setup-header">
                    <Users size={48} strokeWidth={2} />
                    <h1>Test User Setup</h1>
                    <p>Create test admin and artist accounts for development</p>
                </div>

                {message && (
                    <div className={`alert alert-${message.type}`}>
                        {message.type === 'success' && <CheckCircle size={20} />}
                        {message.type === 'error' && <AlertCircle size={20} />}
                        {message.type === 'info' && <AlertCircle size={20} />}
                        <span>{message.text}</span>
                    </div>
                )}

                <div className="setup-grid">
                    {/* Admin Card */}
                    <div className="setup-card glass-card">
                        <div className="card-header">
                            <Shield size={32} />
                            <h2>Create Admin</h2>
                        </div>

                        <form onSubmit={handleCreateAdmin} className="setup-form">
                            <div className="form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={adminName}
                                    onChange={(e) => setAdminName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    value={adminEmail}
                                    onChange={(e) => setAdminEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={adminPassword}
                                    onChange={(e) => setAdminPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                <UserPlus size={20} />
                                {loading ? 'Creating...' : 'Create Admin'}
                            </button>
                        </form>
                    </div>

                    {/* Artist Card */}
                    <div className="setup-card glass-card">
                        <div className="card-header">
                            <Music size={32} />
                            <h2>Create Artist</h2>
                        </div>

                        <form onSubmit={handleCreateArtist} className="setup-form">
                            <div className="form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={artistName}
                                    onChange={(e) => setArtistName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    value={artistEmail}
                                    onChange={(e) => setArtistEmail(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Password</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={artistPassword}
                                    onChange={(e) => setArtistPassword(e.target.value)}
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                <UserPlus size={20} />
                                {loading ? 'Creating...' : 'Create Artist'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="info-box glass-card">
                    <h3>ℹ️ How to Use</h3>
                    <ol>
                        <li>Click "Create Admin" or "Create Artist" to create test accounts</li>
                        <li>These accounts will be created in Firebase Authentication</li>
                        <li>You can then use these credentials to login</li>
                        <li>Check the browser console for detailed logs</li>
                    </ol>
                </div>
            </div>

            <style>{`
        .setup-page {
          min-height: 100vh;
          padding: var(--space-2xl);
          background: var(--color-bg-primary);
        }

        .setup-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .setup-header {
          text-align: center;
          margin-bottom: var(--space-2xl);
        }

        .setup-header svg {
          color: var(--color-primary);
          margin-bottom: var(--space-lg);
        }

        .setup-header h1 {
          font-size: 2.5rem;
          margin-bottom: var(--space-sm);
        }

        .setup-header p {
          color: var(--color-text-secondary);
          font-size: 1.125rem;
        }

        .alert {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-lg);
          border-radius: var(--radius-md);
          margin-bottom: var(--space-xl);
        }

        .alert-success {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: hsl(142, 76%, 60%);
        }

        .alert-error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: hsl(0, 84%, 70%);
        }

        .alert-info {
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          color: hsl(217, 91%, 65%);
        }

        .setup-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: var(--space-xl);
          margin-bottom: var(--space-xl);
        }

        .setup-card {
          padding: var(--space-xl);
        }

        .card-header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }

        .card-header svg {
          color: var(--color-primary);
          margin-bottom: var(--space-md);
        }

        .card-header h2 {
          font-size: 1.5rem;
        }

        .setup-form .form-group {
          margin-bottom: var(--space-lg);
        }

        .setup-form label {
          display: block;
          margin-bottom: var(--space-sm);
          color: var(--color-text-secondary);
          font-weight: 500;
        }

        .setup-form .btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-sm);
        }

        .info-box {
          padding: var(--space-xl);
        }

        .info-box h3 {
          margin-bottom: var(--space-md);
        }

        .info-box ol {
          padding-left: var(--space-xl);
        }

        .info-box li {
          margin-bottom: var(--space-sm);
          color: var(--color-text-secondary);
        }

        @media (max-width: 768px) {
          .setup-grid {
            grid-template-columns: 1fr;
          }

          .setup-page {
            padding: var(--space-lg);
          }
        }
      `}</style>
        </div>
    );
};

export default TestUserSetup;
