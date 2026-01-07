import { useState, useEffect } from 'react';
import { database } from '../../firebase';
import { ref, onValue } from 'firebase/database';
import Sidebar from '../../components/Sidebar';
import { CreditCard, Filter, Download, IndianRupee, Calendar, CheckCircle, Search, ArrowUpRight, User, Clock } from 'lucide-react';

const RazorpayPayments = () => {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDate, setFilterDate] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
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

        // Filter by search query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(p =>
                (p.userName && p.userName.toLowerCase().includes(query)) ||
                (p.userEmail && p.userEmail.toLowerCase().includes(query)) ||
                (p.paymentId && p.paymentId.toLowerCase().includes(query))
            );
        }

        setFilteredPayments(filtered);
    }, [filterStatus, filterDate, searchQuery, payments]);

    // Download CSV
    const downloadCSV = () => {
        const headers = ['User Name', 'Email', 'Payment ID', 'Method', 'Status', 'Amount', 'Plan', 'Date', 'Time'];
        const csvData = filteredPayments.map(p => [
            p.userName,
            p.userEmail,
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
                <div className="dashboard-header-section">
                    <div className="header-content">
                        <h1>Razorpay Payments</h1>
                        <p>Real-time transaction monitoring and financial overview</p>
                    </div>
                    <button onClick={downloadCSV} className="btn-export">
                        <Download size={18} />
                        <span>Export Report</span>
                    </button>
                </div>

                {/* Stats Section */}
                <div className="stats-container">
                    <div className="premium-stat-card collection">
                        <div className="stat-info">
                            <span className="label">Total Collection</span>
                            <h2 className="value">₹{totalCollection.toLocaleString('en-IN')}</h2>
                            <span className="trend positive">
                                <ArrowUpRight size={14} />
                                12% from last month
                            </span>
                        </div>
                        <div className="stat-icon-wrapper">
                            <IndianRupee size={28} />
                        </div>
                    </div>

                    <div className="premium-stat-card transactions">
                        <div className="stat-info">
                            <span className="label">Total Transactions</span>
                            <h2 className="value">{payments.length}</h2>
                            <span className="trend">Across all plans</span>
                        </div>
                        <div className="stat-icon-wrapper">
                            <CreditCard size={28} />
                        </div>
                    </div>

                    <div className="premium-stat-card success">
                        <div className="stat-info">
                            <span className="label">Success Rate</span>
                            <h2 className="value">
                                {payments.length > 0
                                    ? Math.round((payments.filter(p => p.status === 'Success').length / payments.length) * 100)
                                    : 0}%
                            </h2>
                            <span className="trend positive">
                                {payments.filter(p => p.status === 'Success').length} successful
                            </span>
                        </div>
                        <div className="stat-icon-wrapper">
                            <CheckCircle size={28} />
                        </div>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="premium-filter-bar glass-card">
                    <div className="search-box">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search by name, email or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="filter-controls">
                        <div className="filter-group">
                            <Filter size={16} className="icon" />
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                <option value="all">All Status</option>
                                <option value="success">Success</option>
                                <option value="failed">Failed</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <Calendar size={16} className="icon" />
                            <input
                                type="date"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                            />
                        </div>

                        {(filterStatus !== 'all' || filterDate || searchQuery) && (
                            <button
                                className="btn-clear"
                                onClick={() => {
                                    setFilterStatus('all');
                                    setFilterDate('');
                                    setSearchQuery('');
                                }}
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* Table Section */}
                <div className="premium-table-container glass-card">
                    <div className="table-header">
                        <h3>Recent Transactions</h3>
                        <span className="count">Showing {filteredPayments.length} results</span>
                    </div>

                    <div className="table-wrapper">
                        {loading ? (
                            <div className="table-loader">
                                <div className="spinner"></div>
                                <p>Syncing transactions...</p>
                            </div>
                        ) : filteredPayments.length === 0 ? (
                            <div className="empty-table">
                                <div className="empty-icon">
                                    <CreditCard size={48} />
                                </div>
                                <h4>No transactions found</h4>
                                <p>Try adjusting your filters or search query</p>
                            </div>
                        ) : (
                            <table className="premium-table">
                                <thead>
                                    <tr>
                                        <th>Artist Details</th>
                                        <th>Transaction ID</th>
                                        <th>Plan & Method</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPayments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td>
                                                <div className="user-cell">
                                                    <div className="user-avatar">
                                                        <User size={16} />
                                                    </div>
                                                    <div className="user-info">
                                                        <span className="name">{payment.userName}</span>
                                                        <span className="email">{payment.userEmail}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="id-cell">
                                                    <code>{payment.paymentId}</code>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="plan-cell">
                                                    <span className="plan">{payment.plan}</span>
                                                    <span className="method">{payment.method}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="amount-cell">
                                                    <span className="currency">₹</span>
                                                    <span className="value">{payment.amount?.toLocaleString('en-IN')}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`status-badge ${payment.status?.toLowerCase()}`}>
                                                    {payment.status === 'Success' && <CheckCircle size={12} />}
                                                    {payment.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="time-cell">
                                                    <div className="date">
                                                        <Calendar size={12} />
                                                        {payment.date}
                                                    </div>
                                                    <div className="time">
                                                        <Clock size={12} />
                                                        {payment.time}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>

            <style>{`
                .dashboard-layout {
                    display: flex;
                    min-height: 100vh;
                    background: #0a0a0f;
                    color: white;
                }

                .dashboard-main {
                    flex: 1;
                    margin-left: 280px;
                    padding: 2.5rem;
                    background: radial-gradient(circle at top right, rgba(168, 85, 247, 0.05), transparent),
                                radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.05), transparent);
                }

                .dashboard-header-section {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2.5rem;
                }

                .header-content h1 {
                    font-size: 2.25rem;
                    font-weight: 800;
                    background: linear-gradient(to right, #fff, rgba(255,255,255,0.7));
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    margin-bottom: 0.5rem;
                }

                .header-content p {
                    color: rgba(255,255,255,0.5);
                    font-size: 1rem;
                }

                .btn-export {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.75rem 1.5rem;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .btn-export:hover {
                    background: rgba(255,255,255,0.1);
                    border-color: rgba(255,255,255,0.2);
                    transform: translateY(-2px);
                }

                /* Stats Container */
                .stats-container {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1.5rem;
                    margin-bottom: 2.5rem;
                }

                .premium-stat-card {
                    position: relative;
                    padding: 2rem;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 24px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    overflow: hidden;
                    transition: all 0.4s ease;
                }

                .premium-stat-card:hover {
                    background: rgba(255,255,255,0.05);
                    border-color: rgba(255,255,255,0.15);
                    transform: translateY(-5px);
                }

                .premium-stat-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(45deg, transparent, rgba(255,255,255,0.03), transparent);
                    transform: translateX(-100%);
                    transition: 0.6s;
                }

                .premium-stat-card:hover::before {
                    transform: translateX(100%);
                }

                .stat-info .label {
                    display: block;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: rgba(255,255,255,0.5);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    margin-bottom: 0.75rem;
                }

                .stat-info .value {
                    font-size: 2rem;
                    font-weight: 800;
                    color: white;
                    margin-bottom: 0.5rem;
                }

                .stat-info .trend {
                    display: flex;
                    align-items: center;
                    gap: 0.35rem;
                    font-size: 0.8125rem;
                    color: rgba(255,255,255,0.4);
                }

                .trend.positive {
                    color: #10b981;
                }

                .stat-icon-wrapper {
                    width: 64px;
                    height: 64px;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(255,255,255,0.05);
                    color: white;
                }

                .collection .stat-icon-wrapper { background: rgba(16, 185, 129, 0.1); color: #10b981; }
                .transactions .stat-icon-wrapper { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
                .success .stat-icon-wrapper { background: rgba(168, 85, 247, 0.1); color: #a855f7; }

                /* Filter Bar */
                .premium-filter-bar {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem 1.5rem;
                    background: rgba(255,255,255,0.02);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 20px;
                    margin-bottom: 2rem;
                    backdrop-filter: blur(10px);
                }

                .search-box {
                    position: relative;
                    flex: 1;
                    max-width: 400px;
                }

                .search-icon {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: rgba(255,255,255,0.3);
                }

                .search-box input {
                    width: 100%;
                    padding: 0.75rem 1rem 0.75rem 3rem;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    color: white;
                    font-size: 0.9375rem;
                    transition: all 0.3s;
                }

                .search-box input:focus {
                    outline: none;
                    background: rgba(255,255,255,0.08);
                    border-color: rgba(168, 85, 247, 0.4);
                    box-shadow: 0 0 0 4px rgba(168, 85, 247, 0.1);
                }

                .filter-controls {
                    display: flex;
                    gap: 1rem;
                    align-items: center;
                }

                .filter-group {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.625rem 1rem;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                }

                .filter-group .icon { color: rgba(255,255,255,0.4); }

                .filter-group select, .filter-group input {
                    background: transparent;
                    border: none;
                    color: white;
                    font-size: 0.875rem;
                    font-weight: 500;
                    cursor: pointer;
                }

                .filter-group select:focus, .filter-group input:focus { outline: none; }

                .btn-clear {
                    padding: 0.5rem 1rem;
                    color: #ef4444;
                    font-size: 0.875rem;
                    font-weight: 600;
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    transition: 0.2s;
                }

                .btn-clear:hover { color: #f87171; }

                /* Table Section */
                .premium-table-container {
                    background: rgba(255,255,255,0.02);
                    border: 1px solid rgba(255,255,255,0.08);
                    border-radius: 24px;
                    overflow: hidden;
                }

                .table-header {
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid rgba(255,255,255,0.08);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .table-header h3 {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin: 0;
                }

                .table-header .count {
                    font-size: 0.8125rem;
                    color: rgba(255,255,255,0.4);
                    background: rgba(255,255,255,0.05);
                    padding: 0.25rem 0.75rem;
                    border-radius: 20px;
                }

                .table-wrapper {
                    min-height: 400px;
                }

                .premium-table {
                    width: 100%;
                    border-collapse: collapse;
                }

                .premium-table th {
                    padding: 1.25rem 2rem;
                    text-align: left;
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: rgba(255,255,255,0.4);
                    text-transform: uppercase;
                    letter-spacing: 1px;
                    background: rgba(255,255,255,0.01);
                }

                .premium-table td {
                    padding: 1.25rem 2rem;
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                    vertical-align: middle;
                }

                .premium-table tr:last-child td { border-bottom: none; }

                .premium-table tr:hover td {
                    background: rgba(255,255,255,0.02);
                }

                /* Cell Styles */
                .user-cell {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .user-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(59, 130, 246, 0.2));
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                }

                .user-info .name {
                    display: block;
                    font-weight: 600;
                    color: white;
                    margin-bottom: 0.125rem;
                }

                .user-info .email {
                    display: block;
                    font-size: 0.75rem;
                    color: rgba(255,255,255,0.4);
                }

                .id-cell code {
                    font-family: 'Fira Code', monospace;
                    font-size: 0.8125rem;
                    color: rgba(168, 85, 247, 0.8);
                    background: rgba(168, 85, 247, 0.1);
                    padding: 0.25rem 0.5rem;
                    border-radius: 6px;
                }

                .plan-cell .plan {
                    display: block;
                    font-weight: 600;
                    color: white;
                    margin-bottom: 0.25rem;
                }

                .plan-cell .method {
                    display: inline-block;
                    font-size: 0.6875rem;
                    font-weight: 700;
                    color: rgba(59, 130, 246, 0.8);
                    background: rgba(59, 130, 246, 0.1);
                    padding: 0.125rem 0.5rem;
                    border-radius: 4px;
                    text-transform: uppercase;
                }

                .amount-cell {
                    display: flex;
                    align-items: baseline;
                    gap: 0.25rem;
                }

                .amount-cell .currency {
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: #10b981;
                }

                .amount-cell .value {
                    font-size: 1.125rem;
                    font-weight: 800;
                    color: white;
                }

                .status-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.35rem;
                    padding: 0.375rem 0.75rem;
                    border-radius: 10px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    text-transform: capitalize;
                }

                .status-badge.success { background: rgba(16, 185, 129, 0.1); color: #10b981; }
                .status-badge.failed { background: rgba(239, 68, 68, 0.1); color: #ef4444; }
                .status-badge.pending { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }

                .time-cell .date {
                    display: flex;
                    align-items: center;
                    gap: 0.35rem;
                    font-size: 0.8125rem;
                    font-weight: 500;
                    color: white;
                    margin-bottom: 0.25rem;
                }

                .time-cell .time {
                    display: flex;
                    align-items: center;
                    gap: 0.35rem;
                    font-size: 0.75rem;
                    color: rgba(255,255,255,0.4);
                }

                /* Loader & Empty State */
                .table-loader {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 5rem;
                }

                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(168, 85, 247, 0.1);
                    border-top-color: #a855f7;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin-bottom: 1rem;
                }

                @keyframes spin { to { transform: rotate(360deg); } }

                .empty-table {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 5rem;
                    text-align: center;
                }

                .empty-icon {
                    width: 80px;
                    height: 80px;
                    border-radius: 30px;
                    background: rgba(255,255,255,0.03);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: rgba(255,255,255,0.1);
                    margin-bottom: 1.5rem;
                }

                .empty-table h4 { margin: 0 0 0.5rem 0; font-size: 1.25rem; }
                .empty-table p { color: rgba(255,255,255,0.4); margin: 0; }

                @media (max-width: 1200px) {
                    .stats-container { grid-template-columns: 1fr; }
                    .premium-filter-bar { flex-direction: column; gap: 1rem; align-items: stretch; }
                    .search-box { max-width: none; }
                }

                @media (max-width: 768px) {
                    .dashboard-main { margin-left: 0; padding: 1.5rem; }
                    .dashboard-header-section { flex-direction: column; align-items: flex-start; gap: 1rem; }
                    .premium-table th:nth-child(2), .premium-table td:nth-child(2),
                    .premium-table th:nth-child(3), .premium-table td:nth-child(3) { display: none; }
                }
            `}</style>
        </div>
    );
};

export default RazorpayPayments;
