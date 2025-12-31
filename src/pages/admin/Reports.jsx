import { useState, useEffect } from 'react';
import { ref as dbRef, get } from 'firebase/database';
import { database } from '../../firebase';
import { FileText, Download, Users, DollarSign, Calendar, Filter } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Sidebar from '../../components/Sidebar';

const Reports = () => {
  const [reportType, setReportType] = useState('artist'); // 'artist' or 'payment'
  const [artistsData, setArtistsData] = useState([]);
  const [paymentsData, setPaymentsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [expandedArtist, setExpandedArtist] = useState(null);

  // Format Aadhar: Show XXXX XXXX 1234
  const formatAadhar = (aadhar) => {
    if (!aadhar) return 'N/A';
    const cleaned = aadhar.replace(/\s/g, '');
    if (cleaned.length === 12) {
      return `XXXX XXXX ${cleaned.slice(-4)}`;
    }
    return aadhar;
  };

  // Format PAN: Show as is (ABCDE1234F)
  const formatPAN = (pan) => {
    if (!pan) return 'N/A';
    return pan.toUpperCase();
  };

  // Format Bank Account: Show XXXXXX1234
  const formatBankAccount = (account) => {
    if (!account) return 'N/A';
    if (account.length > 4) {
      return 'X'.repeat(account.length - 4) + account.slice(-4);
    }
    return account;
  };

  // Fetch Artists Data
  const fetchArtists = async () => {
    setLoading(true);
    try {
      const artistsRef = dbRef(database, 'artist');
      const snapshot = await get(artistsRef);

      if (snapshot.exists()) {
        const data = snapshot.val();
        const artistsList = Object.entries(data).map(([key, value]) => ({
          id: key,
          ...value
        }));

        // Remove duplicates based on email - keep only first occurrence
        const uniqueArtists = [];
        const seenEmails = new Set();

        artistsList.forEach(artist => {
          // Check if profile is complete
          const isProfileComplete = artist.profileCompleted === true ||
            (artist.name && artist.email && artist.phone &&
              artist.pan && artist.aadhar &&
              artist.bankAccount && artist.ifsc && artist.bankName);

          // Only include artists with complete profiles and unique emails
          if (isProfileComplete && artist.email && !seenEmails.has(artist.email.toLowerCase())) {
            seenEmails.add(artist.email.toLowerCase());
            uniqueArtists.push(artist);
          }
        });

        setArtistsData(uniqueArtists);
      }
    } catch (error) {
      console.error('Error fetching artists:', error);
    }
    setLoading(false);
  };

  // Fetch Payments Data
  const fetchPayments = async () => {
    setLoading(true);
    try {
      // First fetch artists to get their names
      const artistsRef = dbRef(database, 'artist');
      const artistsSnapshot = await get(artistsRef);
      const artistNamesMap = {};

      if (artistsSnapshot.exists()) {
        const artistsData = artistsSnapshot.val();
        Object.values(artistsData).forEach(artist => {
          if (artist.email && artist.name) {
            artistNamesMap[artist.email.toLowerCase()] = artist.name;
          }
        });
      }

      const paymentsList = [];

      // 1. Fetch from 'payments' node
      const paymentsRef = dbRef(database, 'payments');
      const paymentsSnapshot = await get(paymentsRef);

      if (paymentsSnapshot.exists()) {
        const data = paymentsSnapshot.val();
        Object.entries(data).forEach(([artistKey, artistPayments]) => {
          Object.entries(artistPayments).forEach(([paymentKey, payment]) => {
            const email = (payment.artistEmail || artistKey.replace(/_/g, '.')).toLowerCase();
            paymentsList.push({
              id: paymentKey,
              artistKey,
              artistEmail: email,
              artistName: payment.artistName || artistNamesMap[email] || 'Unknown',
              ...payment
            });
          });
        });
      }

      // 2. Fetch from 'paymentHistory' node (to get all past records)
      const historyRef = dbRef(database, 'paymentHistory');
      const historySnapshot = await get(historyRef);

      if (historySnapshot.exists()) {
        const data = historySnapshot.val();
        Object.entries(data).forEach(([key, payment]) => {
          const email = (payment.artistEmail || payment.emailKey?.replace(/_/g, '.') || '').toLowerCase();
          // Avoid duplicates if already added from payments node
          const isDuplicate = paymentsList.some(p =>
            p.id === key ||
            (p.requestedAt === payment.requestedAt && p.amount === payment.amount && p.artistEmail === email)
          );

          if (!isDuplicate) {
            paymentsList.push({
              id: key,
              artistEmail: email,
              artistName: payment.artistName || artistNamesMap[email] || 'Unknown',
              ...payment
            });
          }
        });
      }

      setPaymentsData(paymentsList);
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (reportType === 'artist') {
      fetchArtists();
    } else {
      fetchPayments();
    }
  }, [reportType]);

  // Download Artist Report (Single - Professional Form Format)
  const downloadArtistReport = (artist) => {
    const formData = [
      ['LOKSETU MUSIC PLATFORM', ''],
      ['ARTIST PROFILE REPORT', ''],
      ['', ''],
      ['REPORT INFORMATION', ''],
      ['Report ID', `LMP-AR-${Date.now().toString().slice(-6)}`],
      ['Generated Date', new Date().toLocaleDateString('en-GB')],
      ['Generated Time', new Date().toLocaleTimeString()],
      ['', ''],
      ['PERSONAL DETAILS', ''],
      ['Full Name', artist.name || 'N/A'],
      ['Email Address', artist.email || 'N/A'],
      ['Phone Number', artist.phone || 'N/A'],
      ['Date of Birth', artist.dob || 'N/A'],
      ['', ''],
      ['KYC & DOCUMENTATION', ''],
      ['PAN Number', artist.pan || 'N/A'],
      ['Aadhar Number', artist.aadhar || 'N/A'],
      ['GST Number', artist.gst || 'N/A'],
      ['', ''],
      ['BANK ACCOUNT DETAILS', ''],
      ['Account Holder', artist.accountHolderName || 'N/A'],
      ['Bank Name', artist.bankName || 'N/A'],
      ['Account Number', artist.bankAccount || 'N/A'],
      ['IFSC Code', artist.ifsc || 'N/A'],
      ['Branch', artist.branch || 'N/A'],
      ['', ''],
      ['VERIFICATION STATUS', ''],
      ['Aadhar Verified', artist.otpVerified ? 'VERIFIED' : 'NOT VERIFIED'],
      ['Profile Status', artist.profileCompleted ? 'COMPLETED' : 'INCOMPLETE'],
      ['', ''],
      ['------------------------------------------------------------', ''],
      ['Note: This is an official computer-generated document.', ''],
      ['© Loksetu Music Platform', '']
    ];

    const ws = XLSX.utils.aoa_to_sheet(formData);

    // Explicitly set the range to only include 2 columns (A and B)
    // This removes the extra blank columns from the sheet definition
    ws['!ref'] = XLSX.utils.encode_range({
      s: { c: 0, r: 0 },
      e: { c: 1, r: formData.length - 1 }
    });

    // Set column widths for better readability
    ws['!cols'] = [
      { wch: 30 }, // Label column
      { wch: 50 }  // Value column
    ];

    // Merge headers for a cleaner look
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }, // Company Name
      { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } }  // Report Title
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Artist Profile');

    // Use a clean filename
    const fileName = `LMP_Profile_${(artist.name || 'Artist').replace(/\s+/g, '_')}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // Download All Artists Report
  const downloadAllArtistsReport = () => {
    const data = artistsData.map(artist => ({
      'Name': artist.name || '',
      'Email': artist.email || '',
      'Phone': artist.phone || '',
      'DOB': artist.dob || '',
      'PAN': artist.pan || '',
      'Aadhar': artist.aadhar || '',
      'GST': artist.gst || '',
      'Bank Account': artist.bankAccount || '',
      'IFSC': artist.ifsc || '',
      'Bank Name': artist.bankName || '',
      'Account Holder': artist.accountHolderName || '',
      'Branch': artist.branch || '',
      'Verified': artist.otpVerified ? 'Yes' : 'No',
      'Profile Completed': artist.profileCompleted ? 'Yes' : 'No'
    }));

    const ws = XLSX.utils.json_to_sheet(data);

    // Set column widths
    ws['!cols'] = [
      { wch: 25 }, { wch: 30 }, { wch: 15 }, { wch: 12 }, { wch: 15 },
      { wch: 20 }, { wch: 15 }, { wch: 20 }, { wch: 15 }, { wch: 20 },
      { wch: 25 }, { wch: 20 }, { wch: 10 }, { wch: 15 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'All Artists');
    XLSX.writeFile(wb, `All_Artists_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Group payments by month
  const getPaymentsByMonth = () => {
    const grouped = {};

    paymentsData.forEach(payment => {
      const date = new Date(payment.requestedAt || payment.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthName = date.toLocaleString('default', { month: 'long', year: 'numeric' });

      if (!grouped[monthKey]) {
        grouped[monthKey] = {
          monthName,
          payments: [],
          total: 0
        };
      }

      grouped[monthKey].payments.push(payment);
      grouped[monthKey].total += parseFloat(payment.amount || 0);
    });

    return Object.entries(grouped).sort((a, b) => b[0].localeCompare(a[0]));
  };

  // Download Payment Report
  const downloadPaymentReport = (monthKey = null) => {
    let data = [];

    if (monthKey) {
      const monthData = getPaymentsByMonth().find(([key]) => key === monthKey);
      if (monthData) {
        data = monthData[1].payments.map(payment => ({
          'Artist Name': payment.artistName,
          'Artist Email': payment.artistEmail,
          'Amount': payment.amount,
          'Status': payment.status,
          'Requested At': new Date(payment.requestedAt).toLocaleString(),
          'Paid At': payment.paidAt ? new Date(payment.paidAt).toLocaleString() : 'Pending',
          'Payment Mode': payment.paymentMode || 'N/A'
        }));
      }
    } else {
      data = paymentsData.map(payment => ({
        'Artist Name': payment.artistName,
        'Artist Email': payment.artistEmail,
        'Amount': payment.amount,
        'Status': payment.status,
        'Month': new Date(payment.requestedAt).toLocaleString('default', { month: 'long', year: 'numeric' }),
        'Requested At': new Date(payment.requestedAt).toLocaleString(),
        'Paid At': payment.paidAt ? new Date(payment.paidAt).toLocaleString() : 'Pending',
        'Payment Mode': payment.paymentMode || 'N/A'
      }));
    }

    const ws = XLSX.utils.json_to_sheet(data);

    // Set column widths
    if (monthKey) {
      ws['!cols'] = [
        { wch: 25 }, { wch: 30 }, { wch: 12 }, { wch: 12 }, { wch: 20 }, { wch: 20 }, { wch: 20 }
      ];
    } else {
      ws['!cols'] = [
        { wch: 25 }, { wch: 30 }, { wch: 12 }, { wch: 12 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }
      ];
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Payment Report');
    const fileName = monthKey
      ? `Payment_Report_${monthKey}.xlsx`
      : `All_Payments_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  // Download Artist Specific Payment Report as PDF
  const downloadArtistPaymentReport = (group) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header with gradient background
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, pageWidth, 45, 'F');

    // Platform name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('LOKSETU MUSIC PLATFORM', pageWidth / 2, 15, { align: 'center' });

    // Report title
    doc.setFontSize(16);
    doc.text('Artist Payment Report', pageWidth / 2, 25, { align: 'center' });

    // Artist name
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Artist: ${group.name}`, pageWidth / 2, 35, { align: 'center' });

    // Reset text color
    doc.setTextColor(0, 0, 0);

    // Report details
    doc.setFontSize(10);
    doc.text(`Email: ${group.email}`, 14, 55);
    doc.text(`Total Payments: ${group.payments.length}`, 14, 61);
    doc.text(`Total Amount: Rs ${group.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 14, 67);
    doc.text(`Report Generated: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString()}`, 14, 73);

    // Prepare table data
    const tableData = group.payments.map(payment => [
      `Rs ${parseFloat(payment.amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      payment.status,
      new Date(payment.requestedAt).toLocaleDateString('en-GB'),
      payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('en-GB') : 'Pending',
      payment.paymentMode || 'N/A'
    ]);

    // Create table
    autoTable(doc, {
      startY: 82,
      head: [['Amount', 'Status', 'Requested', 'Paid At', 'Payment Mode']],
      body: tableData,
      headStyles: { fillColor: [102, 126, 234], fontSize: 10, fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 3 },
      theme: 'striped',
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 30 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 },
        4: { cellWidth: 35 }
      }
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('© Loksetu Music Platform', pageWidth / 2, finalY, { align: 'center' });

    // Save with timestamp
    const timestamp = Date.now();
    const monthLabel = selectedMonth === 'all' ? 'All_Months' : selectedMonth;
    doc.save(`Payment_Report_${group.name.replace(/\s+/g, '_')}_${monthLabel}_${timestamp}.pdf`);
  };

  // ============= PDF DOWNLOAD FUNCTIONS =============

  // Download Artist Report as PDF (Single Artist)
  const downloadArtistReportPDF = (artist) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(102, 126, 234); // Purple gradient color
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('LOKSETU MUSIC PLATFORM', pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(16);
    doc.text('Artist Profile Report', pageWidth / 2, 28, { align: 'center' });

    // Reset text color
    doc.setTextColor(0, 0, 0);

    // Report Info
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report ID: LMP-AR-${Date.now().toString().slice(-6)}`, 14, 50);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString()}`, 14, 56);

    // Personal Details Table
    autoTable(doc, {
      startY: 65,
      head: [['PERSONAL DETAILS', '']],
      body: [
        ['Full Name', artist.name || 'N/A'],
        ['Email Address', artist.email || 'N/A'],
        ['Phone Number', artist.phone || 'N/A'],
        ['Date of Birth', artist.dob || 'N/A']
      ],
      headStyles: { fillColor: [102, 126, 234], fontSize: 11, fontStyle: 'bold' },
      styles: { fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
      theme: 'striped'
    });

    // KYC Details Table
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [['KYC & DOCUMENTATION', '']],
      body: [
        ['PAN Number', artist.pan || 'N/A'],
        ['Aadhar Number', artist.aadhar || 'N/A'],
        ['GST Number', artist.gst || 'N/A']
      ],
      headStyles: { fillColor: [102, 126, 234], fontSize: 11, fontStyle: 'bold' },
      styles: { fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
      theme: 'striped'
    });

    // Bank Details Table
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [['BANK ACCOUNT DETAILS', '']],
      body: [
        ['Account Holder', artist.accountHolderName || 'N/A'],
        ['Bank Name', artist.bankName || 'N/A'],
        ['Account Number', artist.bankAccount || 'N/A'],
        ['IFSC Code', artist.ifsc || 'N/A'],
        ['Branch', artist.branch || 'N/A']
      ],
      headStyles: { fillColor: [102, 126, 234], fontSize: 11, fontStyle: 'bold' },
      styles: { fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
      theme: 'striped'
    });

    // Verification Status Table
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 10,
      head: [['VERIFICATION STATUS', '']],
      body: [
        ['Aadhar Verified', artist.otpVerified ? 'VERIFIED ✓' : 'NOT VERIFIED ✗'],
        ['Profile Status', artist.profileCompleted ? 'COMPLETED ✓' : 'INCOMPLETE ✗']
      ],
      headStyles: { fillColor: [102, 126, 234], fontSize: 11, fontStyle: 'bold' },
      styles: { fontSize: 10 },
      columnStyles: { 0: { fontStyle: 'bold', cellWidth: 60 } },
      theme: 'striped'
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('This is an official computer-generated document.', pageWidth / 2, finalY, { align: 'center' });
    doc.text('© Loksetu Music Platform', pageWidth / 2, finalY + 5, { align: 'center' });

    // Save PDF
    const timestamp = Date.now();
    doc.save(`LMP_Artist_${(artist.name || 'Artist').replace(/\s+/g, '_')}_${timestamp}.pdf`);
  };

  // Download All Artists Report as PDF
  const downloadAllArtistsReportPDF = () => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();

    // Header
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, pageWidth, 40, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('LOKSETU MUSIC PLATFORM', pageWidth / 2, 15, { align: 'center' });

    doc.setFontSize(16);
    doc.text('All Artists Report', pageWidth / 2, 28, { align: 'center' });

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString()}`, 14, 50);
    doc.text(`Total Artists: ${artistsData.length}`, 14, 56);

    // Table data
    const tableData = artistsData.map(artist => [
      artist.name || 'N/A',
      artist.email || 'N/A',
      artist.phone || 'N/A',
      artist.pan || 'N/A',
      formatAadhar(artist.aadhar),
      formatBankAccount(artist.bankAccount),
      artist.ifsc || 'N/A',
      artist.otpVerified ? 'Yes' : 'No',
      artist.profileCompleted ? 'Yes' : 'No'
    ]);

    autoTable(doc, {
      startY: 65,
      head: [['Name', 'Email', 'Phone', 'PAN', 'Aadhar', 'Account', 'IFSC', 'Verified', 'Complete']],
      body: tableData,
      headStyles: { fillColor: [102, 126, 234], fontSize: 9, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2 },
      theme: 'striped',
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 40 },
        2: { cellWidth: 25 },
        3: { cellWidth: 25 },
        4: { cellWidth: 30 },
        5: { cellWidth: 30 },
        6: { cellWidth: 25 },
        7: { cellWidth: 15 },
        8: { cellWidth: 15 }
      }
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('© Loksetu Music Platform', pageWidth / 2, finalY, { align: 'center' });

    doc.save(`All_Artists_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // Download Payment Report as PDF
  const downloadPaymentReportPDF = (monthKey = null) => {
    console.log('🎯 PDF Function Called! monthKey:', monthKey);
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();

    // Filter data first to get month name
    let filteredData = [];
    let totalAmount = 0;
    let monthName = '';

    if (monthKey) {
      const monthData = getPaymentsByMonth().find(([key]) => key === monthKey);
      if (monthData) {
        filteredData = monthData[1].payments;
        totalAmount = monthData[1].total;
        monthName = monthData[1].monthName;
      }
    } else {
      filteredData = paymentsData;
      totalAmount = paymentsData.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
      monthName = 'All Months';
    }

    // Header with gradient background
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, pageWidth, 45, 'F');

    // Platform name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('LOKSETU MUSIC PLATFORM', pageWidth / 2, 15, { align: 'center' });

    // Report title
    doc.setFontSize(18);
    doc.text('Payment Report', pageWidth / 2, 25, { align: 'center' });

    // Month name - prominent display
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text(`Month: ${monthName}`, pageWidth / 2, 35, { align: 'center' });

    // Reset text color
    doc.setTextColor(0, 0, 0);

    // Report details
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Report Generated: ${new Date().toLocaleDateString('en-GB')} at ${new Date().toLocaleTimeString()}`, 14, 55);
    doc.text(`Total Payments: ${filteredData.length}`, 14, 61);
    doc.text(`Total Amount: ₹${totalAmount.toFixed(2)}`, 14, 67);

    // Table data
    const tableData = filteredData.map(payment => [
      payment.artistName,
      payment.artistEmail,
      `₹${payment.amount}`,
      payment.status,
      monthKey ? '' : new Date(payment.requestedAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      new Date(payment.requestedAt).toLocaleDateString('en-GB'),
      payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('en-GB') : 'Pending',
      payment.paymentMode || 'N/A'
    ].filter((_, index) => monthKey ? index !== 4 : true)); // Remove month column if specific month

    const headers = monthKey
      ? ['Artist', 'Email', 'Amount', 'Status', 'Requested', 'Paid', 'Mode']
      : ['Artist', 'Email', 'Amount', 'Status', 'Month', 'Requested', 'Paid', 'Mode'];

    autoTable(doc, {
      startY: 77,
      head: [headers],
      body: tableData,
      headStyles: { fillColor: [102, 126, 234], fontSize: 9, fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 2 },
      theme: 'striped',
      columnStyles: monthKey ? {
        0: { cellWidth: 40 },
        1: { cellWidth: 50 },
        2: { cellWidth: 25 },
        3: { cellWidth: 25 },
        4: { cellWidth: 30 },
        5: { cellWidth: 30 },
        6: { cellWidth: 25 }
      } : {
        0: { cellWidth: 35 },
        1: { cellWidth: 45 },
        2: { cellWidth: 22 },
        3: { cellWidth: 22 },
        4: { cellWidth: 25 },
        5: { cellWidth: 28 },
        6: { cellWidth: 28 },
        7: { cellWidth: 22 }
      }
    });

    // Footer
    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('© Loksetu Music Platform', pageWidth / 2, finalY, { align: 'center' });

    const timestamp = Date.now();
    const fileName = monthKey
      ? `Payment_Report_${monthKey}_${timestamp}.pdf`
      : `All_Payments_Report_${new Date().toISOString().split('T')[0]}_${timestamp}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="admin" />
      <main className="dashboard-main">
        <div className="reports-container">
          <div className="reports-header">
            <div className="header-content">
              <FileText size={32} />
              <div>
                <h1>Reports</h1>
                <p>Generate and download reports</p>
              </div>
            </div>
          </div>

          {/* Report Type Selector */}
          <div className="report-selector">
            <label>
              <Filter size={20} />
              Select Report Type
            </label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
              <option value="artist">Artist Report</option>
              <option value="payment">Payment Report</option>
            </select>
          </div>

          {loading && (
            <div className="loading-state">Loading data...</div>
          )}

          {/* Artist Report */}
          {reportType === 'artist' && !loading && (
            <div className="report-content">
              <div className="report-actions">
                <h2><Users size={24} /> Artist Report</h2>
              </div>

              <div className="artists-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>PAN</th>
                      <th>Aadhar</th>
                      <th>Bank Account</th>
                      <th>IFSC</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {artistsData.map((artist) => (
                      <tr key={artist.id}>
                        <td>{artist.name || 'N/A'}</td>
                        <td>{artist.email || 'N/A'}</td>
                        <td>{artist.phone || 'N/A'}</td>
                        <td>{formatPAN(artist.pan)}</td>
                        <td>{formatAadhar(artist.aadhar)}</td>
                        <td>{formatBankAccount(artist.bankAccount)}</td>
                        <td>{artist.ifsc || 'N/A'}</td>
                        <td>
                          <button
                            onClick={() => downloadArtistReportPDF(artist)}
                            className="download-btn"
                            title="Download as PDF"
                          >
                            <Download size={16} />
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Payment Report */}
          {reportType === 'payment' && !loading && (
            <div className="report-content">
              <div className="report-actions">
                <h2><DollarSign size={24} /> Payment Report</h2>
                <div className="filter-group">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="month-filter-select"
                  >
                    <option value="all">All Months</option>
                    {getPaymentsByMonth().map(([monthKey, monthData]) => (
                      <option key={monthKey} value={monthKey}>{monthData.monthName}</option>
                    ))}
                  </select>
                  <button onClick={() => downloadPaymentReportPDF(selectedMonth === 'all' ? null : selectedMonth)} className="download-all-btn" title="Download as PDF">
                    <Download size={18} />
                    Download Report (PDF)
                  </button>
                </div>
              </div>

              <div className="payment-artists-list">
                {(() => {
                  const filteredPayments = selectedMonth === 'all'
                    ? paymentsData
                    : paymentsData.filter(p => {
                      const date = new Date(p.requestedAt || p.createdAt);
                      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}` === selectedMonth;
                    });

                  // Group by Artist
                  const artistGroups = {};
                  filteredPayments.forEach(p => {
                    if (!artistGroups[p.artistEmail]) {
                      artistGroups[p.artistEmail] = {
                        name: p.artistName,
                        email: p.artistEmail,
                        payments: [],
                        total: 0
                      };
                    }
                    artistGroups[p.artistEmail].payments.push(p);
                    artistGroups[p.artistEmail].total += parseFloat(p.amount || 0);
                  });

                  return Object.values(artistGroups).map((group) => (
                    <div key={group.email} className="artist-payment-card">
                      <div
                        className="artist-payment-header"
                        onClick={() => setExpandedArtist(expandedArtist === group.email ? null : group.email)}
                      >
                        <div className="artist-info">
                          <Users size={20} />
                          <div>
                            <h3>{group.name}</h3>
                            <p>{group.email}</p>
                          </div>
                        </div>
                        <div className="payment-summary">
                          <span className="payment-count">{group.payments.length} Payments</span>
                          <span className="payment-total">₹{group.total.toFixed(2)}</span>
                          <button
                            className="download-btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadArtistPaymentReport(group);
                            }}
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>

                      {expandedArtist === group.email && (
                        <div className="artist-payments-detail">
                          <table>
                            <thead>
                              <tr>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Requested</th>
                                <th>Paid At</th>
                                <th>Payment</th>
                              </tr>
                            </thead>
                            <tbody>
                              {group.payments.map((payment) => (
                                <tr key={payment.id}>
                                  <td>₹{payment.amount}</td>
                                  <td>
                                    <span className={`status-badge ${payment.status}`}>
                                      {payment.status}
                                    </span>
                                  </td>
                                  <td>{new Date(payment.requestedAt).toLocaleDateString('en-GB')}</td>
                                  <td>
                                    {payment.paidAt
                                      ? new Date(payment.paidAt).toLocaleDateString('en-GB')
                                      : 'Pending'}
                                  </td>
                                  <td>{payment.paymentMode || 'N/A'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}

          <style jsx>{`
        .reports-container {
          padding: 0;
          color: white;
        }

        .reports-header {
          margin-bottom: 2rem;
        }

        .header-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .header-content h1 {
          margin: 0;
          font-size: 2rem;
        }

        .header-content p {
          margin: 0;
          color: rgba(255, 255, 255, 0.7);
        }

        .report-selector {
          background: rgba(255, 255, 255, 0.05);
          padding: 1.5rem;
          border-radius: 12px;
          margin-bottom: 2rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .report-selector label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
        }

        .report-selector select {
          padding: 0.75rem 1rem;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.1);
          color: white;
          font-size: 1rem;
          cursor: pointer;
        }

        .loading-state {
          text-align: center;
          padding: 3rem;
          font-size: 1.2rem;
          color: rgba(255, 255, 255, 0.7);
        }

        .report-content {
          background: rgba(255, 255, 255, 0.05);
          padding: 2rem;
          border-radius: 12px;
        }

        .report-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .report-actions h2 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0;
        }

        .download-all-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: transform 0.2s;
        }

        .download-all-btn:hover {
          transform: translateY(-2px);
        }

        .artists-table, .payments-table {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
        }

        thead {
          background: rgba(255, 255, 255, 0.1);
        }

        th {
          padding: 1rem;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid rgba(255, 255, 255, 0.2);
        }

        td {
          padding: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        tbody tr:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .status-badge.verified {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-badge.not-verified {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .status-badge.completed {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
        }

        .status-badge.pending {
          background: rgba(251, 191, 36, 0.2);
          color: #fbbf24;
        }

        .download-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(59, 130, 246, 0.3);
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.875rem;
        }

        .download-btn:hover {
          background: rgba(59, 130, 246, 0.5);
        }

        .month-section {
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .month-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid rgba(255, 255, 255, 0.1);
        }

        .month-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .month-info h3 {
          margin: 0;
          font-size: 1.25rem;
        }

        .payment-count {
          background: rgba(255, 255, 255, 0.1);
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.875rem;
        }

        .month-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .month-total {
          font-size: 1.25rem;
          font-weight: 600;
          color: #10b981;
        }

        .filter-group {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .month-filter-select {
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: white;
          cursor: pointer;
        }

        .artist-payment-card {
          background: rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          margin-bottom: 1rem;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .artist-payment-header {
          padding: 1.25rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          cursor: pointer;
          transition: background 0.2s;
        }

        .artist-payment-header:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .artist-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .artist-info h3 {
          margin: 0;
          font-size: 1.1rem;
        }

        .artist-info p {
          margin: 0;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.6);
        }

        .payment-summary {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .payment-total {
          font-weight: 700;
          color: #10b981;
          font-size: 1.1rem;
        }

        .artist-payments-detail {
          padding: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          background: rgba(0, 0, 0, 0.3);
        }

        .artist-payments-detail table {
          width: 100%;
          border-collapse: collapse;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .artist-payments-detail th {
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.9);
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.75rem;
          letter-spacing: 0.05em;
          padding: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .artist-payments-detail td {
          padding: 1rem;
          font-size: 0.9rem;
          border: 1px solid rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.8);
        }

        .artist-payments-detail tr:hover {
          background: rgba(255, 255, 255, 0.03);
        }

        .download-btn-sm {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 0.5rem;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }

        .download-btn-sm:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: scale(1.05);
        }

        /* Mobile Responsive Styles */
        @media (max-width: 768px) {
          .reports-container {
            padding: 1rem;
          }

          .report-selector {
            flex-direction: column;
            align-items: flex-start;
          }

          .report-selector select {
            width: 100%;
          }

          .report-actions {
            flex-direction: column;
            gap: 1rem;
            align-items: flex-start;
          }

          .download-all-btn {
            width: 100%;
            justify-content: center;
          }

          .artist-payment-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }

          .payment-summary {
            width: 100%;
            justify-content: space-between;
            gap: 1rem;
          }

          .artist-payments-detail {
            padding: 0.75rem;
            overflow-x: auto;
          }

          .artist-payments-detail table {
            min-width: 600px; /* Ensure table doesn't squash on mobile */
          }

          .artists-table {
            overflow-x: auto;
          }

          .artists-table table {
            min-width: 800px;
          }

          .filter-group {
            flex-direction: column;
            width: 100%;
            gap: 0.5rem;
          }

          .month-filter-select {
            width: 100%;
          }
        }
      `}</style>
        </div>
      </main>
    </div>
  );
};

export default Reports;
