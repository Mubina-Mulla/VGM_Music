// Helper function to format month from monthKey (YYYY-MM)
export const formatMonthDisplay = (monthKey) => {
    const [year, month] = monthKey.split('-');
    const monthDate = new Date(parseInt(year), parseInt(month) - 1);
    return monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

// This is the corrected Payment History rendering section
// Replace lines 962-1093 in Earnings.jsx with this code:

/*
) : Object.keys(groupedPayments)
    .filter(monthKey => {
        // Filter by search if needed
        if (!searchTerm) return true;
        
        const monthPayments = groupedPayments[monthKey];
        return monthPayments.some(payment => 
            (payment.songTitle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (payment.note || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    })
    .sort((a, b) => b.localeCompare(a)) // Sort months descending
    .map(monthKey => {
        const monthPayments = groupedPayments[monthKey];
        const latestPayment = monthPayments[0];
        const isExpanded = expandedSong === monthKey;
        const totalAmount = monthPayments.reduce((sum, p) => sum + p.amount, 0);
        
        // Format month display
        const [year, month] = monthKey.split('-');
        const monthDate = new Date(parseInt(year), parseInt(month) - 1);
        const monthName = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        return (
            <React.Fragment key={monthKey}>
                <tr
                    className={`grouped-payment-row ${isExpanded ? 'expanded' : ''}`}
                    style={{ cursor: monthPayments.length > 1 ? 'pointer' : 'default' }}
                    onClick={() => monthPayments.length > 1 && setExpandedSong(isExpanded ? null : monthKey)}
                >
                    <td>
                        <div>{new Date(latestPayment.paidAt || latestPayment.requestedAt).toLocaleDateString()}</div>
                    </td>
                    <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar size={16} />
                            <span style={{ fontWeight: '600' }}>{monthName}</span>
                            {monthPayments.length > 1 && (
                                <>
                                    <span className="payment-count-badge">
                                        {monthPayments.length} payments
                                    </span>
                                    <span style={{ marginLeft: 'auto', fontSize: '1.2rem' }}>
                                        {isExpanded ? '▼' : '▶'}
                                    </span>
                                </>
                            )}
                        </div>
                    </td>
                    <td className="earnings-amount">
                        ₹{totalAmount.toLocaleString()}
                        {monthPayments.length > 1 && (
                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                                Latest: ₹{latestPayment.amount.toLocaleString()}
                            </div>
                        )}
                    </td>
                    <td>
                        {latestPayment.paymentMode ? (
                            <span className="badge badge-info">{latestPayment.paymentMode}</span>
                        ) : (
                            <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>
                        )}
                    </td>
                    <td>
                        {latestPayment.status === 'paid' ? (
                            <span className="badge badge-success">Paid</span>
                        ) : (
                            <span className="badge badge-warning">Pending</span>
                        )}
                    </td>
                    <td>
                        {latestPayment.status === 'paid' && (
                            <button
                                className="btn btn-sm btn-secondary"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    downloadInvoice(latestPayment);
                                }}
                                title="Download Invoice"
                            >
                                <Download size={16} />
                                Invoice
                            </button>
                        )}
                    </td>
                </tr>

                {isExpanded && monthPayments.slice(1).map((payment, idx) => (
                    <tr key={`${monthKey}-${idx}`} className="expanded-payment-row">
                        <td style={{ paddingLeft: '2rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)' }}>
                            {new Date(payment.paidAt || payment.requestedAt).toLocaleDateString()}
                        </td>
                        <td style={{ paddingLeft: '3rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)' }}>
                            {payment.songTitle || `Payment #${idx + 2}`}
                            {payment.note && (
                                <div style={{ fontSize: '0.75rem', marginTop: '4px' }}>
                                    Note: {payment.note}
                                </div>
                            )}
                        </td>
                        <td className="earnings-amount">₹{payment.amount.toLocaleString()}</td>
                        <td>
                            {payment.paymentMode ? (
                                <span className="badge badge-info">{payment.paymentMode}</span>
                            ) : (
                                <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>
                            )}
                        </td>
                        <td>
                            {payment.status === 'paid' ? (
                                <span className="badge badge-success">Paid</span>
                            ) : (
                                <span className="badge badge-warning">Pending</span>
                            )}
                        </td>
                        <td>
                            {payment.status === 'paid' && (
                                <button
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => downloadInvoice(payment)}
                                    title="Download Invoice"
                                >
                                    <Download size={16} />
                                    Invoice
                                </button>
                            )}
                        </td>
                    </tr>
                ))}
            </React.Fragment>
        );
    })}
*/
