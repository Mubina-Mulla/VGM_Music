import { useState } from 'react';
import { migrateDatabase, backupOldData } from '../utils/migrateDatabase';
import { AlertCircle, CheckCircle, Database, Download, Play } from 'lucide-react';

const DatabaseMigration = () => {
    const [status, setStatus] = useState('idle'); // idle, backing-up, migrating, success, error
    const [message, setMessage] = useState('');
    const [backupTimestamp, setBackupTimestamp] = useState('');
    const [migrationLog, setMigrationLog] = useState([]);

    const addLog = (log) => {
        setMigrationLog(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${log}`]);
    };

    const handleBackup = async () => {
        setStatus('backing-up');
        setMessage('Creating backup of existing data...');
        addLog('🔄 Starting backup process');

        const result = await backupOldData();

        if (result.success) {
            setBackupTimestamp(result.timestamp);
            setMessage(`Backup created successfully at: backup_${result.timestamp}`);
            setStatus('idle');
            addLog(`✅ Backup completed: backup_${result.timestamp}`);
        } else {
            setMessage(`Backup failed: ${result.error}`);
            setStatus('error');
            addLog(`❌ Backup failed: ${result.error}`);
        }
    };

    const handleMigrate = async () => {
        if (!window.confirm('Are you sure you want to migrate the database? This will restructure all data according to the new schema.')) {
            return;
        }

        setStatus('migrating');
        setMessage('Migrating database...');
        setMigrationLog([]);
        addLog('🚀 Starting database migration');

        const result = await migrateDatabase();

        if (result.success) {
            setMessage('Migration completed successfully!');
            setStatus('success');
            addLog('✅ Migration completed successfully');
        } else {
            setMessage(`Migration failed: ${result.error}`);
            setStatus('error');
            addLog(`❌ Migration failed: ${result.error}`);
        }
    };

    return (
        <div className="migration-page">
            <div className="migration-container">
                <div className="migration-card">
                    <div className="migration-header">
                        <Database size={48} className="header-icon" />
                        <h1>Database Migration Tool</h1>
                        <p>Migrate from old structure to new optimized structure</p>
                    </div>

                    <div className="structure-comparison">
                        <div className="structure-box">
                            <h3>Old Structure</h3>
                            <pre>{`
admin/{uid}
artist/{emailKey}
songs/{songId}
paymentRequests/{emailKey}/{songKey}
paymentHistory/{paymentId}
inquiryCall/{id}
                            `}</pre>
                        </div>

                        <div className="arrow">→</div>

                        <div className="structure-box new">
                            <h3>New Structure</h3>
                            <pre>{`
admin/{emailKey}
artists/{emailKey}
artistProfiles/{emailKey}
songs/{emailKey}/{songName}
payments/
  ├─ paymentRequests/{emailKey}
  ├─ paymentHistory/{emailKey}
  └─ adminPayments/{emailKey}
claims/{claimId}
inquiryCall/{emailKey}
                            `}</pre>
                        </div>
                    </div>

                    <div className="migration-actions">
                        <button
                            className="btn-backup"
                            onClick={handleBackup}
                            disabled={status === 'backing-up' || status === 'migrating'}
                        >
                            <Download size={20} />
                            {status === 'backing-up' ? 'Creating Backup...' : 'Create Backup First'}
                        </button>

                        <button
                            className="btn-migrate"
                            onClick={handleMigrate}
                            disabled={status === 'migrating' || !backupTimestamp}
                        >
                            <Play size={20} />
                            {status === 'migrating' ? 'Migrating...' : 'Start Migration'}
                        </button>
                    </div>

                    {!backupTimestamp && (
                        <div className="warning-box">
                            <AlertCircle size={20} />
                            <span>Please create a backup before migrating!</span>
                        </div>
                    )}

                    {message && (
                        <div className={`status-box ${status}`}>
                            {status === 'success' && <CheckCircle size={20} />}
                            {status === 'error' && <AlertCircle size={20} />}
                            <span>{message}</span>
                        </div>
                    )}

                    {migrationLog.length > 0 && (
                        <div className="log-box">
                            <h3>Migration Log:</h3>
                            <div className="log-content">
                                {migrationLog.map((log, idx) => (
                                    <div key={idx} className="log-line">{log}</div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="instructions">
                        <h3>Instructions:</h3>
                        <ol>
                            <li><strong>Backup:</strong> Click "Create Backup First" to save current data</li>
                            <li><strong>Verify:</strong> Check Firebase Console that backup was created at <code>_backups/</code></li>
                            <li><strong>Migrate:</strong> Click "Start Migration" to restructure the database</li>
                            <li><strong>Test:</strong> After migration, test all features thoroughly</li>
                            <li><strong>Rollback:</strong> If needed, restore from backup manually</li>
                        </ol>
                    </div>
                </div>
            </div>

            <style>{`
                .migration-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #1a0b2e 0%, #16213e 100%);
                    padding: 2rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .migration-container {
                    width: 100%;
                    max-width: 1200px;
                }

                .migration-card {
                    background: rgba(255, 255, 255, 0.05);
                    backdrop-filter: blur(10px);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    padding: 3rem;
                }

                .migration-header {
                    text-align: center;
                    margin-bottom: 3rem;
                }

                .header-icon {
                    color: #a855f7;
                    margin-bottom: 1rem;
                }

                .migration-header h1 {
                    font-size: 2.5rem;
                    color: white;
                    margin-bottom: 0.5rem;
                }

                .migration-header p {
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 1.1rem;
                }

                .structure-comparison {
                    display: grid;
                    grid-template-columns: 1fr auto 1fr;
                    gap: 2rem;
                    margin-bottom: 2rem;
                    align-items: center;
                }

                .structure-box {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    padding: 1.5rem;
                }

                .structure-box.new {
                    border-color: rgba(168, 85, 247, 0.3);
                    background: rgba(168, 85, 247, 0.05);
                }

                .structure-box h3 {
                    color: white;
                    margin-bottom: 1rem;
                    font-size: 1.1rem;
                }

                .structure-box pre {
                    color: rgba(255, 255, 255, 0.8);
                    font-family: 'Courier New', monospace;
                    font-size: 0.85rem;
                    line-height: 1.6;
                    margin: 0;
                }

                .arrow {
                    font-size: 2rem;
                    color: #a855f7;
                    font-weight: bold;
                }

                .migration-actions {
                    display: flex;
                    gap: 1rem;
                    justify-content: center;
                    margin: 2rem 0;
                }

                .btn-backup, .btn-migrate {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 1rem 2rem;
                    border: none;
                    border-radius: 8px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .btn-backup {
                    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
                    color: white;
                }

                .btn-migrate {
                    background: linear-gradient(135deg, #a855f7 0%, #8b5cf6 100%);
                    color: white;
                }

                .btn-backup:hover:not(:disabled), 
                .btn-migrate:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(168, 85, 247, 0.4);
                }

                .btn-backup:disabled, 
                .btn-migrate:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .warning-box {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem;
                    background: rgba(251, 191, 36, 0.1);
                    border: 1px solid rgba(251, 191, 36, 0.3);
                    border-radius: 8px;
                    color: #fbbf24;
                    margin: 1rem 0;
                }

                .status-box {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem;
                    border-radius: 8px;
                    margin: 1rem 0;
                }

                .status-box.success {
                    background: rgba(34, 197, 94, 0.1);
                    border: 1px solid rgba(34, 197, 94, 0.3);
                    color: #22c55e;
                }

                .status-box.error {
                    background: rgba(239, 68, 68, 0.1);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    color: #ef4444;
                }

                .log-box {
                    background: rgba(0, 0, 0, 0.3);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    padding: 1.5rem;
                    margin: 2rem 0;
                }

                .log-box h3 {
                    color: white;
                    margin-bottom: 1rem;
                    font-size: 1rem;
                }

                .log-content {
                    max-height: 300px;
                    overflow-y: auto;
                    font-family: 'Courier New', monospace;
                    font-size: 0.85rem;
                }

                .log-line {
                    color: rgba(255, 255, 255, 0.8);
                    padding: 0.25rem 0;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                }

                .instructions {
                    background: rgba(59, 130, 246, 0.1);
                    border: 1px solid rgba(59, 130, 246, 0.3);
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-top: 2rem;
                }

                .instructions h3 {
                    color: #60a5fa;
                    margin-bottom: 1rem;
                }

                .instructions ol {
                    color: rgba(255, 255, 255, 0.9);
                    line-height: 2;
                    margin-left: 1.5rem;
                }

                .instructions code {
                    background: rgba(0, 0, 0, 0.3);
                    padding: 0.2rem 0.5rem;
                    border-radius: 4px;
                    font-family: 'Courier New', monospace;
                    color: #60a5fa;
                }

                @media (max-width: 768px) {
                    .structure-comparison {
                        grid-template-columns: 1fr;
                    }

                    .arrow {
                        transform: rotate(90deg);
                        text-align: center;
                    }

                    .migration-actions {
                        flex-direction: column;
                    }
                }
            `}</style>
        </div>
    );
};

export default DatabaseMigration;
