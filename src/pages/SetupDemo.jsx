import { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, database } from '../firebase';
import { ref, set } from 'firebase/database';
import { Music, CheckCircle, AlertCircle } from 'lucide-react';

const SetupDemo = () => {
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState([]);

    const demoUsers = [
        {
            email: 'admin@demo.com',
            password: 'admin123',
            name: 'Admin User',
            role: 'admin',
            phone: '+91 9999999999'
        },
        {
            email: 'artist@demo.com',
            password: 'artist123',
            name: 'Test Artist',
            role: 'artist',
            phone: '+91 9876543210',
            profileCompleted: true,
            pan: 'ABCDE1234F',
            aadhar: '1234 5678 9012',
            bankAccount: '1234567890',
            ifsc: 'SBIN0001234',
            bankName: 'State Bank of India',
            accountHolderName: 'Test Artist'
        }
    ];

    const createDemoUsers = async () => {
        setLoading(true);
        setResults([]);
        const newResults = [];

        for (const userData of demoUsers) {
            try {
                setStatus(`Creating ${userData.role}: ${userData.email}...`);

                // Create Firebase Auth account
                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    userData.email,
                    userData.password
                );
                const uid = userCredential.user.uid;

                // Prepare database data (exclude password)
                const { password, ...dbData } = userData;
                const userDataWithMeta = {
                    ...dbData,
                    uid,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };

                // Store in appropriate database path
                if (userData.role === 'admin') {
                    // Admin: store at admin/{uid}
                    const adminRef = ref(database, `admin/${uid}`);
                    await set(adminRef, userDataWithMeta);
                } else {
                    // Artist: store at artist/{sanitizedEmail}
                    const sanitizedEmail = userData.email.replace(/\./g, '_');
                    const artistRef = ref(database, `artist/${sanitizedEmail}`);
                    await set(artistRef, userDataWithMeta);
                }

                newResults.push({
                    success: true,
                    email: userData.email,
                    password: userData.password,
                    role: userData.role,
                    uid
                });

                setStatus(`✅ Created ${userData.role}: ${userData.email}`);
            } catch (error) {
                console.error(`Error creating ${userData.email}:`, error);

                let errorMsg = error.message;
                if (error.code === 'auth/email-already-in-use') {
                    errorMsg = 'Account already exists';
                }

                newResults.push({
                    success: false,
                    email: userData.email,
                    role: userData.role,
                    error: errorMsg
                });

                setStatus(`❌ Failed ${userData.role}: ${userData.email} - ${errorMsg}`);
            }

            // Small delay between requests
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        setResults(newResults);
        setLoading(false);
        setStatus('✅ Demo setup completed!');
    };

    return (
        <div className="setup-page">
            <div className="setup-container">
                <div className="setup-card">
                    <div className="setup-header">
                        <div className="logo-circle">
                            <Music size={40} />
                        </div>
                        <h1>Loksetu Music - Demo Setup</h1>
                        <p>Create demo accounts for testing</p>
                    </div>

                    <div className="demo-accounts">
                        <h3>Accounts to be created:</h3>
                        {demoUsers.map((user, idx) => (
                            <div key={idx} className="account-info">
                                <div className="account-type">{user.role.toUpperCase()}</div>
                                <div className="account-details">
                                    <div><strong>Email:</strong> {user.email}</div>
                                    <div><strong>Password:</strong> {user.password}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button
                        className="btn-create"
                        onClick={createDemoUsers}
                        disabled={loading}
                    >
                        {loading ? 'Creating Accounts...' : '🚀 Create Demo Accounts'}
                    </button>

                    {status && (
                        <div className="status-message">{status}</div>
                    )}

                    {results.length > 0 && (
                        <div className="results">
                            <h3>Results:</h3>
                            {results.map((result, idx) => (
                                <div key={idx} className={`result-item ${result.success ? 'success' : 'error'}`}>
                                    {result.success ? (
                                        <CheckCircle size={20} />
                                    ) : (
                                        <AlertCircle size={20} />
                                    )}
                                    <div>
                                        <strong>{result.email}</strong> ({result.role})
                                        {result.success ? (
                                            <div className="small">
                                                Created with UID: {result.uid}
                                                <br />
                                                Password: {result.password}
                                            </div>
                                        ) : (
                                            <div className="small error-text">{result.error}</div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="next-steps">
                        <h3>Next Steps:</h3>
                        <ol>
                            <li>Click "Create Demo Accounts" button above</li>
                            <li>Wait for accounts to be created</li>
                            <li>Go to <a href="/login">Login Page</a></li>
                            <li>Use the credentials shown above to login</li>
                        </ol>
                    </div>
                </div>
            </div>

            <style>{`
                .setup-page {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #1a0b2e 0%, #16213e 100%);
                    padding: 2rem;
                }

                .setup-container {
                    width: 100%;
                    max-width: 700px;
                }

                .setup-card {
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    padding: 3rem;
                    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                }

                .setup-header {
                    text-align: center;
                    margin-bottom: 2rem;
                }

                .logo-circle {
                    width: 80px;
                    height: 80px;
                    margin: 0 auto 1.5rem;
                    background: linear-gradient(135deg, #d44cbb 0%, #8b5fbf 100%);
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                }

                .setup-header h1 {
                    font-size: 2rem;
                    color: white;
                    margin-bottom: 0.5rem;
                }

                .setup-header p {
                    color: rgba(255, 255, 255, 0.7);
                }

                .demo-accounts {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                }

                .demo-accounts h3 {
                    color: white;
                    margin-bottom: 1rem;
                    font-size: 1.1rem;
                }

                .account-info {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    padding: 1rem;
                    margin-bottom: 1rem;
                }

                .account-type {
                    background: linear-gradient(135deg, #d44cbb 0%, #8b5fbf 100%);
                    color: white;
                    padding: 0.25rem 0.75rem;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    display: inline-block;
                    margin-bottom: 0.75rem;
                }

                .account-details {
                    color: rgba(255, 255, 255, 0.9);
                    font-size: 0.95rem;
                    line-height: 1.8;
                }

                .account-details strong {
                    color: white;
                    margin-right: 0.5rem;
                }

                .btn-create {
                    width: 100%;
                    padding: 1rem;
                    background: linear-gradient(135deg, #d44cbb 0%, #8b5fbf 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 1.1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    margin-bottom: 1.5rem;
                }

                .btn-create:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(212, 76, 187, 0.4);
                }

                .btn-create:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .status-message {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    padding: 1rem;
                    color: white;
                    text-align: center;
                    margin-bottom: 1.5rem;
                    font-family: monospace;
                }

                .results {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                }

                .results h3 {
                    color: white;
                    margin-bottom: 1rem;
                }

                .result-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.75rem;
                    padding: 1rem;
                    border-radius: 8px;
                    margin-bottom: 0.75rem;
                }

                .result-item.success {
                    background: rgba(16, 185, 129, 0.1);
                    border: 1px solid rgba(16, 185, 129, 0.3);
                    color: #10B981;
                }

                .result-item.error {
                    background: rgba(239, 68, 68, 0.1);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    color: #EF4444;
                }

                .result-item strong {
                    color: white;
                }

                .small {
                    font-size: 0.85rem;
                    margin-top: 0.25rem;
                    opacity: 0.8;
                }

                .error-text {
                    color: #FCA5A5;
                }

                .next-steps {
                    background: rgba(59, 130, 246, 0.1);
                    border: 1px solid rgba(59, 130, 246, 0.3);
                    border-radius: 12px;
                    padding: 1.5rem;
                    color: rgba(255, 255, 255, 0.9);
                }

                .next-steps h3 {
                    color: #60A5FA;
                    margin-bottom: 1rem;
                }

                .next-steps ol {
                    margin-left: 1.5rem;
                    line-height: 2;
                }

                .next-steps a {
                    color: #60A5FA;
                    text-decoration: underline;
                }

                .next-steps a:hover {
                    color: #93C5FD;
                }
            `}</style>
        </div>
    );
};

export default SetupDemo;
