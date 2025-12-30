// Temporary file - copy this function to Earnings.jsx line 489

const generateInvoice = (payment, user) => {
    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
    <title>Invoice</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; padding: 40px; background: #f5f5f5; }
        .invoice { max-width: 800px; margin: 0 auto; background: white; padding: 40px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
        h1 { font-size: 32px; margin-bottom: 20px; }
        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin: 30px 0; }
        th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f9f9f9; }
        .total { text-align: right; font-size: 18px; font-weight: bold; margin-top: 20px; }
        .buttons { margin-top: 30px; text-align: center; }
        button { padding: 12px 24px; margin: 0 10px; font-size: 16px; cursor: pointer; border: none; border-radius: 4px; background: #4CAF50; color: white; }
        @media print { .buttons { display: none; } }
    </style>
</head>
<body>
    <div class="invoice">
        <h1>INVOICE</h1>
        <div class="header">
            <div><strong>LokSetu Music Platform</strong><br>Music Distribution</div>
            <div><strong>${user?.displayName || user?.email}</strong><br>${user?.email}</div>
        </div>
        <table>
            <tr><th>Date</th><th>Description</th><th>Amount</th></tr>
            <tr>
                <td>${new Date().toLocaleDateString()}</td>
                <td>${payment.songTitle || payment.month}</td>
                <td>₹${(payment.amount || 0).toLocaleString()}</td>
            </tr>
        </table>
        <div class="total">Total: ₹${(payment.amount || 0).toLocaleString()}</div>
        <div class="buttons">
            <button onclick="window.print()">📥 Download PDF</button>
            <button onclick="window.print()">🖨️ Print</button>
        </div>
    </div>
</body>
</html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(invoiceHTML);
        printWindow.document.close();
    }
};
