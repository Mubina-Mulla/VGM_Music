import os

file_path = '/Users/vijay/Documents/VGM_music/src/pages/artist/Earnings.jsx'

with open(file_path, 'r') as f:
    lines = f.readlines()

# Indices are 0-based, so line 806 is index 805
start_idx = 805
# Line 963 is index 962. We want to exclude it, so we slice up to 963 (exclusive)
# Wait, lines[963] is line 964. So we want lines[:805] + new + lines[963:]
end_idx = 963

new_content = """                                    }).map(song => {
                                        return (
                                            <tr key={song.id}>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                            </tr>
                                        );
                                    })}

                                    {/* All Payments (Admin + Songs) */}
                                    {paymentRequests.filter(p => {
                                        // Filter by month if selected
                                        if (selectedDate) {
                                            if (p.month === selectedDate) return true;
                                            if (p.requestedAt) {
                                                const paymentDate = new Date(p.requestedAt);
                                                const [year, month] = selectedDate.split('-');
                                                return paymentDate.getFullYear() === parseInt(year) && 
                                                       paymentDate.getMonth() === parseInt(month) - 1;
                                            }
                                            return false;
                                        }
                                        return true;
                                    }).map((payment, idx) => {
                                        // Lookup song title if missing
                                        const song = approvedSongs.find(s => s.id === payment.songId);
                                        const displayTitle = payment.songTitle || song?.title || 'Payment';
                                        
                                        return (
                                            <tr key={`payment-${idx}`}>
                                                <td><Music size={16} style={{ display: 'inline', marginRight: '8px' }} />{displayTitle}</td>
                                                <td><span className="earnings-amount">₹{(payment.amount || 0).toLocaleString()}</span></td>
                                                <td>{payment.requestedAt ? new Date(payment.requestedAt).toLocaleDateString() : '—'}</td>
                                                <td>
                                                    {payment.status === 'pending' && <span className="badge badge-warning">Pending</span>}
                                                    {payment.status === 'paid' && <span className="badge badge-success">Paid</span>}
                                                </td>
                                                <td>
                                                    {payment.status === 'pending' && (
                                                        <button className="btn btn-sm btn-success" onClick={() => {
                                                            // Accept payment logic
                                                            const updatedPayment = { ...payment, status: 'paid', paidAt: new Date().toISOString() };
                                                            update(ref(database, `artist/${user.email.replace(/\./g, '_')}/payments/${payment.id}`), {
                                                                status: 'paid',
                                                                paidAt: new Date().toISOString()
                                                            }).then(() => {
                                                                showToast('Payment accepted!', 'success');
                                                                fetchPayments();
                                                            });
                                                        }}>
                                                            <Check size={16} /> Accept
                                                        </button>
                                                    )}
                                                    {(payment.status === 'paid' || payment.status === 'accepted') && (
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <span style={{ color: 'var(--color-success)' }}>✓ Completed</span>
                                                            <button className="btn btn-sm btn-info" onClick={() => generateInvoice(payment)}>
                                                                <FileDown size={16} /> Invoice
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
"""

final_lines = lines[:start_idx] + [new_content + '\n'] + lines[end_idx:]

with open(file_path, 'w') as f:
    f.writelines(final_lines)

print("Successfully updated Earnings.jsx")
