// Improved CSV Export Function for Earnings.jsx
// Replace exportApprovedSongs function with this:

const exportApprovedSongs = () => {
    console.log('🔄 Exporting payment data...');
    console.log('Total payment requests:', paymentRequests.length);
    console.log('Selected date:', selectedDate);

    // Get data to export (filtered by month if date selected)  
    const dataToExport = selectedDate ? getFilteredPayments() : paymentRequests;

    console.log('Exporting', dataToExport.length, 'records');

    if (dataToExport.length === 0) {
        showToast('⚠️ No payment data available for export', 'error');
        return;
    }

    // CSV Headers
    const headers = ['Song Title', 'Amount (₹)', 'Request Date', 'Payment Date', 'Status'];

    // CSV Rows
    const rows = dataToExport.map(request => {
        const song = approvedSongs.find(s => s.id === request.songId);
        return [
            `"${song?.title || request.songId || 'Unknown Song'}"`,
            request.amount || 0,
            request.requestedAt ? new Date(request.requestedAt).toLocaleDateString('en-IN') : 'N/A',
            request.paidAt ? new Date(request.paidAt).toLocaleDateString('en-IN') : 'Pending',
            (request.status || 'PENDING').toUpperCase()
        ];
    });

    // Generate CSV content
    const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');

    // Generate filename
    const dateLabel = selectedDate ? selectedDate.replace('-', '_') : 'All_Time';
    const filename = `Payment_Report_${dateLabel}.csv`;

    console.log('✅ CSV generated with', rows.length, 'rows');

    // Download CSV
    downloadCSV(csv, filename);
    showToast(`✅ Exported ${rows.length} payment record(s)`, 'success');
};
