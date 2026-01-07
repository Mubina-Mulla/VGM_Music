import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { IndianRupee, Send, Check, Clock, Music, Download, ArrowLeft, Search, X, Calendar, FileDown } from 'lucide-react';
import { database } from '../../firebase';
import { ref, get, update, onValue, off } from 'firebase/database';
import { useToast, ToastContainer } from '../../components/Toast';

const Earnings = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { toasts, showToast, removeToast } = useToast();
    const [approvedSongs, setApprovedSongs] = useState([]);
    const [paymentRequests, setPaymentRequests] = useState([]);
    const [loadingSongs, setLoadingSongs] = useState(true);
    const [loadingPayments, setLoadingPayments] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedSong, setSelectedSong] = useState(null);
    const [modalAmount, setModalAmount] = useState('');
    const [groupedPayments, setGroupedPayments] = useState({});
    const [expandedSong, setExpandedSong] = useState(null);

    // Search and Filter State
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'paid'
    const [viewMode, setViewMode] = useState('requests'); // 'requests', 'history'
    const [historyStatusFilter, setHistoryStatusFilter] = useState('all'); // 'all', 'pending', 'paid' for Payment History
    const [selectedMonth, setSelectedMonth] = useState('all');
    const [availableMonths, setAvailableMonths] = useState([]);
    const [dateFilterType, setDateFilterType] = useState('custom'); // 'all', 'month', 'custom'

    // Get current month in YYYY-MM format
    const getCurrentMonth = () => {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        return `${year}-${month}`;
    };

    const [selectedDate, setSelectedDate] = useState(getCurrentMonth());

    useEffect(() => {
        if (user?.uid && user?.email) {
            fetchSongs();

            const emailKey = user.email.replace(/\./g, '_');
            const requestsRef = ref(database, `paymentRequests/${emailKey}`);
            const adminPaymentsRef = ref(database, `payments/${emailKey}`);

            let requestsData = [];
            let adminPaymentsData = [];

            // Helper to process and update state
            const updateState = () => {
                const allPayments = [...requestsData, ...adminPaymentsData];

                // Sort by date (newest first)
                allPayments.sort((a, b) => {
                    const dateA = new Date(a.paidAt || a.requestedAt);
                    const dateB = new Date(b.paidAt || b.requestedAt);
                    return dateB - dateA;
                });

                // Group payments by month
                const grouped = {};
                allPayments.forEach(payment => {
                    const paymentDate = new Date(payment.paidAt || payment.requestedAt);
                    if (!isNaN(paymentDate.getTime())) {
                        const monthKey = `${paymentDate.getFullYear()}-${String(paymentDate.getMonth() + 1).padStart(2, '0')}`;
                        if (!grouped[monthKey]) {
                            grouped[monthKey] = [];
                        }
                        grouped[monthKey].push(payment);
                    }
                });

                // Sort each month's payments
                Object.keys(grouped).forEach(monthKey => {
                    grouped[monthKey].sort((a, b) => {
                        const dateA = new Date(a.paidAt || a.requestedAt);
                        const dateB = new Date(b.paidAt || b.requestedAt);
                        return dateB - dateA;
                    });
                });

                setPaymentRequests(allPayments);
                setGroupedPayments(grouped);

                // Extract available months
                const months = new Set();
                allPayments.forEach(payment => {
                    const date = new Date(payment.paidAt || payment.requestedAt);
                    if (!isNaN(date.getTime())) {
                        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                        months.add(monthKey);
                    }
                });
                setAvailableMonths(Array.from(months).sort().reverse());
                setLoadingPayments(false);
            };

            setLoadingPayments(true);

            // Listener for Payment Requests
            const unsubscribeRequests = onValue(requestsRef, (snapshot) => {
                requestsData = [];
                if (snapshot.exists()) {
                    snapshot.forEach(child => {
                        requestsData.push({
                            id: child.key,
                            type: 'request',
                            ...child.val()
                        });
                    });
                }
                updateState();
            }, (error) => {
                console.error('Error fetching payment requests:', error);
                setLoadingPayments(false);
            });

            // Listener for Admin Payments
            const unsubscribeAdminPayments = onValue(adminPaymentsRef, (snapshot) => {
                adminPaymentsData = [];
                if (snapshot.exists()) {
                    snapshot.forEach(child => {
                        adminPaymentsData.push({
                            id: child.key,
                            type: 'payment',
                            ...child.val()
                        });
                    });
                }
                updateState();
            }, (error) => {
                console.error('Error fetching admin payments:', error);
                setLoadingPayments(false);
            });

            return () => {
                unsubscribeRequests();
                unsubscribeAdminPayments();
            };
        }
    }, [user?.uid, user?.email]);

    const fetchSongs = async () => {
        try {
            setLoadingSongs(true);
            const songsRef = ref(database, 'songs');
            const songsSnapshot = await get(songsRef);

            if (songsSnapshot.exists()) {
                const allSongs = [];
                songsSnapshot.forEach(child => {
                    const song = child.val();
                    // Only approved songs for this artist
                    if (song.artistId === user.uid && song.status === 'approved') {
                        allSongs.push({ id: child.key, ...song });
                    }
                });
                setApprovedSongs(allSongs);
            }
            setLoadingSongs(false);
        } catch (error) {
            console.error('Error fetching songs:', error);
            setLoadingSongs(false);
            throw error;
        }
    };

    const requestPayment = (song) => {
        // Check if already requested
        const existing = paymentRequests.find(r => r.songId === song.id && r.status === 'pending');
        if (existing) {
            showToast('Payment already requested for this song', 'info');
            return;
        }

        // Open modal
        setSelectedSong(song);
        setModalAmount('');
        setShowModal(true);
    };

    const submitPayment = async () => {
        try {
            const amount = parseFloat(modalAmount);
            if (isNaN(amount) || amount <= 0) {
                showToast('Please enter a valid amount', 'error');
                return;
            }

            // Create hierarchical structure: email -> songTitle -> details
            const emailKey = user.email.replace(/\./g, '_');
            const songKey = selectedSong.title.replace(/[.#$[\]]/g, '_');

            const paymentData = {
                songId: selectedSong.id,
                songTitle: selectedSong.title,
                artistId: user.uid,
                artistName: user.name,
                artistEmail: user.email,
                amount: amount,
                requestedAt: new Date().toISOString(),
                status: 'pending'
            };

            const paymentRef = ref(database, `paymentRequests/${emailKey}/${songKey}`);
            await update(paymentRef, paymentData);

            showToast(`Payment request of ₹${amount.toLocaleString()} submitted!`, 'success');
            setShowModal(false);
            setSelectedSong(null);
            setModalAmount('');
            // Refresh both songs and payments
            await Promise.all([fetchSongs(), fetchPayments()]);
        } catch (error) {
            console.error('Error requesting payment:', error);
            showToast('Error submitting request', 'error');
        }
    };

    const getPaymentStatus = (songId) => {
        const request = paymentRequests.find(r => r.songId === songId);
        return request?.status || null;
    };

    const getRequestedAmount = (songId) => {
        const request = paymentRequests.find(r => r.songId === songId);
        return request?.amount || 0;
    };

    const getTotalEarnings = () => {
        // Calculate from payment requests instead of song earnings
        return paymentRequests
            .filter(r => r.status === 'paid')
            .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
    };

    const getPendingAmount = () => {
        const filteredPayments = getFilteredPayments();
        return filteredPayments
            .filter(r => r.status === 'pending')
            .reduce((sum, r) => sum + r.amount, 0);
    };

    const getPaidAmount = () => {
        const filteredPayments = getFilteredPayments();
        return filteredPayments
            .filter(r => r.status === 'paid')
            .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0);
    };

    const getFilteredPayments = () => {
        // If no date is selected, return all payments
        if (!selectedDate) return paymentRequests;

        // Filter by selected month
        if (selectedDate) {
            return paymentRequests.filter(r => {
                const paymentDate = new Date(r.paidAt || r.requestedAt);
                const filterDate = new Date(selectedDate);
                if (isNaN(paymentDate.getTime())) return false;

                // Filter by month and year of selected date
                return paymentDate.getMonth() === filterDate.getMonth() &&
                    paymentDate.getFullYear() === filterDate.getFullYear();
            });
        }

        return paymentRequests;
    };

    const formatMonthLabel = (monthKey) => {
        if (monthKey === 'all') return 'All Time';
        const [year, month] = monthKey.split('-');
        const date = new Date(year, parseInt(month) - 1);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    const getCurrentFilterLabel = () => {
        if (!selectedDate) return 'All_Time';
        const date = new Date(selectedDate);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    // CSV Export Functions
    const downloadCSV = (data, filename) => {
        // Add UTF-8 BOM for proper Excel encoding
        const BOM = '\uFEFF';
        const csv = BOM + data.join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const escapeCSV = (value) => {
        if (value === null || value === undefined) return '';
        const stringValue = String(value);
        // Escape quotes and wrap in quotes if contains comma, quote, or newline
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    };

    const exportApprovedSongs = () => {
        // Get filtered payment requests based on selected month
        const filteredPayments = getFilteredPayments();

        // Use payment requests directly - they already contain the data we need
        const dataToExport = filteredPayments.filter(payment => {
            // Include both song payments and admin payments
            const matchesSearch = payment.songTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                payment.month?.includes(searchTerm);
            const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
            return matchesSearch && matchesStatus;
        });

        const headers = [
            'Date',
            'Song Title / Month',
            'Amount (₹)',
            'Status',
            'Payment Date',
            'Payment Mode',
            'Note'
        ];

        const rows = dataToExport.map(payment => {
            const requestDate = payment.requestedAt ? new Date(payment.requestedAt).toLocaleDateString('en-IN') : 'N/A';
            const paymentDate = payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('en-IN') : 'N/A';
            const songOrMonth = payment.songTitle || (payment.month ? formatMonthLabel(payment.month) : 'N/A');

            return [
                escapeCSV(requestDate),
                escapeCSV(songOrMonth),
                escapeCSV(payment.amount || 0),
                escapeCSV((payment.status || 'pending').toUpperCase()),
                escapeCSV(paymentDate),
                escapeCSV(payment.paymentMode || 'N/A'),
                escapeCSV(payment.note || '')
            ];
        });

        const csv = [headers.join(','), ...rows.map(row => row.join(','))];
        const dateLabel = getCurrentFilterLabel().replace(/\s+/g, '_');
        const filename = `Payment_Report_${dateLabel}_${new Date().toLocaleDateString('en-IN').replace(/\//g, '-')}.csv`;
        downloadCSV(csv, filename);
        showToast('CSV exported successfully! Check your downloads.', 'success');
    };

    const exportPaymentHistory = () => {
        const filteredPayments = getFilteredPayments().filter(payment => {
            const songTitle = payment.songTitle || payment.month || 'Unknown';
            return songTitle.toLowerCase().includes(searchTerm.toLowerCase());
        });

        const headers = [
            'Request Date',
            'Song Title / Month',
            'Amount (₹)',
            'Payment Mode',
            'Status',
            'Payment Date',
            'Processed By',
            'Note'
        ];

        const rows = filteredPayments.map(payment => [
            escapeCSV(payment.requestedAt ? new Date(payment.requestedAt).toLocaleDateString('en-IN') : 'N/A'),
            escapeCSV(payment.songTitle || (payment.month ? formatMonthLabel(payment.month) : 'Unknown')),
            escapeCSV(payment.amount || 0),
            escapeCSV(payment.paymentMode || 'N/A'),
            escapeCSV((payment.status || 'pending').toUpperCase()),
            escapeCSV(payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('en-IN') : 'N/A'),
            escapeCSV(payment.paidBy || 'N/A'),
            escapeCSV(payment.note || '')
        ]);

        const csv = [headers.join(','), ...rows.map(row => row.join(','))];
        const dateLabel = getCurrentFilterLabel().replace(/\s+/g, '_');
        const filename = `Payment_History_${dateLabel}_${new Date().toLocaleDateString('en-IN').replace(/\//g, '-')}.csv`;
        downloadCSV(csv, filename);
        showToast('Payment history exported successfully!', 'success');
    };

    const exportPendingPayments = () => {
        const pendingPayments = getFilteredPayments().filter(r => r.status === 'pending');

        const headers = [
            'Request Date',
            'Song Title / Month',
            'Amount (₹)',
            'Days Pending'
        ];

        const rows = pendingPayments.map(payment => {
            const requestDate = payment.requestedAt ? new Date(payment.requestedAt) : new Date();
            const daysPending = Math.floor((new Date() - requestDate) / (1000 * 60 * 60 * 24));

            return [
                escapeCSV(requestDate.toLocaleDateString('en-IN')),
                escapeCSV(payment.songTitle || (payment.month ? formatMonthLabel(payment.month) : 'Unknown')),
                escapeCSV(payment.amount || 0),
                escapeCSV(daysPending)
            ];
        });

        const csv = [headers.join(','), ...rows.map(row => row.join(','))];
        const dateLabel = getCurrentFilterLabel().replace(/\s+/g, '_');
        const filename = `Pending_Payments_${dateLabel}_${new Date().toLocaleDateString('en-IN').replace(/\//g, '-')}.csv`;
        downloadCSV(csv, filename);
        showToast('Pending payments exported successfully!', 'success');
    };

    const exportPaidPayments = () => {
        const paidPayments = getFilteredPayments().filter(r => r.status === 'paid');

        const headers = [
            'Payment Date',
            'Song Title / Month',
            'Amount (₹)',
            'Payment Mode',
            'Processed By',
            'Note'
        ];

        const rows = paidPayments.map(payment => [
            escapeCSV(payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('en-IN') : 'N/A'),
            escapeCSV(payment.songTitle || (payment.month ? formatMonthLabel(payment.month) : 'Unknown')),
            escapeCSV(payment.amount || 0),
            escapeCSV(payment.paymentMode || 'N/A'),
            escapeCSV(payment.paidBy || 'N/A'),
            escapeCSV(payment.note || '')
        ]);

        const csv = [headers.join(','), ...rows.map(row => row.join(','))];
        const dateLabel = getCurrentFilterLabel().replace(/\s+/g, '_');
        const filename = `Paid_Payments_${dateLabel}_${new Date().toLocaleDateString('en-IN').replace(/\//g, '-')}.csv`;
        downloadCSV(csv, filename);
        showToast('Paid payments exported successfully!', 'success');
    };

    const downloadInvoice = (request) => {
        // Generate invoice number
        const invoiceNo = `INV-${request.id.substring(0, 8).toUpperCase()}`;
        const issueDate = new Date(request.paidAt || request.requestedAt).toLocaleDateString();

        // Create invoice HTML
        const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Invoice ${invoiceNo}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 40px; background: #f5f5f5; }
        .invoice { max-width: 800px; margin: 0 auto; background: white; padding: 40px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
        .header { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .header h1 { font-size: 36px; color: #333; }
        .invoice-details { text-align: right; color: #666; }
        .invoice-details div { margin: 5px 0; }
        .parties { display: flex; justify-content: space-between; margin-bottom: 40px; }
        .party { flex: 1; }
        .party h3 { color: #333; margin-bottom: 10px; font-size: 14px; text-transform: uppercase; }
        .party-name { font-weight: bold; font-size: 16px; margin-bottom: 5px; }
        .party-details { color: #666; font-size: 14px; line-height: 1.6; }
        table { width: 100%; border-collapse: collapse; margin: 30px 0; }
        th { background: #f0f0f0; padding: 12px; text-align: left; border-bottom: 2px solid #ddd; font-size: 14px; }
        td { padding: 12px; border-bottom: 1px solid #eee; font-size: 14px; }
        .total-row { background: #f9f9f9; font-weight: bold; font-size: 16px; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px; }
        .footer p { margin: 8px 0; }
    </style>
</head>
<body>
    <div class="invoice">
        <div class="header">
            <h1>INVOICE</h1>
            <div class="invoice-details">
                <div><strong>Invoice #:</strong> ${invoiceNo}</div>
                <div><strong>Issue Date:</strong> ${issueDate}</div>
                ${request.paidAt ? `<div><strong>Payment Date:</strong> ${new Date(request.paidAt).toLocaleDateString()}</div>` : ''}
            </div>
        </div>

        <div class="parties">
            <div class="party">
                <h3>Bill From:</h3>
                <div class="party-name">Loksetu Music Platform</div>
                <div class="party-details">
                    Music Distribution Platform<br>
                    Loksetumedia@gmail.com<br>
                    7020650501
                </div>
            </div>
            <div class="party">
                <h3>Bill To:</h3>
                <div class="party-name">${request.artistName}</div>
                <div class="party-details">
                    ${request.artistEmail}<br>
                    Artist ID: ${request.artistId}
                </div>
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Description</th>
                    <th style="text-align: right;">Amount</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>${new Date(request.requestedAt || request.paidAt).toLocaleDateString()}</td>
                    <td>Payment for Song: <strong>${request.songTitle}</strong></td>
                    <td style="text-align: right;">₹${request.amount.toLocaleString()}</td>
                </tr>
                <tr class="total-row">
                    <td colspan="2" style="text-align: right;">Total Amount</td>
                    <td style="text-align: right;">₹${request.amount.toLocaleString()}</td>
                </tr>
            </tbody>
        </table>

        <div class="footer">
            ${request.paymentMode ? `<p><strong>Payment Mode:</strong> ${request.paymentMode}</p>` : ''}
            <p><strong>Payment Status:</strong> ${request.status === 'paid' ? 'PAID' : 'PENDING'}</p>
            ${request.paidBy ? `<p><strong>Processed By:</strong> ${request.paidBy}</p>` : ''}
            ${request.note ? `<p><strong>Note:</strong> ${request.note}</p>` : ''}
            <p style="margin-top: 20px;"><strong>Thank you for using Loksetu Music Platform!</strong></p>
        </div>
    </div>
</body>
</html>
        `;

        // Create blob and download
        const blob = new Blob([invoiceHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Invoice_${invoiceNo}_${request.artistName.replace(/\s+/g, '_')}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast('Invoice downloaded successfully!', 'success');
    };

    const generateInvoice = (payment) => {
        const invoiceHTML = `<!DOCTYPE html>
<html><head><title>Invoice</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: Arial, sans-serif; padding: 40px; background: #f5f5f5; }
.invoice { max-width: 800px; margin: 0 auto; background: white; padding: 40px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
h1 { font-size: 32px; margin-bottom: 20px; }
.header { display: flex; justify-content: space-between; margin-bottom: 30px; }
.company, .customer { flex: 1; }
.info-label { font-weight: bold; margin-bottom: 5px; }
.invoice-details { text-align: right; margin-bottom: 20px; color: #666; }
table { width: 100%; border-collapse: collapse; margin: 30px 0; background: #f9f9f9; }
th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
th { background: #e0e0e0; font-weight: bold; }
.total-row { background: white; font-weight: bold; }
.payment-details { margin-top: 30px; }
.payment-details div { margin-bottom: 5px; }
.thank-you { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; }
.buttons { margin-top: 30px; text-align: center; }
button { padding: 12px 24px; margin: 0 10px; font-size: 16px; cursor: pointer; border: none; border-radius: 4px; background: #4CAF50; color: white; }
button:hover { background: #45a049; }
@media print { .buttons { display: none; } }
</style></head><body>
<div class="invoice">
<h1>INVOICE</h1>
<div class="invoice-details">
<div><strong>Invoice #:</strong> INV-${(payment.id || Date.now()).toString().substring(0, 8).toUpperCase()}</div>
<div><strong>Issue Date:</strong> ${new Date().toLocaleDateString()}</div>
<div><strong>Payment Date:</strong> ${payment.acceptedAt ? new Date(payment.acceptedAt).toLocaleDateString() : new Date().toLocaleDateString()}</div>
</div>
<div class="header">
<div class="company">
<div class="info-label">BILL FROM:</div>
<div><strong>Loksetu Music Platform</strong></div>
<div>Music Distribution Platform</div>
<div>Loksetumedia@gmail.com</div>
<div>7020650501</div>
</div>
<div class="customer">
<div class="info-label">BILL TO:</div>
<div><strong>${user.displayName || user.email}</strong></div>
${user.displayName ? `<div>${user.email}</div>` : ''}
</div>
</div>
<table>
<tr><th>Date</th><th>Description</th><th>Amount</th></tr>
<tr>
<td>${payment.requestedAt ? new Date(payment.requestedAt).toLocaleDateString() : new Date().toLocaleDateString()}</td>
<td>Payment for ${payment.month ? new Date(payment.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : payment.songTitle || 'Services'}</td>
<td>₹${(payment.amount || 0).toLocaleString()}</td>
</tr>
<tr class="total-row">
<td colspan="2" style="text-align: right;"><strong>Total Amount</strong></td>
<td><strong>₹${(payment.amount || 0).toLocaleString()}</strong></td>
</tr>
</table>
<div class="payment-details">
<div><strong>Payment Mode:</strong> ${payment.paymentMode || 'Bank Transfer'}</div>
<div><strong>Payment Status:</strong> ${payment.status === 'accepted' ? 'ACCEPTED' : 'PAID'}</div>
<div><strong>Processed By:</strong> ${payment.initiatedBy || 'Admin'}</div>
${payment.note ? `<div><strong>Note:</strong> ${payment.note}</div>` : ''}
</div>
<div class="thank-you">Thank you for using Loksetu Music Platform!</div>
<div class="buttons">
<button onclick="window.print()">📥 Download PDF</button>
<button onclick="window.print()">🖨️ Print</button>
</div>
</div></body></html>`;
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(invoiceHTML);
            printWindow.document.close();
        }
    };

    // ... I'll jump to the rendering part ...

    return (
        <div className="dashboard-layout">
            <ToastContainer toasts={toasts} onClose={removeToast} />
            <Sidebar role="artist" />

            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <button
                            className="back-button"
                            onClick={() => navigate('/artist/dashboard')}
                            title="Back to Dashboard"
                        >
                            <ArrowLeft size={20} />
                            Back
                        </button>
                        <h1>Earnings & Payments</h1>
                        <p className="text-secondary">Track earnings and request payments</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card glass-card">
                        <IndianRupee size={32} className="card-icon green-icon" />
                        <div className="stat-content">
                            <div className="stat-value">₹{getTotalEarnings().toLocaleString()}</div>
                            <div className="stat-label">TOTAL EARNINGS</div>
                        </div>
                    </div>

                    <div className="stat-card glass-card">
                        <Clock size={32} className="card-icon orange-icon" />
                        <div className="stat-content">
                            <div className="stat-value">{getFilteredPayments().filter(r => r.status === 'pending').length}</div>
                            <div className="stat-label">PENDING REQUESTS</div>
                        </div>
                    </div>

                    <div className="stat-card glass-card">
                        <Check size={32} className="card-icon blue-icon" />
                        <div className="stat-content">
                            <div className="stat-value">₹{getPaidAmount().toLocaleString()}</div>
                            <div className="stat-label">PAID AMOUNT</div>
                        </div>
                    </div>
                </div>

                {/* Search and Filters Section */}
                <div className="search-filter-section glass-card" style={{ marginBottom: '2rem', padding: '1.5rem', display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <div className="search-wrapper" style={{ flex: 1, minWidth: '300px', position: 'relative' }}>
                        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                        <input
                            type="text"
                            placeholder={viewMode === 'history' ? "Search payment history..." : "Search songs..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '12px 12px 12px 48px',
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '1rem'
                            }}
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                style={{
                                    position: 'absolute',
                                    right: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    color: 'rgba(255,255,255,0.4)',
                                    cursor: 'pointer'
                                }}
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className="filter-group" style={{ display: 'flex', gap: '0.75rem' }}>
                        <button
                            onClick={() => { setViewMode('requests'); setStatusFilter('all'); }}
                            className={`filter-btn ${viewMode === 'requests' && statusFilter === 'all' ? 'active' : ''}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => { setViewMode('requests'); setStatusFilter('pending'); }}
                            className={`filter-btn ${viewMode === 'requests' && statusFilter === 'pending' ? 'active' : ''}`}
                        >
                            Pending
                        </button>
                        <button
                            onClick={() => { setViewMode('requests'); setStatusFilter('paid'); }}
                            className={`filter-btn ${viewMode === 'requests' && statusFilter === 'paid' ? 'active' : ''}`}
                        >
                            Completed
                        </button>
                        <button
                            onClick={() => setViewMode('history')}
                            className={`filter-btn ${viewMode === 'history' ? 'active' : ''}`}
                        >
                            History
                        </button>
                    </div>
                </div>

                {/* Approved Songs */}
                {viewMode === 'requests' && (
                    <div className="content-section glass-card-elevated">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <h2 className="section-title" style={{ margin: 0 }}>Payment</h2>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                {/* Date Picker */}
                                <input
                                    type="month"
                                    value={selectedDate}
                                    onChange={(e) => {
                                        setSelectedDate(e.target.value);
                                        setDateFilterType('custom');
                                    }}
                                    style={{
                                        padding: '0.75rem 1.25rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '2px solid rgba(168, 85, 247, 0.3)',
                                        borderRadius: 'var(--radius-lg)',
                                        color: selectedDate ? 'var(--color-text-primary)' : 'rgba(255, 255, 255, 0.5)',
                                        fontSize: '0.875rem',
                                        fontWeight: '500',
                                        cursor: 'pointer',
                                        minWidth: '200px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.borderColor = 'rgba(168, 85, 247, 0.5)';
                                        e.target.style.background = 'rgba(255, 255, 255, 0.08)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.borderColor = 'rgba(168, 85, 247, 0.3)';
                                        e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                                    }}
                                />

                                {/* Export CSV Button */}
                                <button className="btn-export" onClick={exportApprovedSongs}>
                                    <FileDown size={16} />
                                    Export CSV
                                </button>
                            </div>
                        </div>

                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Month</th>
                                        <th>Amount</th>
                                        <th>Payment Date</th>
                                        <th>Payment Mode</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loadingSongs ? (
                                        // Skeleton loader
                                        [...Array(3)].map((_, idx) => (
                                            <tr key={idx}>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-badge"></div></td>
                                                <td><div className="skeleton skeleton-button"></div></td>
                                            </tr>
                                        ))

                                    ) : approvedSongs.filter(song => {
                                        const request = paymentRequests.find(r => r.songId === song.id);
                                        const paymentStatus = getPaymentStatus(song.id);
                                        const matchesSearch = song.title.toLowerCase().includes(searchTerm.toLowerCase());
                                        const matchesStatus = statusFilter === 'all' ||
                                            (statusFilter === 'pending' && paymentStatus === 'pending') ||
                                            (statusFilter === 'paid' && paymentStatus === 'paid');

                                        // Month filter
                                        let matchesMonth = true;
                                        if (selectedDate && request) {
                                            const paymentDate = new Date(request.paidAt || request.requestedAt);
                                            const filterDate = new Date(selectedDate);
                                            if (!isNaN(paymentDate.getTime())) {
                                                matchesMonth = paymentDate.getMonth() === filterDate.getMonth() &&
                                                    paymentDate.getFullYear() === filterDate.getFullYear();
                                            } else {
                                                matchesMonth = false;
                                            }
                                        } else if (selectedDate && !request) {
                                            // If month filter is active but song has no payment request, hide it
                                            matchesMonth = false;
                                        }

                                        return matchesSearch && matchesStatus && matchesMonth;
                                    }).length === 0 ? (
                                        // Check if there are admin payments before showing "no songs" message
                                        paymentRequests.filter(p => {
                                            if (p.songId) return false; // Skip song payments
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
                                        }).length > 0 ? null : (
                                            <tr><td colSpan="5" style={{ textAlign: 'center' }}>
                                                {searchTerm || statusFilter !== 'all' || selectedDate ? 'No Payment found matching filters' : 'No payment requests yet'}
                                            </td></tr>
                                        )
                                    ) : approvedSongs.filter(song => {
                                        const request = paymentRequests.find(r => r.songId === song.id);
                                        const paymentStatus = getPaymentStatus(song.id);
                                        const matchesSearch = song.title.toLowerCase().includes(searchTerm.toLowerCase());
                                        const matchesStatus = statusFilter === 'all' ||
                                            (statusFilter === 'pending' && paymentStatus === 'pending') ||
                                            (statusFilter === 'paid' && paymentStatus === 'paid');

                                        // Month filter
                                        let matchesMonth = true;
                                        if (selectedDate && request) {
                                            const paymentDate = new Date(request.paidAt || request.requestedAt);
                                            const filterDate = new Date(selectedDate);
                                            if (!isNaN(paymentDate.getTime())) {
                                                matchesMonth = paymentDate.getMonth() === filterDate.getMonth() &&
                                                    paymentDate.getFullYear() === filterDate.getFullYear();
                                            } else {
                                                matchesMonth = false;
                                            }
                                        } else if (selectedDate && !request) {
                                            // If month filter is active but song has no payment request, hide it
                                            matchesMonth = false;
                                        }

                                        return matchesSearch && matchesStatus && matchesMonth;
                                    }).map(song => {
                                        return (
                                            <tr key={song.id}>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <Music size={16} />
                                                        {song.title}
                                                    </div>
                                                </td>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                                <td></td>
                                            </tr>
                                        );
                                    })}

                                    {/* Admin Payments */}
                                    {paymentRequests.filter(p => {
                                        if (p.songId) return false; // Skip song payments

                                        // Status filter
                                        const matchesStatus = statusFilter === 'all' ||
                                            (statusFilter === 'pending' && p.status === 'pending') ||
                                            (statusFilter === 'paid' && p.status === 'paid');

                                        // Month filter
                                        let matchesMonth = true;
                                        if (selectedDate) {
                                            // p.month is usually "YYYY-MM"
                                            if (p.month === selectedDate) {
                                                matchesMonth = true;
                                            } else if (p.requestedAt) {
                                                // Fallback to requestedAt if month field missing
                                                const paymentDate = new Date(p.requestedAt);
                                                const [year, month] = selectedDate.split('-');
                                                matchesMonth = paymentDate.getFullYear() === parseInt(year) &&
                                                    paymentDate.getMonth() === parseInt(month) - 1;
                                            } else {
                                                matchesMonth = false;
                                            }
                                        }

                                        return matchesStatus && matchesMonth;
                                    }).map((payment, idx) => (
                                        <tr key={`admin-${idx}`}>
                                            <td>
                                                <Music size={16} style={{ display: 'inline', marginRight: '8px' }} />
                                                {payment.month ? (() => {
                                                    const [year, month] = payment.month.split('-');
                                                    const monthDate = new Date(parseInt(year), parseInt(month) - 1);
                                                    return monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                                                })() : payment.songTitle || 'Payment'}
                                            </td>
                                            <td><span className="earnings-amount">₹{(payment.amount || 0).toLocaleString()}</span></td>
                                            <td>{payment.requestedAt ? new Date(payment.requestedAt).toLocaleDateString() : '—'}</td>
                                            <td>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: '6px',
                                                    background: 'rgba(168, 85, 247, 0.2)',
                                                    color: 'var(--color-primary)',
                                                    fontSize: '0.875rem',
                                                    fontWeight: '500'
                                                }}>
                                                    {payment.paymentMode || 'N/A'}
                                                </span>
                                            </td>

                                            <td>
                                                {/* Direct Invoice & File Display - No Accept Button */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                                    <button className="btn btn-sm btn-info" onClick={() => generateInvoice(payment)}>
                                                        <FileDown size={16} /> Invoice
                                                    </button>
                                                    {payment.csvFileURL && (
                                                        <a
                                                            href={payment.csvFileURL}
                                                            download={payment.csvFile || 'payment_details.csv'}
                                                            className="btn btn-sm btn-secondary"
                                                            title="Download Payment File"
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '6px',
                                                                textDecoration: 'none'
                                                            }}
                                                        >
                                                            <FileDown size={16} /> File
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Payment History */}
                {viewMode === 'history' && (
                    <div className="content-section glass-card-elevated">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                            <h2 className="section-title" style={{ margin: 0 }}>Payment History</h2>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                                {/* Status Filter Buttons */}
                                <button
                                    className={`filter-btn ${historyStatusFilter === 'all' ? 'active' : ''}`}
                                    onClick={() => setHistoryStatusFilter('all')}
                                >
                                    All
                                </button>
                                <button
                                    className={`filter-btn ${historyStatusFilter === 'pending' ? 'active' : ''}`}
                                    onClick={() => setHistoryStatusFilter('pending')}
                                >
                                    Pending
                                </button>
                                <button
                                    className={`filter-btn ${historyStatusFilter === 'paid' ? 'active' : ''}`}
                                    onClick={() => setHistoryStatusFilter('paid')}
                                >
                                    Completed
                                </button>

                                {/* Export Buttons */}
                                <button className="btn-export" onClick={exportPaymentHistory}>
                                    <FileDown size={16} />
                                    Export All
                                </button>
                            </div>
                        </div>

                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Month</th>
                                        <th>Amount</th>
                                        <th>Payment Mode</th>
                                        <th>File</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loadingPayments ? (
                                        [...Array(3)].map((_, idx) => (
                                            <tr key={idx}>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-text"></div></td>
                                                <td><div className="skeleton skeleton-badge"></div></td>
                                                <td><div className="skeleton skeleton-badge"></div></td>
                                                <td><div className="skeleton skeleton-button"></div></td>
                                            </tr>
                                        ))
                                    ) : Object.keys(groupedPayments).filter(monthKey => {
                                        const [year, month] = monthKey.split('-');
                                        const monthDate = new Date(parseInt(year), parseInt(month) - 1);
                                        const monthName = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                                        const matchesSearch = monthName.toLowerCase().includes(searchTerm.toLowerCase());

                                        // Check status filter for empty check
                                        const monthPayments = groupedPayments[monthKey];
                                        const matchesStatus = historyStatusFilter === 'all' ||
                                            monthPayments.some(p => p.status === historyStatusFilter);

                                        return matchesSearch && matchesStatus;
                                    }).length === 0 ? (
                                        <tr><td colSpan="6" style={{ textAlign: 'center' }}>
                                            {searchTerm ? 'No payment history matching search' : 'No payment history'}
                                        </td></tr>
                                    ) : Object.keys(groupedPayments)
                                        .filter(monthKey => {
                                            const [year, month] = monthKey.split('-');
                                            const monthDate = new Date(parseInt(year), parseInt(month) - 1);
                                            const monthName = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
                                            const matchesSearch = monthName.toLowerCase().includes(searchTerm.toLowerCase());

                                            // Check if this month matches the selected month filter
                                            const matchesMonthFilter = selectedMonth === 'all' || monthKey === selectedMonth;

                                            // Check if this month has payments matching the status filter
                                            const monthPayments = groupedPayments[monthKey];
                                            const matchesStatus = historyStatusFilter === 'all' ||
                                                monthPayments.some(p => p.status === historyStatusFilter);

                                            return matchesSearch && matchesMonthFilter && matchesStatus;
                                        })
                                        .sort((a, b) => b.localeCompare(a))
                                        .map(monthKey => {
                                            // Filter payments within this month by status
                                            const allMonthPayments = groupedPayments[monthKey];
                                            const monthPayments = historyStatusFilter === 'all'
                                                ? allMonthPayments
                                                : allMonthPayments.filter(p => p.status === historyStatusFilter);

                                            const latestPayment = monthPayments[0];
                                            const isExpanded = expandedSong === monthKey;
                                            const totalAmount = monthPayments.reduce((sum, p) => sum + p.amount, 0);

                                            const [year, month] = monthKey.split('-');
                                            const monthDate = new Date(parseInt(year), parseInt(month) - 1);
                                            const monthName = monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

                                            return (
                                                <React.Fragment key={monthKey}>
                                                    {/* Main Row - Month with Latest Payment */}
                                                    <tr
                                                        className={`grouped-payment-row ${isExpanded ? 'expanded' : ''}`}
                                                        style={{ cursor: monthPayments.length > 1 ? 'pointer' : 'default' }}
                                                    >
                                                        <td>
                                                            <div>{new Date(latestPayment.paidAt || latestPayment.requestedAt).toLocaleDateString()}</div>
                                                        </td>
                                                        <td onClick={() => monthPayments.length > 1 && setExpandedSong(isExpanded ? null : monthKey)}>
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
                                                            ₹{monthPayments.length > 1 ? totalAmount.toLocaleString() : latestPayment.amount.toLocaleString()}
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
                                                            {latestPayment.csvFileURL ? (
                                                                <a
                                                                    href={latestPayment.csvFileURL}
                                                                    download={latestPayment.csvFile || 'payment_details.csv'}
                                                                    className="btn btn-sm btn-info"
                                                                    title="Download CSV"
                                                                    style={{
                                                                        display: 'inline-flex',
                                                                        alignItems: 'center',
                                                                        gap: '6px',
                                                                        textDecoration: 'none'
                                                                    }}
                                                                >
                                                                    <FileDown size={14} />
                                                                    CSV
                                                                </a>
                                                            ) : (
                                                                <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem' }}>—</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {latestPayment.status === 'paid' && (
                                                                <button
                                                                    className="btn btn-sm btn-secondary"
                                                                    onClick={() => downloadInvoice(latestPayment)}
                                                                    title="Download Invoice"
                                                                >
                                                                    <Download size={16} />
                                                                    Invoice
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>

                                                    {/* Expanded Rows - All Other Payments */}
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
                                                                {payment.csvFileURL ? (
                                                                    <a
                                                                        href={payment.csvFileURL}
                                                                        download={payment.csvFile || 'payment_details.csv'}
                                                                        className="btn btn-sm btn-info"
                                                                        title="Download CSV"
                                                                        style={{
                                                                            display: 'inline-flex',
                                                                            alignItems: 'center',
                                                                            gap: '6px',
                                                                            textDecoration: 'none',
                                                                            fontSize: '0.8rem'
                                                                        }}
                                                                    >
                                                                        <FileDown size={12} />
                                                                        CSV
                                                                    </a>
                                                                ) : (
                                                                    <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.875rem' }}>—</span>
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
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Amount Input Modal */}
                {
                    showModal && (
                        <div className="modal-overlay" onClick={() => setShowModal(false)}>
                            <div className="modal-content glass-card-elevated" onClick={(e) => e.stopPropagation()}>
                                <h3 className="modal-title">Request Payment</h3>
                                <p className="modal-subtitle">Song: {selectedSong?.title}</p>

                                <div className="modal-body">
                                    <label className="input-label">Enter Amount (₹)</label>
                                    <input
                                        type="number"
                                        className="modal-input"
                                        placeholder="Enter payment amount"
                                        value={modalAmount}
                                        onChange={(e) => setModalAmount(e.target.value)}
                                        min="0"
                                        step="100"
                                        autoFocus
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') submitPayment();
                                        }}
                                    />
                                </div>

                                <div className="modal-actions">
                                    <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button className="btn btn-primary" onClick={submitPayment}>
                                        Submit Request
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
            </main >

            <style>{`
                .stats-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: var(--space-lg);
                    margin-bottom: var(--space-2xl);
                }

                .stat-card {
                    padding: var(--space-md);
                    border-radius: var(--radius-xl);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .card-icon {
                    margin-bottom: var(--space-xs);
                }

                .green-icon { color: #4ADE80; }
                .orange-icon { color: #FB923C; }
                .blue-icon { color: #60A5FA; }

                .stat-value {
                    font-size: 2rem;
                    font-weight: 700;
                    color: hsl(280, 85%, 60%);
                    line-height: 1;
                    margin-bottom: var(--space-xs);
                }

                .stat-label {
                    font-size: 0.75rem;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                    color: var(--color-text-secondary);
                    text-transform: uppercase;
                }

                .content-section {
                    padding: var(--space-xl);
                    margin-bottom: var(--space-xl);
                }

                .section-title {
                    font-size: 1.5rem;
                    margin-bottom: var(--space-lg);
                }

                .earnings-amount {
                    font-weight: 700;
                    color: var(--color-success);
                    font-size: 1.125rem;
                }

                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    animation: fadeIn 0.2s;
                }

                .modal-content {
                    width: 90%;
                    max-width: 500px;
                    padding: var(--space-2xl);
                    border-radius: var(--radius-xl);
                    animation: slideUp 0.3s;
                }

                .modal-title {
                    font-size: 1.5rem;
                    margin-bottom: var(--space-xs);
                    color: var(--color-text-primary);
                }

                .modal-subtitle {
                    color: var(--color-text-secondary);
                    margin-bottom: var(--space-xl);
                    font-size: 0.95rem;
                }

                .modal-body {
                    margin-bottom: var(--space-xl);
                }

                .input-label {
                    display: block;
                    margin-bottom: var(--space-sm);
                    color: var(--color-text-primary);
                    font-weight: 500;
                }

                .modal-input {
                    width: 100%;
                    padding: 12px 16px;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    color: white;
                    font-size: 1.1rem;
                    transition: all 0.3s;
                }

                .modal-input:focus {
                    outline: none;
                    border-color: var(--color-primary);
                    background: rgba(255, 255, 255, 0.08);
                }

                .modal-input::placeholder {
                    color: rgba(255, 255, 255, 0.4);
                }

                .modal-actions {
                    display: flex;
                    gap: var(--space-md);
                    justify-content: flex-end;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes slideUp {
                    from {
                        transform: translateY(20px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }

                /* Skeleton Loaders */
                .skeleton {
                    background: linear-gradient(
                        90deg,
                        rgba(255, 255, 255, 0.05) 25%,
                        rgba(255, 255, 255, 0.1) 50%,
                        rgba(255, 255, 255, 0.05) 75%
                    );
                    background-size: 200% 100%;
                    animation: shimmer 1.5s infinite;
                    border-radius: 4px;
                }

                .skeleton-text {
                    height: 16px;
                    width: 80%;
                }

                .skeleton-badge {
                    height: 24px;
                    width: 60px;
                    border-radius: 12px;
                }

                .skeleton-button {
                    height: 32px;
                    width: 90px;
                    border-radius: 6px;
                }

                .skeleton-loader {
                    animation: shimmer 1.5s infinite;
                }

                /* Payment Grouping Styles */
                .grouped-payment-row {
                    background: transparent; /* Remove black background */
                    transition: all 0.3s ease;
                }

                .grouped-payment-row:hover {
                    background: rgba(168, 85, 247, 0.08); /* Light purple hover */
                }

                .grouped-payment-row.expanded {
                    background: rgba(168, 85, 247, 0.12); /* Slightly darker purple when expanded */
                    border-left: 3px solid var(--color-primary);
                }

                .payment-count-badge {
                    background: rgba(168, 85, 247, 0.2);
                    color: var(--color-primary);
                    padding: 0.2rem 0.6rem;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    font-weight: 600;
                }

                .expanded-payment-row {
                    background: rgba(255, 255, 255, 0.01);
                    border-left: 3px solid rgba(168, 85, 247, 0.3);
                }

                .expanded-payment-row:hover {
                    background: rgba(255, 255, 255, 0.03);
                }

                /* Override any dark table row backgrounds */
                .table tbody tr {
                    background: transparent !important;
                }

                .table tbody tr:nth-child(even) {
                    background: rgba(255, 255, 255, 0.02) !important;
                }

                .table tbody tr:hover {
                    background: rgba(168, 85, 247, 0.08) !important;
                }

                /* Ensure month name rows also have no dark background */
                .table tbody tr td:first-child {
                    background: inherit !important;
                }

                /* Remove any dark background from table cells */
                .table td,
                .table th {
                    background: transparent !important;
                }

                /* Override content section dark backgrounds */
                .content-section .table tbody tr {
                    background-color: transparent !important;
                }

                .table-container .table tbody tr {
                    background-color: transparent !important;
                }


                
                .filter-btn {
                    padding: 8px 16px;
                    border-radius: 20px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    background: rgba(255, 255, 255, 0.05);
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 0.875rem;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .filter-btn:hover {
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                }

                .filter-btn.active {
                    background: var(--color-primary);
                    color: white;
                    border-color: var(--color-primary);
                }

                @keyframes shimmer {
                    0% {
                        background-position: -200% 0;
                    }
                    100% {
                        background-position: 200% 0;
                    }
                }

                .month-select {
                    padding: 0.5rem 1rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: var(--radius-md);
                    color: var(--color-text-primary);
                    font-size: 0.95rem;
                    cursor: pointer;
                    transition: all 0.3s;
                    min-width: 200px;
                }

                .month-select:hover {
                    background: rgba(255, 255, 255, 0.08);
                    border-color: var(--color-primary);
                }

                .month-select:focus {
                    outline: none;
                    border-color: var(--color-primary);
                    background: rgba(255, 255, 255, 0.08);
                }

                .month-select option {
                    background: #1a1a2e;
                    color: white;
                    padding: 0.5rem;
                }

                .month-select-calendar {
                    padding: 0.75rem 1.25rem;
                    background: linear-gradient(135deg, rgba(168, 85, 247, 0.08), rgba(168, 85, 247, 0.12));
                    border: 2px solid rgba(168, 85, 247, 0.3);
                    border-radius: var(--radius-lg);
                    color: var(--color-text-primary);
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    min-width: 250px;
                    box-shadow: 0 2px 8px rgba(168, 85, 247, 0.15);
                }

                .month-select-calendar:hover {
                    background: linear-gradient(135deg, rgba(168, 85, 247, 0.15), rgba(168, 85, 247, 0.2));
                    border-color: var(--color-primary);
                    box-shadow: 0 4px 12px rgba(168, 85, 247, 0.25);
                    transform: translateY(-1px);
                }

                .month-select-calendar:focus {
                    outline: none;
                    border-color: var(--color-primary);
                    background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(168, 85, 247, 0.25));
                    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.2);
                }

                .month-select-calendar option {
                    background: #1a1a2e;
                    color: white;
                    padding: 0.75rem;
                    font-weight: 500;
                }

                .btn-export {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.625rem 1.25rem;
                    background: linear-gradient(135deg, var(--color-primary), hsl(280, 85%, 55%));
                    color: white;
                    border: none;
                    border-radius: var(--radius-md);
                    font-weight: 600;
                    font-size: 0.875rem;
                    cursor: pointer;
                    transition: all 0.3s;
                    box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
                }

                .btn-export:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 16px rgba(168, 85, 247, 0.4);
                }

                .btn-export:active {
                    transform: translateY(0);
                }

                .btn-export-small {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.4rem;
                    padding: 0.5rem 1rem;
                    background: rgba(168, 85, 247, 0.15);
                    color: var(--color-primary);
                    border: 1px solid rgba(168, 85, 247, 0.3);
                    border-radius: var(--radius-md);
                    font-weight: 600;
                    font-size: 0.813rem;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .btn-export-small:hover {
                    background: rgba(168, 85, 247, 0.25);
                    border-color: var(--color-primary);
                    transform: translateY(-1px);
                }

                .btn-export-small:active {
                    transform: translateY(0);
                }

                /* Month input styling */
                input[type="month"] {
                    position: relative;
                }

                input[type="month"]::-webkit-datetime-edit-text,
                input[type="month"]::-webkit-datetime-edit-month-field,
                input[type="month"]::-webkit-datetime-edit-day-field,
                input[type="month"]::-webkit-datetime-edit-year-field {
                    color: var(--color-text-primary);
                }

                input[type="month"]::-webkit-calendar-picker-indicator {
                    cursor: pointer;
                    filter: invert(1);
                    opacity: 0.6;
                }

                input[type="month"]::-webkit-calendar-picker-indicator:hover {
                    opacity: 1;
                }

                /* Custom placeholder for month input */
                input[type="month"]:not(:focus):not([value]):before,
                input[type="month"]:not(:focus)[value=""]:before {
                    content: 'Month Year';
                    color: rgba(255, 255, 255, 0.5);
                    font-weight: 600;
                }

                /* Mobile Responsive Styles */
                @media (max-width: 768px) {
                    .dashboard-layout {
                        flex-direction: column;
                    }

                    .dashboard-main {
                        margin-left: 0;
                        padding: var(--space-lg);
                        width: 100%;
                    }

                    .dashboard-header {
                        margin-bottom: var(--space-lg);
                    }

                    .dashboard-header h1 {
                        font-size: 1.5rem;
                    }

                    .stats-grid {
                        grid-template-columns: 1fr;
                        gap: 1rem;
                    }

                    .stat-card {
                        padding: 1rem;
                    }

                    .stat-value {
                        font-size: 1.5rem;
                    }

                    .search-filter-section {
                        padding: 1rem !important;
                        flex-direction: column;
                        align-items: stretch !important;
                    }

                    .search-wrapper {
                        min-width: 100% !important;
                    }

                    .filter-group {
                        flex-wrap: wrap;
                        justify-content: center;
                    }

                    .filter-btn {
                        flex: 1;
                        min-width: calc(50% - 0.375rem);
                    }

                    .content-section {
                        padding: 1rem;
                    }

                    .section-title {
                        font-size: 1.25rem;
                    }

                    .table-container {
                        overflow-x: auto;
                        -webkit-overflow-scrolling: touch;
                        margin: 0 -1rem;
                        padding: 0 1rem;
                    }

                    .table {
                        font-size: 0.875rem;
                        min-width: 600px;
                    }

                    .table th,
                    .table td {
                        padding: 0.75rem 0.5rem;
                        white-space: nowrap;
                    }

                    .table th:first-child,
                    .table td:first-child {
                        position: sticky;
                        left: 0;
                        background: var(--color-bg-secondary);
                        z-index: 1;
                    }

                    .btn-export,
                    .btn-export-small {
                        width: 100%;
                        justify-content: center;
                        margin-top: 0.5rem;
                    }

                    .month-select-calendar {
                        width: 100%;
                        min-width: 100%;
                    }

                    .modal {
                        padding: 1rem;
                    }

                    .modal-content {
                        max-width: 100%;
                        margin: 1rem;
                        padding: 1.5rem;
                    }

                    .back-button {
                        font-size: 0.875rem;
                        padding: 0.5rem 1rem;
                    }
                }

                @media (max-width: 480px) {
                    .dashboard-main {
                        padding: 1rem;
                    }

                    .dashboard-header h1 {
                        font-size: 1.25rem;
                    }

                    .stat-card {
                        padding: 0.875rem;
                    }

                    .stat-value {
                        font-size: 1.25rem;
                    }

                    .stat-label {
                        font-size: 0.75rem;
                    }

                    .filter-btn {
                        font-size: 0.8125rem;
                        padding: 0.625rem 0.75rem;
                    }

                    .table {
                        font-size: 0.8125rem;
                    }

                    .table th,
                    .table td {
                        padding: 0.625rem 0.375rem;
                    }

                    .search-filter-section {
                        padding: 0.875rem !important;
                    }

                    .content-section {
                        padding: 0.875rem;
                    }
                }
            `}</style>
        </div >
    );
};

export default Earnings;
