import { useState, useEffect } from 'react';
import { database } from '../../firebase';
import { ref, onValue } from 'firebase/database';
import Sidebar from '../../components/Sidebar';
import { CreditCard, Filter, Download, IndianRupee, Calendar, CheckCircle } from 'lucide-react';

const RazorpayPayments = () => {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDate, setFilterDate] = useState('');
    const [totalCollection, setTotalCollection] = useState(0);

    // Load payments from Firebase
    useEffect(() => {
        const paymentsRef = ref(database, 'razorpayPayments');

        const unsubscribe = onValue(paymentsRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const paymentsArray = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));

                // Sort by timestamp (newest first)
                paymentsArray.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

                setPayments(paymentsArray);
                setFilteredPayments(paymentsArray);

                // Calculate total collection
                const total = paymentsArray
                    .filter(p => p.status === 'Success')
                    .reduce((sum, p) => sum + (p.amount || 0), 0);
                setTotalCollection(total);
            } else {
                setPayments([]);
                setFilteredPayments([]);
                setTotalCollection(0);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Filter payments
    useEffect(() => {
        let filtered = [...payments];

        // Filter by status
        if (filterStatus !== 'all') {
            filtered = filtered.filter(p => p.status.toLowerCase() === filterStatus.toLowerCase());
        }

        // Filter by date
        if (filterDate) {
            filtered = filtered.filter(p => p.date === new Date(filterDate).toLocaleDateString('en-IN'));
        }

        setFilteredPayments(filtered);
    }, [filterStatus, filterDate, payments]);

    // Download CSV
    const downloadCSV = () => {
        const headers = ['User Name', 'Payment ID', 'Method', 'Status', 'Amount', 'Plan', 'Date', 'Time'];
        const csvData = filteredPayments.map(p => [
            p.userName,
            p.paymentId,
            p.method,
            p.status,
            `₹${p.amount}`,
            p.plan,
            p.date,
            p.time
        ]);

        const csvContent = [
            headers.join(','),
            ...csvData.map(row => row.join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `razorpay-payments-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <div className="dashboard-layout">
            <Sidebar role="admin" />

            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <h1>Razorpay Payments</h1>
                        <p className="text-secondary">View and manage all Razorpay payment transactions</p>
                    </div>
                </div>

                {/* Stats Card */}
                <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                            <IndianRupee size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">Total Collection</div>
                            <div className="stat-value">₹{totalCollection.toLocaleString('en-IN')}</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' }}>
                            <CreditCard size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">Total Payments</div>
                            <div className="stat-value">{payments.length}</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' }}>
                            <CheckCircle size={24} />
                        </div>
                        <div className="stat-content">
                            <div className="stat-label">Successful Payments</div>
                            <div className="stat-value">
                                {payments.filter(p => p.status === 'Success').length}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="card" style={{ marginBottom: '1.5rem', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Filter size={20} />
                            <span style={{ fontWeight: '600' }}>Filters:</span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <label style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Status:</label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="form-select"
                                style={{ width: '150px' }}
                            >
                                <option value="all">All Status</option>
                                <option value="success">Success</option>
                                <option value="failed">Failed</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <label style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Date:</label>
                            <input
                                type="date"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                                className="form-input"
                                style={{ width: '180px' }}
                            />
                        </div>

                        <button
                            onClick={() => {
                                setFilterStatus('all');
                                setFilterDate('');
                            }}
                            className="btn btn-ghost btn-sm"
                        >
                            Clear Filters
                        </button>

                        <button
                            onClick={downloadCSV}
                            className="btn btn-primary btn-sm"
                            style={{ marginLeft: 'auto' }}
                        >
                            <Download size={16} />
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* Payments Table */}
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Payment Transactions</h2>
                        <p className="text-secondary">Showing {filteredPayments.length} of {payments.length} payments</p>
                    </div>

                    <div className="card-body" style={{ padding: 0 }}>
                        {loading ? (
                            <div style={{ padding: '3rem', textAlign: 'center' }}>
                                <p>Loading payments...</p>
                            </div>
                        ) : filteredPayments.length === 0 ? (
                            <div style={{ padding: '3rem', textAlign: 'center' }}>
                                <CreditCard size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                                <p style={{ color: 'var(--color-text-secondary)' }}>No payments found</p>
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>User Name</th>
                                            <th>Payment ID</th>
                                            <th>Method</th>
                                            <th>Plan</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Date & Time</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredPayments.map((payment) => (
                                            <tr key={payment.id}>
                                                <td>
                                                    <div style={{ fontWeight: '600' }}>{payment.userName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                                                        {payment.userEmail}
                                                    </div>
                                                </td>
                                                <td>
                                                    <code style={{
                                                        fontSize: '0.75rem',
                                                        background: 'rgba(255,255,255,0.05)',
                                                        padding: '0.25rem 0.5rem',
                                                        borderRadius: '4px'
                                                    }}>
                                                        {payment.paymentId}
                                                    </code>
                                                </td>
                                                <td>
                                                    <span className="badge badge-info">{payment.method}</span>
                                                </td>
                                                <td>
                                                    <div style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                                                        {payment.plan}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{
                                                        fontWeight: '700',
                                                        color: '#10b981',
                                                        fontSize: '1rem'
                                                    }}>
                                                        ₹{payment.amount?.toLocaleString('en-IN')}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={`badge ${payment.status === 'Success'
                                                        ? 'badge-success'
                                                        : payment.status === 'Failed'
                                                            ? 'badge-danger'
                                                            : 'badge-warning'
                                                        }`}>
                                                        {payment.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ fontSize: '0.875rem' }}>
                                                        <div style={{ fontWeight: '500' }}>{payment.date}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                                                            {payment.time}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <style>{`
        .dashboard-layout {
          display: flex;
          min-height: 100vh;
        }

        .dashboard-main {
          flex: 1;
          margin-left: 280px;
          padding: var(--space-2xl);
          background: var(--color-bg-primary);
        }

        .dashboard-header {
          margin-bottom: var(--space-2xl);
        }

        .dashboard-header h1 {
          margin-bottom: var(--space-xs);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .stat-card {
          background: var(--color-bg-secondary);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          display: flex;
          gap: 1rem;
          align-items: center;
          transition: all 0.2s ease;
        }

        .stat-card:hover {
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
        }

        .stat-icon {
          width: 56px;
          height: 56px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .stat-content {
          flex: 1;
        }

        .stat-label {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-bottom: 0.25rem;
        }

        .stat-value {
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--color-text-primary);
        }

        .table-responsive {
          overflow-x: auto;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
        }

        .table thead {
          background: rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .table th {
          padding: 1rem;
          text-align: left;
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .table td {
          padding: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .table tbody tr:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .badge {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.75rem;
          font-size: 0.75rem;
          font-weight: 600;
          border-radius: var(--radius-md);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .badge-success {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .badge-danger {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .badge-warning {
          background: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
          border: 1px solid rgba(251, 191, 36, 0.3);
        }

        .badge-info {
          background: rgba(59, 130, 246, 0.2);
          color: #3b82f6;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        @media (max-width: 768px) {
          .dashboard-main {
            margin-left: 0;
            padding: var(--space-lg);
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .table {
            font-size: 0.875rem;
          }

          .table th,
          .table td {
            padding: 0.75rem 0.5rem;
          }
        }
      `}</style>
        </div>
    );
};

export default RazorpayPayments;
