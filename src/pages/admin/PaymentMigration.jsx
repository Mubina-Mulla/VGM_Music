import React, { useState } from 'react';
import { cleanupOldPaymentData, removeOldPaymentDataOnly } from '../../utils/migratePayments';
import Sidebar from '../../components/Sidebar';

const PaymentMigration = () => {
    const [migrating, setMigrating] = useState(false);
    const [result, setResult] = useState(null);

    const handleMigration = async (withMigration = true) => {
        if (!window.confirm(
            withMigration
                ? 'This will copy old payment data to the new location and remove from artist nodes. Continue?'
                : '⚠️ This will DELETE old payment data WITHOUT backing it up! Are you sure?'
        )) {
            return;
        }

        setMigrating(true);
        setResult(null);

        try {
            const migrationResult = withMigration
                ? await cleanupOldPaymentData()
                : await removeOldPaymentDataOnly();

            setResult(migrationResult);
        } catch (error) {
            setResult({ success: false, error: error.message });
        } finally {
            setMigrating(false);
        }
    };

    return (
        <div className="dashboard-layout">
            <Sidebar role="admin" />

            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1>Payment Data Migration</h1>
                    <p className="text-secondary">Clean up old payment data from artist nodes</p>
                </div>

                <div className="content-section glass-card-elevated" style={{ maxWidth: '800px', margin: '2rem auto' }}>
                    <div style={{ padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1rem' }}>Migration Options</h2>

                        <div style={{
                            background: 'rgba(255, 193, 7, 0.1)',
                            border: '2px solid rgba(255, 193, 7, 0.3)',
                            borderRadius: '8px',
                            padding: '1rem',
                            marginBottom: '2rem'
                        }}>
                            <h3 style={{ color: '#FFC107', marginBottom: '0.5rem' }}>⚠️ Important</h3>
                            <p style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
                                The code has been updated to use the new <code>payments/</code> node structure.
                                Old payment data may still exist under <code>artist/[email]/payments/</code>.
                            </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button
                                className="btn btn-primary"
                                onClick={() => handleMigration(true)}
                                disabled={migrating}
                                style={{ padding: '1rem' }}
                            >
                                {migrating ? 'Migrating...' : '✓ Migrate & Clean (Recommended)'}
                            </button>

                            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginTop: '-0.5rem' }}>
                                This will copy any old payment data to the new location, then remove it from artist nodes.
                            </p>

                            <button
                                className="btn btn-danger"
                                onClick={() => handleMigration(false)}
                                disabled={migrating}
                                style={{ padding: '1rem', background: '#dc3545' }}
                            >
                                {migrating ? 'Removing...' : '🗑️ Remove Old Data Only (No Backup)'}
                            </button>

                            <p style={{ fontSize: '0.85rem', color: '#dc3545', marginTop: '-0.5rem' }}>
                                ⚠️ Use only if payment data is already in the new location!
                            </p>
                        </div>

                        {result && (
                            <div style={{
                                marginTop: '2rem',
                                padding: '1.5rem',
                                borderRadius: '8px',
                                background: result.success ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
                                border: `2px solid ${result.success ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)'}`
                            }}>
                                <h3 style={{
                                    color: result.success ? '#4CAF50' : '#f44336',
                                    marginBottom: '1rem'
                                }}>
                                    {result.success ? '✓ Migration Complete' : '✗ Migration Failed'}
                                </h3>

                                {result.success && (
                                    <div style={{ fontSize: '0.9rem' }}>
                                        <p>Artists cleaned: <strong>{result.cleanedCount || 0}</strong></p>
                                        <p>Payments migrated: <strong>{result.migratedCount || 0}</strong></p>
                                        {result.removedCount !== undefined && (
                                            <p>Payments removed: <strong>{result.removedCount}</strong></p>
                                        )}
                                        {result.errors && result.errors.length > 0 && (
                                            <details style={{ marginTop: '1rem' }}>
                                                <summary style={{ cursor: 'pointer', color: '#ff9800' }}>
                                                    {result.errors.length} errors encountered
                                                </summary>
                                                <pre style={{
                                                    marginTop: '0.5rem',
                                                    fontSize: '0.75rem',
                                                    overflow: 'auto',
                                                    maxHeight: '200px'
                                                }}>
                                                    {JSON.stringify(result.errors, null, 2)}
                                                </pre>
                                            </details>
                                        )}
                                    </div>
                                )}

                                {result.error && (
                                    <p style={{ color: '#f44336' }}>Error: {result.error}</p>
                                )}

                                {result.message && (
                                    <p>{result.message}</p>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="content-section glass-card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
                    <div style={{ padding: '1.5rem' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Database Structure</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{
                                padding: '1rem',
                                background: 'rgba(244, 67, 54, 0.1)',
                                borderRadius: '8px'
                            }}>
                                <h4 style={{ color: '#f44336', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                    ❌ Old Structure
                                </h4>
                                <pre style={{ fontSize: '0.75rem', overflow: 'auto' }}>
                                    {`artist/
  └── {email}/
      └── payments/
          └── {id}/`}
                                </pre>
                            </div>

                            <div style={{
                                padding: '1rem',
                                background: 'rgba(76, 175, 80, 0.1)',
                                borderRadius: '8px'
                            }}>
                                <h4 style={{ color: '#4CAF50', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                    ✓ New Structure
                                </h4>
                                <pre style={{ fontSize: '0.75rem', overflow: 'auto' }}>
                                    {`payments/
  └── {email}/
      └── {id}/`}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PaymentMigration;
