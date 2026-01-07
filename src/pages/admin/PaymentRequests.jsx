import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../../components/Sidebar';
import { ToastContainer, useToast } from '../../components/Toast';
import { DollarSign, Check, X, Clock, User, Music, ChevronDown, ChevronUp, Search, Eye, FileDown, Trash2 } from 'lucide-react';
import { database, storage } from '../../firebase';
import { ref, get, update, set, push, onValue, remove } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';

const PaymentRequests = () => {
    const { toasts, showToast, removeToast } = useToast();
    const [requests, setRequests] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [activeCard, setActiveCard] = useState('paid'); // Track which card is expanded - defaults to 'paid'

    // New payment functionality state
    const [approvedSongs, setApprovedSongs] = useState([]);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedSong, setSelectedSong] = useState(null);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paymentNote, setPaymentNote] = useState('');
    const [paymentMode, setPaymentMode] = useState('Bank Transfer');
    const [paymentHistory, setPaymentHistory] = useState([]);

    // Payment grouping state
    const [groupedPaymentHistory, setGroupedPaymentHistory] = useState({});
    const [expandedEmail, setExpandedEmail] = useState(null);

    // Search state
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedMonth, setSelectedMonth] = useState('');

    // Payment details modal state
    const [showPaymentDetailsModal, setShowPaymentDetailsModal] = useState(false);
    const [selectedPaymentDetails, setSelectedPaymentDetails] = useState(null);

    // Artist payments modal state
    const [showArtistPaymentsModal, setShowArtistPaymentsModal] = useState(false);
    const [selectedArtistPayments, setSelectedArtistPayments] = useState(null);
    const [returnToArtistModal, setReturnToArtistModal] = useState(false);

    // Artist Payment Form State
    const [artistsList, setArtistsList] = useState([]);
    const [selectedArtist, setSelectedArtist] = useState('');
    const [paymentMonth, setPaymentMonth] = useState('');
    const [bulkPaymentAmount, setBulkPaymentAmount] = useState('');
    const [bulkPaymentMode, setBulkPaymentMode] = useState('Bank Transfer');
    const [bulkPaymentNote, setBulkPaymentNote] = useState('');
    const [csvFile, setCsvFile] = useState(null);
    const csvFileInputRef = useRef(null); // Ref to reset file input



    const filterByMonth = (list, dateKey) => {
        if (!selectedMonth) return list;
        return list.filter(item => item[dateKey] && item[dateKey].startsWith(selectedMonth));
    };

    const currentRequests = filterByMonth(requests, 'requestedAt');
    const pendingRequests = currentRequests.filter(r => r.status === 'pending');
    const paidRequests = currentRequests.filter(r => r.status === 'paid');

    const filteredPaymentHistory = filterByMonth(paymentHistory, 'paidAt');

    const filteredGroupedHistory = (() => {
        if (!selectedMonth) return groupedPaymentHistory;
        const newGrouped = {};
        Object.keys(groupedPaymentHistory).forEach(email => {
            const filtered = groupedPaymentHistory[email].filter(p => p.paidAt && p.paidAt.startsWith(selectedMonth));
            if (filtered.length > 0) newGrouped[email] = filtered;
        });
        return newGrouped;
    })();

    useEffect(() => {
        const paymentsRef = ref(database, 'paymentRequests');
        const unsubscribe = onValue(paymentsRef, async (snapshot) => {
            const allRequests = [];

            // Fetch from paymentRequests (artist requested payments)
            if (snapshot.exists()) {
                snapshot.forEach(artistChild => {
                    const artistEmailKey = artistChild.key;
                    artistChild.forEach(songChild => {
                        const request = {
                            id: `${artistEmailKey}/${songChild.key}`,
                            emailKey: artistEmailKey,
                            songKey: songChild.key,
                            source: 'paymentRequests', // Track source
                            ...songChild.val()
                        };
                        allRequests.push(request);
                    });
                });
            }

            // Also fetch from payments (admin-initiated payments to artists)
            try {
                const paymentsDBRef = ref(database, 'payments');
                const paymentsSnapshot = await get(paymentsDBRef);

                if (paymentsSnapshot.exists()) {
                    paymentsSnapshot.forEach(artistChild => {
                        const artistEmailKey = artistChild.key;
                        artistChild.forEach(paymentChild => {
                            const payment = paymentChild.val();
                            // Only include admin-initiated payments
                            if (payment.initiatedBy === 'Admin') {
                                allRequests.push({
                                    id: `${artistEmailKey}/${paymentChild.key}`,
                                    emailKey: artistEmailKey,
                                    songKey: paymentChild.key,
                                    source: 'payments', // Track source
                                    ...payment
                                });
                            }
                        });
                    });
                }
            } catch (error) {
                console.error('Error fetching admin payments:', error);
            }

            // Sort by date (newest first)
            allRequests.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));
            setRequests(allRequests);
            setLoading(false);
        });

        // Fetch other data
        fetchApprovedSongs();
        fetchPaymentHistory();
        fetchArtists();

        return () => unsubscribe();
    }, []);

    const fetchApprovedSongs = async () => {
        try {
            const songsRef = ref(database, 'songs');
            const songsSnapshot = await get(songsRef);

            if (songsSnapshot.exists()) {
                const allSongs = [];
                songsSnapshot.forEach(child => {
                    const song = { id: child.key, ...child.val() };
                    if (song.status === 'approved') {
                        allSongs.push(song);
                    }
                });
                setApprovedSongs(allSongs);
            }
        } catch (error) {
            console.error('Error fetching approved songs:', error);
        }
    };

    const fetchPaymentHistory = async () => {
        try {
            console.log('🔍 Fetching payment history...');
            const paymentsRef = ref(database, 'paymentHistory');
            const paymentsSnapshot = await get(paymentsRef);

            console.log('📊 Payment snapshot exists:', paymentsSnapshot.exists());

            if (paymentsSnapshot.exists()) {
                const allPayments = [];
                paymentsSnapshot.forEach(child => {
                    allPayments.push({ id: child.key, ...child.val() });
                });
                console.log('💰 Total payments found:', allPayments.length);
                console.log('📋 Payment data:', allPayments);

                allPayments.sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
                setPaymentHistory(allPayments);

                // Group payments by artist email
                const grouped = {};
                allPayments.forEach(payment => {
                    const emailKey = payment.emailKey || payment.artistEmail || 'Unknown';
                    if (!grouped[emailKey]) {
                        grouped[emailKey] = [];
                    }
                    grouped[emailKey].push(payment);
                });

                // Sort each artist's payments by date (newest first)
                Object.keys(grouped).forEach(emailKey => {
                    grouped[emailKey].sort((a, b) =>
                        new Date(b.paidAt) - new Date(a.paidAt)
                    );
                });

                console.log('👥 Grouped payments:', grouped);
                console.log('📊 Number of artists:', Object.keys(grouped).length);
                setGroupedPaymentHistory(grouped);
            } else {
                console.log('⚠️ No payment history found in database');
                setPaymentHistory([]);
                setGroupedPaymentHistory({});
            }
        } catch (error) {
            console.error('❌ Error fetching payment history:', error);
        }
    };

    const fetchArtists = async () => {
        try {
            console.log('Fetching artists from Firebase...');
            const artistsRef = ref(database, 'artist');
            const snapshot = await get(artistsRef);
            console.log('Artist snapshot exists:', snapshot.exists());
            if (snapshot.exists()) {
                const artists = [];
                snapshot.forEach(child => {
                    const artistData = child.val();
                    const key = child.key;

                    // Check if key is email (contains @ after replacing _)
                    const isEmailKey = key.replace(/_/g, '.').includes('@');

                    let email = '';
                    let name = '';

                    if (isEmailKey) {
                        // Key is email - handle both formats: _at_ and _
                        email = key.replace(/_at_/g, '@').replace(/_/g, '.');
                        name = artistData.name || artistData.displayName || email.split('@')[0];
                    } else {
                        // Key is UID, get email from data
                        email = artistData.email || artistData.artistEmail || 'Unknown';
                        name = artistData.name || artistData.displayName || (email !== 'Unknown' ? email.split('@')[0] : 'Unknown Artist');
                    }

                    // Debug log for Tushar
                    if (name.includes('Tushar') || email.includes('tushar')) {
                        console.log('Tushar Debug:', { name, email, profileCompleted: artistData.profileCompleted, key });
                    }

                    // Only add artists with completed profiles
                    if (email && email !== 'Unknown' && artistData.profileCompleted === true) {
                        artists.push({ email, name, key });
                    }
                });

                // Sort artists to prioritize email-based keys (more reliable names)
                // Email-based keys come first, then UID-based
                artists.sort((a, b) => {
                    const aIsEmail = a.email === a.key?.replace(/_at_/g, '@').replace(/_/g, '.');
                    const bIsEmail = b.email === b.key?.replace(/_at_/g, '@').replace(/_/g, '.');
                    if (aIsEmail && !bIsEmail) return -1;
                    if (!aIsEmail && bIsEmail) return 1;
                    return 0;
                });

                // Remove duplicates based on email
                const uniqueArtists = [];
                const seenEmails = new Set();

                artists.forEach(artist => {
                    const emailLower = artist.email.toLowerCase();
                    // Only check email uniqueness (allow same names with different emails)
                    if (!seenEmails.has(emailLower)) {
                        seenEmails.add(emailLower);
                        uniqueArtists.push(artist);
                    }
                });

                uniqueArtists.sort((a, b) => a.name.localeCompare(b.name));

                console.log('Total artists found:', uniqueArtists.length, uniqueArtists);
                setArtistsList(uniqueArtists);
            } else {
                console.warn('No artists found in Firebase artist node');
            }
        } catch (error) {
            console.error('Error fetching artists:', error);
        }
    };

    const handleArtistPaymentSubmit = async (e) => {
        e.preventDefault();

        if (!selectedArtist || !paymentMonth || !bulkPaymentAmount) {
            showToast('Please fill all required fields', 'error');
            return;
        }

        try {
            console.log('💳 Starting payment submission...');
            const emailKey = selectedArtist.replace(/\./g, '_');
            const paymentKey = `${Date.now()}`;

            // Find artist name from the artistsList
            const selectedArtistData = artistsList.find(a => a.email === selectedArtist);
            const artistName = selectedArtistData ? selectedArtistData.name : selectedArtist.split('@')[0];

            console.log('👤 Artist:', artistName, '| Email:', selectedArtist);
            console.log('💰 Amount:', bulkPaymentAmount, '| Month:', paymentMonth);

            // Upload CSV file to Firebase Storage if provided
            let csvFileURL = null;
            let csvFileName = null;

            if (csvFile) {
                try {
                    console.log('📤 Uploading CSV file to Firebase Storage...');
                    const fileRef = storageRef(storage, `payment_csvs/${emailKey}/${paymentKey}_${csvFile.name}`);
                    await uploadBytes(fileRef, csvFile);
                    csvFileURL = await getDownloadURL(fileRef);
                    csvFileName = csvFile.name;
                    console.log('✅ CSV uploaded successfully:', csvFileName);
                } catch (error) {
                    console.error('❌ Error uploading CSV:', error);
                    showToast('Payment saved but CSV upload failed', 'warning');
                }
            }

            const paymentData = {
                amount: parseFloat(bulkPaymentAmount),
                month: paymentMonth,
                songTitle: `Payment - ${paymentMonth}`, // Display in earnings table
                requestedAt: new Date().toISOString(),
                paidAt: new Date().toISOString(),
                status: 'paid', // Directly paid
                paymentMode: bulkPaymentMode,
                notes: bulkPaymentNote,
                initiatedBy: 'Admin',
                csvFile: csvFileName,
                csvFileURL: csvFileURL, // Download URL for artist
                artistEmail: selectedArtist,
                artistName: artistName,
                emailKey: emailKey
            };

            console.log('📦 Payment Data:', paymentData);

            // Save to payments node (for artist dashboard)
            console.log('💾 Saving to payments node...');
            await set(ref(database, `payments/${emailKey}/${paymentKey}`), paymentData);
            console.log('✅ Saved to payments node');

            // Save to paymentHistory node (for admin history)
            console.log('💾 Saving to paymentHistory node...');
            const historyRef = push(ref(database, 'paymentHistory'));
            await set(historyRef, {
                ...paymentData,
                id: historyRef.key
            });
            console.log('✅ Saved to paymentHistory node');

            showToast('Payment Successful!', 'success');
            setSelectedArtist('');
            setPaymentMonth('');
            setBulkPaymentAmount('');
            setBulkPaymentMode('Bank Transfer');
            setBulkPaymentNote('');
            setCsvFile(null);

            // Reset file input field
            if (csvFileInputRef.current) {
                csvFileInputRef.current.value = '';
            }

            // Refresh data
            console.log('🔄 Refreshing data...');
            await fetchPaymentHistory();
        } catch (error) {
            console.error('❌ Error processing payment:', error);
            showToast('Payment Failed', 'error');
        }
    };


    const [showPaymentConfirmModal, setShowPaymentConfirmModal] = useState(false);
    const [currentPaymentRequest, setCurrentPaymentRequest] = useState(null);
    const [editedAmount, setEditedAmount] = useState('');
    const [paymentNoteForRequest, setPaymentNoteForRequest] = useState('');
    const [paymentModeForRequest, setPaymentModeForRequest] = useState('Bank Transfer');

    // Inline editing state
    const [editingRequestId, setEditingRequestId] = useState(null);
    const [inlineEditAmount, setInlineEditAmount] = useState('');

    const markAsPaid = async (request) => {
        // Show modal with editable amount
        setCurrentPaymentRequest(request);
        setEditedAmount(request.amount.toString());
        setPaymentNoteForRequest('');
        setPaymentModeForRequest('Bank Transfer');
        setShowPaymentConfirmModal(true);
    };

    const confirmPayment = async () => {
        if (!editedAmount || parseFloat(editedAmount) <= 0) {
            showToast('Please enter a valid amount', 'error');
            return;
        }

        try {
            const finalAmount = parseFloat(editedAmount);
            const requestRef = ref(database, `paymentRequests/${currentPaymentRequest.emailKey}/${currentPaymentRequest.songKey}`);

            const paymentData = {
                status: 'paid',
                paidAt: new Date().toISOString(),
                paidAmount: finalAmount,
                amount: finalAmount, // Update amount to paid amount
                requestedAmount: currentPaymentRequest.requestedAmount || 0,
                amountChanged: finalAmount !== (currentPaymentRequest.requestedAmount || parseFloat(currentPaymentRequest.amount || 0)),
                paymentNote: paymentNoteForRequest,
                paymentMode: paymentModeForRequest || 'Bank Transfer',
                paidBy: 'Admin',
                // Ensure these fields exist for manual payments
                artistName: currentPaymentRequest.artistName,
                artistEmail: currentPaymentRequest.artistEmail,
                songTitle: currentPaymentRequest.songTitle,
                songId: currentPaymentRequest.songId || currentPaymentRequest.songKey,
                requestedAt: currentPaymentRequest.requestedAt || new Date().toISOString()
            };

            // Update Payment Request (Creates it if manual)
            await update(requestRef, paymentData);

            // Save to Global Payment History (For Admin "Paid" lists)
            const historyRef = push(ref(database, 'paymentHistory'));
            await set(historyRef, {
                ...paymentData,
                emailKey: currentPaymentRequest.emailKey,
                id: historyRef.key
            });

            // Save to Payments Node (For Artist Dashboard History)
            const sanitizedEmail = currentPaymentRequest.emailKey; // Already sanitized in object
            const paymentKey = `${currentPaymentRequest.songKey}_${Date.now()}`;
            const artistPaymentRef = ref(database, `payments/${sanitizedEmail}/${paymentKey}`);

            await set(artistPaymentRef, {
                ...paymentData,
                note: paymentNoteForRequest
            });

            showToast('Payment completed successfully!', 'success');
            setShowPaymentConfirmModal(false);
            setCurrentPaymentRequest(null);
            fetchRequests(); // Refetch requests
            fetchPaymentHistory(); // Refetch history
        } catch (error) {
            console.error('Error updating payment:', error);
            showToast('Error updating payment status', 'error');
        }
    };

    const markAsHold = async (request) => {
        const reason = prompt('Reason for holding this payment (optional):');
        if (reason === null) return; // User cancelled

        try {
            const requestRef = ref(database, `paymentRequests/${request.emailKey}/${request.songKey}`);
            await update(requestRef, {
                status: 'hold',
                holdAt: new Date().toISOString(),
                holdReason: reason || 'On hold by admin'
            });

            showToast('Payment marked as on hold!', 'warning');
            fetchRequests();
        } catch (error) {
            console.error('Error updating payment:', error);
            showToast('Error updating payment status', 'error');
        }
    };

    const markAsPending = async (request) => {
        if (!confirm('Move this payment back to pending?')) return;

        try {
            const requestRef = ref(database, `paymentRequests/${request.emailKey}/${request.songKey}`);
            await update(requestRef, {
                status: 'pending',
                movedToPendingAt: new Date().toISOString()
            });

            showToast('Payment moved to pending!', 'info');
            fetchRequests();
        } catch (error) {
            console.error('Error updating payment:', error);
            showToast('Error updating payment status', 'error');
        }
    };

    const handleDeletePaymentRequest = async (request) => {
        const confirmDelete = confirm(
            `⚠️ Are you sure you want to permanently delete this payment request?\n\nArtist: ${request.artistName}\nSong: ${request.songName}\nAmount: ₹${request.amount?.toLocaleString()}\n\nThis action cannot be undone!`
        );

        if (!confirmDelete) return;

        try {
            const requestRef = ref(database, `paymentRequests/${request.emailKey}/${request.songKey}`);
            await remove(requestRef);

            showToast(`✅ Payment request deleted successfully`, 'success');
            fetchRequests();
        } catch (error) {
            console.error('Error deleting payment request:', error);
            showToast('❌ Failed to delete payment request', 'error');
        }
    };

    const handleDeleteApprovedSong = async (song) => {
        const confirmDelete = confirm(
            `⚠️ Are you sure you want to permanently delete this song record?\n\nArtist: ${song.primaryArtist || song.artistName}\nSong: ${song.title}\n\nThis action cannot be undone!`
        );

        if (!confirmDelete) return;

        try {
            const songRef = ref(database, `songs/${song.id}`);
            await remove(songRef);

            showToast(`✅ Song deleted successfully`, 'success');
        } catch (error) {
            console.error('Error deleting song:', error);
            showToast('❌ Failed to delete song', 'error');
        }
    };

    const startEditingAmount = (request) => {
        setEditingRequestId(request.id);
        setInlineEditAmount(request.amount.toString());
    };

    const cancelEditingAmount = () => {
        setEditingRequestId(null);
        setInlineEditAmount('');
    };

    const saveEditedAmount = async (request) => {
        const newAmount = parseFloat(inlineEditAmount);

        if (!newAmount || newAmount <= 0) {
            showToast('Please enter a valid amount', 'error');
            return;
        }

        try {
            const requestRef = ref(database, `paymentRequests/${request.emailKey}/${request.songKey}`);
            await update(requestRef, {
                amount: newAmount,
                originalAmount: request.originalAmount || request.amount,
                amountEdited: true,
                editedAt: new Date().toISOString()
            });

            showToast('Amount updated successfully!', 'success');
            setEditingRequestId(null);
            setInlineEditAmount('');
            fetchRequests();
        } catch (error) {
            console.error('Error updating amount:', error);
            showToast('Error updating amount', 'error');
        }
    };

    const handleMakePayment = (song) => {
        const emailKey = song.artistEmail.replace(/\./g, '_');
        const virtualRequest = {
            id: `${emailKey}/${song.id}`,
            emailKey: emailKey,
            songKey: song.id,
            songId: song.id,
            songTitle: song.title,
            artistName: song.artistName,
            artistEmail: song.artistEmail,
            amount: 0,
            requestedAmount: 0,
            requestedAt: new Date().toISOString(),
            status: 'pending',
            isManual: true
        };
        markAsPaid(virtualRequest);
    };

    const handleSearch = (query) => {
        setSearchQuery(query);

        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        const lowercaseQuery = query.toLowerCase();
        const filtered = requests.filter(request => {
            const artistName = (request.artistName || '').toLowerCase();
            const artistEmail = (request.artistEmail || '').toLowerCase();
            const songTitle = (request.songTitle || '').toLowerCase();

            return artistName.includes(lowercaseQuery) ||
                artistEmail.includes(lowercaseQuery) ||
                songTitle.includes(lowercaseQuery);
        });

        setSearchResults(filtered);
    };

    const clearSearch = () => {
        setSearchQuery('');
        setSearchResults([]);
    };

    const clearAllPendingRequests = async () => {
        console.log('🎯 Clear All button clicked!');

        if (!confirm('⚠️ Are you sure you want to DELETE ALL pending payment requests? This action cannot be undone!')) {
            console.log('❌ User cancelled - First confirmation');
            return;
        }

        if (!confirm('🚨 FINAL WARNING: This will permanently delete ALL pending requests. Continue?')) {
            console.log('❌ User cancelled - Second confirmation');
            return;
        }

        try {
            console.log('🗑️ Starting to clear all pending requests...');
            console.log('📡 Fetching from Firebase...');

            const paymentsRef = ref(database, 'paymentRequests');
            const snapshot = await get(paymentsRef);

            console.log('📊 Snapshot received, exists:', snapshot.exists());

            if (!snapshot.exists()) {
                console.log('⚠️ No payment requests found');
                showToast('No pending requests to clear', 'info');
                return;
            }

            let totalRequests = 0;
            let pendingCount = 0;
            let deletedCount = 0;
            const deletePromises = [];

            // Count all requests
            snapshot.forEach(artistChild => {
                artistChild.forEach(songChild => {
                    totalRequests++;
                });
            });

            console.log(`📊 Total requests in database: ${totalRequests}`);

            snapshot.forEach(artistChild => {
                const artistEmailKey = artistChild.key;
                artistChild.forEach(songChild => {
                    const request = songChild.val();
                    const path = `${artistEmailKey}/${songChild.key}`;

                    console.log(`🔍 Checking ${path} - Status: ${request.status}`);

                    if (request.status === 'pending') {
                        pendingCount++;
                        console.log(`✅ Found pending request #${pendingCount}: ${path}`);
                        console.log(`   Artist: ${request.artistName}, Song: ${request.songTitle}, Amount: ₹${request.amount}`);

                        const requestRef = ref(database, `paymentRequests/${artistEmailKey}/${songChild.key}`);
                        deletePromises.push(
                            set(requestRef, null).then(() => {
                                deletedCount++;
                                console.log(`✅ Deleted ${deletedCount}/${pendingCount}: ${path}`);
                            }).catch(err => {
                                console.error(`❌ Failed to delete ${path}:`, err);
                            })
                        );
                    }
                });
            });

            console.log(`\n📊 Summary before deletion:`);
            console.log(`   Total requests: ${totalRequests}`);
            console.log(`   Pending to delete: ${pendingCount}`);
            console.log(`   Delete operations queued: ${deletePromises.length}`);

            if (deletePromises.length === 0) {
                console.log('ℹ️ No pending requests found to delete');
                showToast('No pending requests found', 'info');
                return;
            }

            console.log(`⏳ Executing ${deletePromises.length} delete operations...`);
            await Promise.all(deletePromises);

            console.log(`\n🎉 Deletion complete!`);
            console.log(`   Successfully deleted: ${deletedCount} requests`);

            showToast(`Successfully deleted ${deletedCount} pending payment requests!`, 'success');

            // Refresh the requests list
            console.log('🔄 Refreshing data...');
            const updatedSnapshot = await get(paymentsRef);
            if (updatedSnapshot.exists()) {
                const allRequests = [];
                updatedSnapshot.forEach(artistChild => {
                    const artistEmailKey = artistChild.key;
                    artistChild.forEach(songChild => {
                        const request = {
                            id: `${artistEmailKey}/${songChild.key}`,
                            emailKey: artistEmailKey,
                            songKey: songChild.key,
                            ...songChild.val()
                        };
                        allRequests.push(request);
                    });
                });
                allRequests.sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt));
                setRequests(allRequests);
            } else {
                setRequests([]);
            }
        } catch (error) {
            console.error('❌ Error clearing pending requests:', error);
            showToast('Failed to clear pending requests', 'error');
        }
    };

    const handleCardClick = (cardName) => {
        if (activeCard === cardName) {
            // Double click - close
            setActiveCard(null);
        } else {
            // Single click - open
            setActiveCard(cardName);
            // Set filter based on which card is clicked
            if (cardName === 'pending') {
                setFilter('pending');
            } else if (cardName === 'paid') {
                setFilter('completed');
            } else {
                setFilter('all');
            }
        }
    };

    const handleViewPaymentDetails = (payment) => {
        setSelectedPaymentDetails(payment);
        setShowPaymentDetailsModal(true);
    };

    const handleViewArtistPayments = (artistData) => {
        setSelectedArtistPayments(artistData);
        setShowArtistPaymentsModal(true);
    };

    const stats = {
        total: currentRequests.length,
        pending: pendingRequests.length,
        paid: paidRequests.length,
        pendingAmount: pendingRequests.reduce((sum, r) => sum + r.amount, 0),
        paidAmount: paidRequests.reduce((sum, r) => sum + r.amount, 0)
    };

    if (loading) {
        return (
            <div className="dashboard-layout">
                <Sidebar role="admin" />
                <main className="dashboard-main">
                    <div style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>
                </main>
            </div>
        );
    }

    return (
        <div className="dashboard-layout">
            <Sidebar role="admin" />

            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <h1>Payment & Revenue Management</h1>
                        <p className="text-secondary">Manage artist payment requests and track revenue</p>
                    </div>
                </div>

                {/* Stats Cards - All 4 in One Row */}
                <div className="stats-grid-horizontal">

                    <div
                        className={`stat-card-horizontal glass-card clickable ${activeCard === 'paid' ? 'active' : ''}`}
                        onClick={() => handleCardClick('paid')}
                    >
                        <div className="icon-circle blue">
                            <Check size={24} />
                        </div>
                        <div className="stat-amount blue">₹{stats.paidAmount.toLocaleString()}</div>
                        <div className="stat-label-new">PAID (Accepted by Artist)</div>
                        <div className="card-expand-icon">
                            {activeCard === 'paid' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                    </div>

                    <div
                        className={`stat-card-horizontal glass-card clickable ${activeCard === 'total' ? 'active' : ''}`}
                        onClick={() => handleCardClick('total')}
                    >
                        <div className="icon-circle green">
                            <DollarSign size={24} />
                        </div>
                        <div className="stat-amount green">₹{(stats.pendingAmount + stats.paidAmount).toLocaleString()}</div>
                        <div className="stat-label-new">TOTAL AMOUNT</div>
                        <div className="card-expand-icon">
                            {activeCard === 'total' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                    </div>

                    <div
                        className={`stat-card-horizontal glass-card clickable ${activeCard === 'payment-history' ? 'active' : ''}`}
                        onClick={() => handleCardClick('payment-history')}
                    >
                        <div className="icon-circle purple">
                            <DollarSign size={24} />
                        </div>
                        <div className="stat-amount purple">{filteredPaymentHistory.length}</div>
                        <div className="stat-label-new">PAYMENT HISTORY</div>
                        <div className="card-expand-icon">
                            {activeCard === 'payment-history' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                    </div>

                    <div
                        className={`stat-card-horizontal glass-card clickable ${activeCard === 'artist-payment' ? 'active' : ''}`}
                        onClick={() => handleCardClick('artist-payment')}
                    >
                        <div className="icon-circle pink">
                            <DollarSign size={24} />
                        </div>
                        <div className="stat-amount pink">Pay</div>
                        <div className="stat-label-new">ARTIST PAYMENT</div>
                        <div className="card-expand-icon">
                            {activeCard === 'artist-payment' ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </div>
                    </div>


                </div>

                {/* Search and Filter Section */}
                <div className="search-section" style={{
                    marginBottom: '2rem',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                }}>
                    {/* Search Bar */}
                    <div style={{
                        position: 'relative',
                        flex: '1 1 400px',
                        maxWidth: '600px',
                        minWidth: '300px'
                    }}>
                        <Search size={20} style={{
                            position: 'absolute',
                            left: '1rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'rgba(255, 255, 255, 0.5)',
                            pointerEvents: 'none',
                            zIndex: 1
                        }} />
                        <input
                            type="text"
                            placeholder="Search by artist name, email, or song title..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            style={{
                                width: '100%',
                                height: '48px',
                                paddingLeft: '3rem',
                                paddingRight: searchQuery ? '3rem' : '1rem',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '0.9375rem',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => e.target.style.border = '1px solid rgba(168, 85, 247, 0.5)'}
                            onBlur={(e) => e.target.style.border = '1px solid rgba(255, 255, 255, 0.1)'}
                        />
                        {searchQuery && (
                            <button
                                onClick={clearSearch}
                                style={{
                                    position: 'absolute',
                                    right: '1rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'rgba(255, 255, 255, 0.6)',
                                    cursor: 'pointer',
                                    padding: '0.25rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transition: 'color 0.2s ease'
                                }}
                                onMouseEnter={(e) => e.target.style.color = 'white'}
                                onMouseLeave={(e) => e.target.style.color = 'rgba(255, 255, 255, 0.6)'}
                            >
                                <X size={18} />
                            </button>
                        )}
                    </div>

                    {/* Calendar Filter */}
                    <div style={{ flex: '0 0 auto' }}>
                        <input
                            type="month"
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            style={{
                                width: '220px',
                                height: '48px',
                                padding: '0.75rem 1rem',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '12px',
                                color: 'white',
                                fontSize: '0.9375rem',
                                cursor: 'pointer',
                                outline: 'none',
                                transition: 'all 0.3s ease'
                            }}
                            onFocus={(e) => e.target.style.border = '1px solid rgba(168, 85, 247, 0.5)'}
                            onBlur={(e) => e.target.style.border = '1px solid rgba(255, 255, 255, 0.1)'}
                        />
                    </div>

                    {searchQuery && (
                        <div className="search-info" style={{ flex: '0 0 auto' }}>
                            <span className="search-results-count">
                                {filterByMonth(searchResults, 'requestedAt').length} result{filterByMonth(searchResults, 'requestedAt').length !== 1 ? 's' : ''} found
                            </span>
                        </div>
                    )}
                </div>

                {/* Search Results Display */}
                {searchQuery && filterByMonth(searchResults, 'requestedAt').length > 0 && (
                    <div className="search-results-section">
                        <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Search Results</h3>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Request Date</th>
                                        <th>Artist</th>
                                        <th>Song</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        {/* <th>Action</th> */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filterByMonth(searchResults, 'requestedAt').map(request => (
                                        <tr key={request.id}>
                                            <td>{new Date(request.requestedAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="artist-info">
                                                    <User size={16} />
                                                    <div>
                                                        <div className="artist-name">{request.artistName}</div>
                                                        <div className="artist-email">{request.artistEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Music size={16} />
                                                    {request.songTitle}
                                                </div>
                                            </td>
                                            <td className="amount">₹{request.amount.toLocaleString()}</td>
                                            <td>
                                                <span className={`badge ${request.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>
                                                    {request.status}
                                                </span>
                                            </td>
                                            {/* <td>
                                                {request.status === 'pending' && (
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <button
                                                            className="btn-success btn-sm"
                                                            onClick={() => markAsPaid(request)}
                                                            title="Process Payment"
                                                        >
                                                            <Check size={16} />
                                                            Process
                                                        </button>
                                                        <button
                                                            className="btn-danger btn-sm"
                                                            onClick={() => handleDeletePaymentRequest(request)}
                                                            title="Delete Payment Request"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                                {request.status === 'paid' && (
                                                    <span style={{ color: 'var(--color-success)', fontSize: '0.875rem' }}>
                                                        ✓ Completed
                                                    </span>
                                                )}
                                            </td> */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {searchQuery && filterByMonth(searchResults, 'requestedAt').length === 0 && (
                    <div className="no-results">
                        <Search size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                        <p>No payment requests found matching "{searchQuery}" {selectedMonth ? `in ${selectedMonth}` : ''}</p>
                    </div>
                )}

                {/* Expandable Content Sections - Only show clicked card */}
                {activeCard === 'pending' && (
                    <div className="card-details glass-card-elevated">
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                            <h3>Pending Payment Requests</h3>
                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                <div className="filter-group" style={{ display: 'flex', gap: '0.75rem' }}>
                                    <button
                                        onClick={() => setFilter('all')}
                                        className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                                        style={{
                                            padding: '6px 16px',
                                            borderRadius: '20px',
                                            border: filter === 'all' ? '1px solid var(--color-primary)' : '1px solid rgba(255,255,255,0.1)',
                                            background: filter === 'all' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                                            color: 'white',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        All
                                    </button>
                                    <button
                                        onClick={() => setFilter('pending')}
                                        className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                                        style={{
                                            padding: '6px 16px',
                                            borderRadius: '20px',
                                            border: filter === 'pending' ? '1px solid var(--color-primary)' : '1px solid rgba(255,255,255,0.1)',
                                            background: filter === 'pending' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                                            color: 'white',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Pending
                                    </button>
                                    <button
                                        onClick={() => setFilter('completed')}
                                        className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                                        style={{
                                            padding: '6px 16px',
                                            borderRadius: '20px',
                                            border: filter === 'completed' ? '1px solid var(--color-primary)' : '1px solid rgba(255,255,255,0.1)',
                                            background: filter === 'completed' ? 'var(--color-primary)' : 'rgba(255,255,255,0.05)',
                                            color: 'white',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        Completed
                                    </button>
                                </div>
                                {false && pendingRequests.length > 0 && (
                                    <button
                                        onClick={clearAllPendingRequests}
                                        style={{
                                            padding: '8px 20px',
                                            borderRadius: '8px',
                                            border: '1px solid rgba(239, 68, 68, 0.5)',
                                            background: 'rgba(239, 68, 68, 0.1)',
                                            color: '#EF4444',
                                            cursor: 'pointer',
                                            fontSize: '0.875rem',
                                            fontWeight: '600',
                                            transition: 'all 0.2s ease',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                                            e.target.style.borderColor = 'rgba(239, 68, 68, 0.8)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                                            e.target.style.borderColor = 'rgba(239, 68, 68, 0.5)';
                                        }}
                                    >
                                        <X size={16} />
                                        Clear All Pending ({pendingRequests.length})
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Artist</th>
                                        <th>Song</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        {/* <th>Action</th> */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Pending Requests */}
                                    {(filter === 'all' || filter === 'pending') && pendingRequests.map(request => (
                                        <tr key={request.id}>
                                            <td>{new Date(request.requestedAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="artist-info">
                                                    <User size={16} />
                                                    <div>
                                                        <div className="artist-name">{request.artistName}</div>
                                                        <div className="artist-email">{request.artistEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Music size={16} />
                                                    {request.songTitle}
                                                </div>
                                            </td>
                                            <td className="amount">₹{request.amount.toLocaleString()}</td>
                                            <td>
                                                <span className="badge badge-warning">Pending</span>
                                            </td>
                                            {/* <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        className="btn-success btn-sm"
                                                        onClick={() => markAsPaid(request)}
                                                        title="Process Payment"
                                                    >
                                                        <Check size={16} />
                                                        Process
                                                    </button>
                                                    <button
                                                        className="btn-danger btn-sm"
                                                        onClick={() => handleDeletePaymentRequest(request)}
                                                        title="Delete Payment Request"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td> */}
                                        </tr>
                                    ))}

                                    {/* Manual Pending (Approved Songs) */}
                                    {(filter === 'all' || filter === 'pending') && approvedSongs
                                        .filter(song => !pendingRequests.find(r => r.songKey === song.id))
                                        .map(song => (
                                            <tr key={song.id}>
                                                <td><span style={{ color: 'rgba(255,255,255,0.3)' }}>—</span></td>
                                                <td>
                                                    <div className="artist-info">
                                                        <User size={16} />
                                                        <div>
                                                            <div className="artist-name">{song.artistName}</div>
                                                            <div className="artist-email">{song.artistEmail}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <Music size={16} />
                                                        {song.title}
                                                    </div>
                                                </td>
                                                <td><span style={{ color: 'rgba(255,255,255,0.3)' }}>—</span></td>
                                                <td>
                                                    <span className="badge badge-warning">Pending</span>
                                                </td>
                                                {/* <td>
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <button
                                                            className="btn-success btn-sm"
                                                            onClick={() => handleMakePayment(song)}
                                                            title="Make Payment"
                                                            style={{ background: 'var(--color-purple)', borderColor: 'var(--color-purple)' }}
                                                        >
                                                            <DollarSign size={16} />
                                                            Pay Now
                                                        </button>
                                                        <button
                                                            className="btn-danger btn-sm"
                                                            onClick={() => handleDeleteApprovedSong(song)}
                                                            title="Delete Song"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td> */}
                                            </tr>
                                        ))}

                                    {/* Completed Payments */}
                                    {(filter === 'all' || filter === 'completed') && paymentHistory.map(payment => (
                                        <tr key={payment.id}>
                                            <td>{new Date(payment.paidAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="artist-info">
                                                    <User size={16} />
                                                    <div>
                                                        <div className="artist-name">{payment.artistName}</div>
                                                        <div className="artist-email">{payment.artistEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Music size={16} />
                                                    {payment.songTitle}
                                                </div>
                                            </td>
                                            <td className="amount">₹{payment.amount.toLocaleString()}</td>
                                            <td>
                                                <span className="badge badge-success">Paid</span>
                                            </td>
                                            <td>
                                                <div style={{ fontSize: '0.875rem', color: 'var(--color-success)' }}>
                                                    Completed
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {/* Empty State */}
                                    {((filter === 'pending' && pendingRequests.length === 0 && approvedSongs.filter(s => !pendingRequests.find(r => r.songKey === s.id)).length === 0) ||
                                        (filter === 'completed' && paymentHistory.length === 0) ||
                                        (filter === 'all' && pendingRequests.length === 0 && paymentHistory.length === 0 && approvedSongs.filter(s => !pendingRequests.find(r => r.songKey === s.id)).length === 0)) && (
                                            <tr><td colSpan="6" style={{ textAlign: 'center' }}>No records found</td></tr>
                                        )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeCard === 'paid' && (
                    <div className="card-details glass-card-elevated">
                        <h3>Completed Payments</h3>

                        {/* Desktop Table View */}
                        <div className="table-container desktop-view">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Request Date</th>
                                        <th>Artist</th>
                                        <th>Song</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Paid Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paidRequests.length === 0 ? (
                                        <tr><td colSpan="6" style={{ textAlign: 'center' }}>No paid requests</td></tr>
                                    ) : paidRequests.map(request => (
                                        <tr key={request.id}>
                                            <td>{new Date(request.requestedAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="artist-info">
                                                    <User size={16} />
                                                    <div>
                                                        <div className="artist-name">{request.artistName}</div>
                                                        <div className="artist-email">{request.artistEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Music size={16} />
                                                    {request.songTitle}
                                                </div>
                                            </td>
                                            <td className="amount">₹{request.amount.toLocaleString()}</td>
                                            <td>
                                                <span className="badge badge-success">paid</span>
                                            </td>
                                            <td>{new Date(request.paidAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card View */}
                        <div className="mobile-view">
                            {paidRequests.length === 0 ? (
                                <div className="no-records">No paid requests</div>
                            ) : paidRequests.map(request => (
                                <div key={request.id} className="payment-card-mobile glass-card">
                                    <div className="payment-card-header">
                                        <span className="payment-date">{new Date(request.requestedAt).toLocaleDateString()}</span>
                                    </div>

                                    <div className="payment-card-body">
                                        <div className="info-row">
                                            <User size={16} className="icon" />
                                            <div className="info-content">
                                                <div className="main-text">{request.artistName}</div>
                                                <div className="sub-text">{request.artistEmail}</div>
                                            </div>
                                        </div>

                                        <div className="info-row">
                                            <Music size={16} className="icon" />
                                            <div className="info-content">
                                                <div className="main-text">{request.songTitle}</div>
                                            </div>
                                        </div>

                                        <div className="amount-row">
                                            <div className="amount">₹{request.amount.toLocaleString()}</div>
                                            <span className="badge badge-success">PAID</span>
                                        </div>
                                    </div>

                                    <div className="payment-card-footer">
                                        <span>Paid on: {new Date(request.paidAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeCard === 'total' && (
                    <div className="card-details glass-card-elevated">
                        <h3>All Payment Requests (Pending + Paid)</h3>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Artist</th>
                                        <th>Song</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        {/* <th>Action</th> */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentRequests.length === 0 ? (
                                        <tr><td colSpan="6" style={{ textAlign: 'center' }}>No payment requests</td></tr>
                                    ) : currentRequests.map(request => (
                                        <tr key={request.id}>
                                            <td>{new Date(request.requestedAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className="artist-info">
                                                    <User size={16} />
                                                    <div>
                                                        <div className="artist-name">{request.artistName}</div>
                                                        <div className="artist-email">{request.artistEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Music size={16} />
                                                    {request.songTitle}
                                                </div>
                                            </td>
                                            <td className="amount">₹{request.amount.toLocaleString()}</td>
                                            <td>
                                                <span className={`badge ${request.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>
                                                    {request.status}
                                                </span>
                                            </td>
                                            {/* <td>
                                                {request.status === 'pending' && (
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <button
                                                            className="btn-success btn-sm"
                                                            onClick={() => markAsPaid(request)}
                                                            title="Process Payment"
                                                        >
                                                            <Check size={16} />
                                                            Process
                                                        </button>
                                                        <button
                                                            className="btn-danger btn-sm"
                                                            onClick={() => handleDeletePaymentRequest(request)}
                                                            title="Delete Payment Request"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                                {request.status === 'paid' && (
                                                    <span style={{ color: 'var(--color-success)', fontSize: '0.875rem' }}>
                                                        ✓ Completed
                                                    </span>
                                                )}
                                            </td> */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeCard === 'payment-history' && (
                    <div className="card-details glass-card-elevated">
                        <h3>Payment History</h3>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Date & Time</th>
                                        <th>Paid To (Artist)</th>
                                        <th>Amount</th>
                                        <th>Payment Mode</th>
                                        {/* <th>Action</th> */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.keys(filteredGroupedHistory).length === 0 ? (
                                        <tr><td colSpan="5" style={{ textAlign: 'center' }}>No payment history</td></tr>
                                    ) : Object.keys(filteredGroupedHistory).map(emailKey => {
                                        const artistPayments = filteredGroupedHistory[emailKey];
                                        const latestPayment = artistPayments[0];
                                        const isExpanded = expandedEmail === emailKey;
                                        const totalAmount = artistPayments.reduce((sum, p) => sum + p.amount, 0);

                                        return (
                                            <React.Fragment key={emailKey}>
                                                {/* Main Row - Artist with Latest Payment */}
                                                <tr
                                                    className={`grouped-payment-row ${isExpanded ? 'expanded' : ''}`}
                                                    style={{ cursor: artistPayments.length > 1 ? 'pointer' : 'default' }}
                                                >
                                                    <td>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                            <div>{new Date(latestPayment.paidAt).toLocaleDateString('en-IN')}</div>
                                                            <div style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)' }}>
                                                                {new Date(latestPayment.paidAt).toLocaleTimeString('en-IN', {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div
                                                            className="artist-info"
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '8px',
                                                                cursor: 'pointer'
                                                            }}
                                                            onClick={() => handleViewArtistPayments({
                                                                artistName: latestPayment.artistName,
                                                                artistEmail: latestPayment.artistEmail,
                                                                payments: artistPayments,
                                                                emailKey: emailKey
                                                            })}
                                                        >
                                                            <User size={16} />
                                                            <div style={{ flex: 1 }}>
                                                                <div className="artist-name" style={{ fontWeight: '600' }}>
                                                                    {latestPayment.artistName}
                                                                </div>
                                                                <div className="artist-email" style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)' }}>
                                                                    {latestPayment.artistEmail}
                                                                </div>
                                                                {artistPayments.length > 1 && (
                                                                    <span className="payment-count-badge">
                                                                        {artistPayments.length} payments
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="amount">
                                                        ₹{artistPayments.length > 1 ? totalAmount.toLocaleString() : latestPayment.amount.toLocaleString()}
                                                        {artistPayments.length > 1 && (
                                                            <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>
                                                                Latest: ₹{latestPayment.amount.toLocaleString()}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className="badge badge-info">
                                                            {latestPayment.paymentMode || 'Bank Transfer'}
                                                        </span>
                                                    </td>
                                                    {/* <td>
                                                        <button
                                                            className="btn btn-sm"
                                                            onClick={() => handleViewPaymentDetails(latestPayment)}
                                                            style={{
                                                                background: 'rgba(168, 85, 247, 0.2)',
                                                                border: '1px solid rgba(168, 85, 247, 0.5)',
                                                                color: '#A855F7',
                                                                padding: '0.5rem 1rem',
                                                                fontSize: '0.875rem'
                                                            }}
                                                        >
                                                            <Eye size={16} style={{ marginRight: '0.5rem' }} />
                                                            View
                                                        </button>
                                                    </td> */}
                                                </tr>
                                            </React.Fragment>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeCard === 'make-payment' && (
                    <div className="card-details glass-card-elevated">
                        <h3>Make Payment - Select Song</h3>
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Song Title</th>
                                        <th>Artist</th>
                                        <th>Genre</th>
                                        {/* <th>Action</th> */}
                                    </tr>
                                </thead>
                                <tbody>
                                    {approvedSongs.length === 0 ? (
                                        <tr><td colSpan="4" style={{ textAlign: 'center' }}>No approved songs</td></tr>
                                    ) : approvedSongs.map(song => (
                                        <tr key={song.id}>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <Music size={16} />
                                                    {song.title}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="artist-info">
                                                    <User size={16} />
                                                    <div>
                                                        <div className="artist-name">{song.artistName}</div>
                                                        <div className="artist-email">{song.artistEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{song.genre}</td>
                                            {/* <td>
                                                <button
                                                    className="btn-primary btn-sm"
                                                    onClick={() => handleMakePayment(song)}
                                                >
                                                    <DollarSign size={16} />
                                                    Pay
                                                </button>
                                            </td> */}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Payment Form - Shows below table when song is selected */}
                        {selectedSong && (
                            <div className="payment-form-container">
                                <div className="payment-form-header">
                                    <h3>Make Payment</h3>
                                </div>

                                <div className="payment-form-body">
                                    <div className="form-group-new">
                                        <label className="form-label-new">SONG</label>
                                        <input
                                            type="text"
                                            className="form-input-new"
                                            value={selectedSong.title}
                                            readOnly
                                            disabled
                                        />
                                    </div>

                                    <div className="form-group-new">
                                        <label className="form-label-new">ARTIST</label>
                                        <input
                                            type="text"
                                            className="form-input-new"
                                            value={`${selectedSong.artistName} (${selectedSong.artistEmail})`}
                                            readOnly
                                            disabled
                                        />
                                    </div>

                                    <div className="form-group-new">
                                        <label className="form-label-new">PAYMENT AMOUNT (₹) *</label>
                                        <input
                                            type="number"
                                            className="form-input-new"
                                            placeholder="Enter amount"
                                            value={paymentAmount}
                                            onChange={(e) => setPaymentAmount(e.target.value)}
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>

                                    <div className="form-group-new">
                                        <label className="form-label-new">PAYMENT MODE *</label>
                                        <div className="payment-mode-options">
                                            {['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Other'].map(mode => (
                                                <button
                                                    key={mode}
                                                    type="button"
                                                    className={`payment-mode-btn ${paymentMode === mode ? 'active' : ''}`}
                                                    onClick={() => setPaymentMode(mode)}
                                                >
                                                    {mode}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="form-group-new">
                                        <label className="form-label-new">NOTE (OPTIONAL)</label>
                                        <textarea
                                            className="form-input-new"
                                            placeholder="Add a note about this payment"
                                            value={paymentNote}
                                            onChange={(e) => setPaymentNote(e.target.value)}
                                            rows="3"
                                        />
                                    </div>
                                </div>

                                <div className="payment-form-footer">
                                    <button
                                        className="btn-back"
                                        onClick={() => setSelectedSong(null)}
                                    >
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M19 12H5M12 19l-7-7 7-7" />
                                        </svg>
                                        Back
                                    </button>
                                    <button className="btn-submit" onClick={submitPayment}>
                                        <DollarSign size={20} />
                                        Submit Payment
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Artist Payment Section */}
                {activeCard === 'artist-payment' && (
                    <div className="card-details glass-card-elevated">
                        <h3>Make Artist Payment</h3>

                        <form onSubmit={handleArtistPaymentSubmit}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                                {/* Artist Dropdown */}
                                <div className="form-group-new">
                                    <label className="form-label-new">SELECT ARTIST *</label>
                                    <select
                                        className="form-input-new"
                                        value={selectedArtist}
                                        onChange={(e) => setSelectedArtist(e.target.value)}
                                        onFocus={fetchArtists}
                                        required
                                    >
                                        <option value="">Choose Artist</option>
                                        {artistsList.map(artist => (
                                            <option key={artist.email} value={artist.email}>
                                                {artist.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Month Selector */}
                                <div className="form-group-new">
                                    <label className="form-label-new">PAYMENT MONTH *</label>
                                    <input
                                        type="month"
                                        className="form-input-new"
                                        value={paymentMonth}
                                        onChange={(e) => setPaymentMonth(e.target.value)}
                                        required
                                    />
                                </div>

                                {/* Payment Amount */}
                                <div className="form-group-new">
                                    <label className="form-label-new">PAYMENT AMOUNT (₹) *</label>
                                    <input
                                        type="number"
                                        className="form-input-new"
                                        placeholder="Enter amount"
                                        value={bulkPaymentAmount}
                                        onChange={(e) => setBulkPaymentAmount(e.target.value)}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                {/* CSV Upload */}
                                <div className="form-group-new">
                                    <label className="form-label-new">UPLOAD CSV (OPTIONAL)</label>
                                    <input
                                        ref={csvFileInputRef}
                                        type="file"
                                        className="form-input-new"
                                        accept=".csv"
                                        onChange={(e) => setCsvFile(e.target.files[0])}
                                        style={{ padding: '0.75rem' }}
                                    />
                                </div>

                                {/* Payment Mode */}
                                <div className="form-group-new">
                                    <label className="form-label-new">PAYMENT MODE *</label>
                                    <select
                                        className="form-input-new"
                                        value={bulkPaymentMode}
                                        onChange={(e) => setBulkPaymentMode(e.target.value)}
                                        required
                                    >
                                        <option value="Bank Transfer">Bank Transfer</option>
                                        <option value="UPI">UPI</option>
                                        <option value="Cash">Cash</option>
                                        <option value="Cheque">Cheque</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* Notes */}
                                <div className="form-group-new" style={{ gridColumn: 'span 2' }}>
                                    <label className="form-label-new">NOTES (OPTIONAL)</label>
                                    <textarea
                                        className="form-input-new"
                                        placeholder="Add any notes about this payment"
                                        value={bulkPaymentNote}
                                        onChange={(e) => setBulkPaymentNote(e.target.value)}
                                        rows="2"
                                        style={{ resize: 'vertical' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setSelectedArtist('');
                                        setPaymentMonth('');
                                        setBulkPaymentAmount('');
                                        setBulkPaymentMode('Bank Transfer');
                                        setBulkPaymentNote('');
                                        setCsvFile(null);
                                    }}
                                >
                                    Clear
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ background: '#EC4899', borderColor: '#EC4899' }}>
                                    <DollarSign size={16} />
                                    Submit Payment
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </main>

            {/* Payment Confirmation Modal */}
            {showPaymentConfirmModal && currentPaymentRequest && (
                <div className="modal-overlay" onClick={() => setShowPaymentConfirmModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Confirm Payment</h2>
                            <button className="modal-close" onClick={() => setShowPaymentConfirmModal(false)}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="payment-details">
                                <div className="detail-row">
                                    <span className="label">Artist:</span>
                                    <span className="value">{currentPaymentRequest.artistName}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Song:</span>
                                    <span className="value">{currentPaymentRequest.songTitle}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Requested Amount:</span>
                                    <span className="value requested-amount">₹{currentPaymentRequest.amount.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="form-divider"></div>

                            <div className="form-group">
                                <label className="form-label">Payment Amount *</label>
                                <input
                                    type="number"
                                    className="form-input"
                                    value={editedAmount}
                                    onChange={(e) => setEditedAmount(e.target.value)}
                                    placeholder="Enter amount to pay"
                                    min="0"
                                    step="0.01"
                                />
                                {editedAmount && parseFloat(editedAmount) !== currentPaymentRequest.amount && (
                                    <small className="amount-difference">
                                        {parseFloat(editedAmount) > currentPaymentRequest.amount ? '⬆' : '⬇'}
                                        {' '}Difference: ₹{Math.abs(parseFloat(editedAmount || 0) - currentPaymentRequest.amount).toLocaleString()}
                                    </small>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Payment Mode</label>
                                <div className="payment-mode-options">
                                    {['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Other'].map(mode => (
                                        <button
                                            key={mode}
                                            type="button"
                                            className={`payment-mode-btn ${paymentModeForRequest === mode ? 'active' : ''}`}
                                            onClick={() => setPaymentModeForRequest(mode)}
                                        >
                                            {mode}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Payment Note (Optional)</label>
                                <textarea
                                    className="form-textarea"
                                    value={paymentNoteForRequest}
                                    onChange={(e) => setPaymentNoteForRequest(e.target.value)}
                                    placeholder="Add any notes about this payment..."
                                    rows="3"
                                ></textarea>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-cancel"
                                onClick={() => setShowPaymentConfirmModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn-success"
                                onClick={confirmPayment}
                            >
                                <Check size={18} />
                                Confirm Payment
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Artist All Payments Modal */}
            {showArtistPaymentsModal && selectedArtistPayments && (
                <div className="modal-overlay" onClick={() => setShowArtistPaymentsModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1200px' }}>
                        <div className="modal-header">
                            <div>
                                <h2>All Payments - {selectedArtistPayments.artistName}</h2>
                                <p style={{ fontSize: '0.875rem', color: 'rgba(255, 255, 255, 0.6)', margin: '0.5rem 0 0 0' }}>
                                    {selectedArtistPayments.artistEmail}
                                </p>
                            </div>
                            <button
                                className="modal-close"
                                onClick={() => setShowArtistPaymentsModal(false)}
                                title="Close"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="modal-body" style={{ display: 'block', padding: '0' }}>
                            {/* Summary */}
                            <div style={{ padding: 'var(--space-xl)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
                                <div style={{ display: 'flex', gap: '3rem', alignItems: 'center', justifyContent: 'center' }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <label className="detail-label">Total Payments</label>
                                        <div className="detail-value" style={{ fontSize: '2rem', fontWeight: '700' }}>
                                            {selectedArtistPayments.payments.length}
                                        </div>
                                    </div>
                                    <div style={{
                                        width: '2px',
                                        height: '60px',
                                        background: 'rgba(255, 255, 255, 0.1)'
                                    }}></div>
                                    <div style={{ textAlign: 'center' }}>
                                        <label className="detail-label">Total Amount</label>
                                        <div className="detail-value" style={{ fontSize: '2rem', fontWeight: '700', color: '#10B981' }}>
                                            ₹{selectedArtistPayments.payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Payments Table */}
                            <div style={{ padding: 'var(--space-xl)' }}>
                                <div className="table-container">
                                    <table className="table">
                                        <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Date & Time</th>
                                                <th>Song</th>
                                                <th>Amount</th>
                                                <th>Mode</th>
                                                {/* <th>Action</th> */}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedArtistPayments.payments.map((payment, idx) => (
                                                <tr key={idx}>
                                                    <td style={{ fontWeight: '600', color: 'rgba(255, 255, 255, 0.5)' }}>
                                                        {idx + 1}
                                                    </td>
                                                    <td>
                                                        <div>
                                                            {new Date(payment.paidAt).toLocaleDateString('en-IN')}
                                                        </div>
                                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.5)' }}>
                                                            {new Date(payment.paidAt).toLocaleTimeString('en-IN', {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                            <Music size={14} />
                                                            {payment.songTitle || 'N/A'}
                                                        </div>
                                                    </td>
                                                    <td className="amount">₹{payment.amount.toLocaleString()}</td>
                                                    <td>
                                                        <span className="badge badge-info">
                                                            {payment.paymentMode || 'Bank Transfer'}
                                                        </span>
                                                    </td>
                                                    {/* <td>
                                                        <button
                                                            className="btn btn-sm"
                                                            onClick={() => {
                                                                setReturnToArtistModal(true);
                                                                setShowArtistPaymentsModal(false);
                                                                handleViewPaymentDetails(payment);
                                                            }}
                                                            style={{
                                                                background: 'rgba(168, 85, 247, 0.2)',
                                                                border: '1px solid rgba(168, 85, 247, 0.5)',
                                                                color: '#A855F7',
                                                                padding: '0.5rem 1rem',
                                                                fontSize: '0.875rem'
                                                            }}
                                                        >
                                                            <Eye size={16} style={{ marginRight: '0.5rem' }} />
                                                            View
                                                        </button>
                                                    </td> */}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn btn-ghost"
                                onClick={() => setShowArtistPaymentsModal(false)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Details Modal */}
            {showPaymentDetailsModal && selectedPaymentDetails && (
                <div className="modal-overlay" onClick={() => {
                    if (returnToArtistModal) {
                        setShowPaymentDetailsModal(false);
                        setReturnToArtistModal(false);
                        setShowArtistPaymentsModal(true);
                    } else {
                        setShowPaymentDetailsModal(false);
                    }
                }}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
                        <div className="modal-header">
                            <h2>Payment Details</h2>
                            <button
                                className="modal-close"
                                onClick={() => {
                                    if (returnToArtistModal) {
                                        setShowPaymentDetailsModal(false);
                                        setReturnToArtistModal(false);
                                        setShowArtistPaymentsModal(true);
                                    } else {
                                        setShowPaymentDetailsModal(false);
                                    }
                                }}
                                title="Close"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="modal-body" style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(2, 1fr)',
                            gap: 'var(--space-lg)'
                        }}>
                            <div className="detail-group">
                                <label className="detail-label">Artist Name</label>
                                <div className="detail-value">{selectedPaymentDetails.artistName}</div>
                            </div>

                            <div className="detail-group">
                                <label className="detail-label">Artist Email</label>
                                <div className="detail-value">{selectedPaymentDetails.artistEmail}</div>
                            </div>

                            <div className="detail-group">
                                <label className="detail-label">Song Title</label>
                                <div className="detail-value">{selectedPaymentDetails.songTitle || 'N/A'}</div>
                            </div>

                            <div className="detail-group">
                                <label className="detail-label">Amount Paid</label>
                                <div className="detail-value" style={{ fontSize: '1.5rem', fontWeight: '700', color: '#10B981' }}>
                                    ₹{selectedPaymentDetails.amount?.toLocaleString()}
                                </div>
                            </div>

                            {selectedPaymentDetails.requestedAmount && selectedPaymentDetails.requestedAmount !== selectedPaymentDetails.amount && (
                                <div className="detail-group">
                                    <label className="detail-label">Requested Amount</label>
                                    <div className="detail-value">₹{selectedPaymentDetails.requestedAmount.toLocaleString()}</div>
                                </div>
                            )}

                            <div className="detail-group">
                                <label className="detail-label">Payment Mode</label>
                                <div className="detail-value">
                                    <span className="badge badge-info">
                                        {selectedPaymentDetails.paymentMode || 'Bank Transfer'}
                                    </span>
                                </div>
                            </div>

                            <div className="detail-group">
                                <label className="detail-label">Payment Date</label>
                                <div className="detail-value">
                                    {new Date(selectedPaymentDetails.paidAt).toLocaleDateString('en-IN', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </div>
                            </div>

                            <div className="detail-group">
                                <label className="detail-label">Payment Time</label>
                                <div className="detail-value">
                                    {new Date(selectedPaymentDetails.paidAt).toLocaleTimeString('en-IN')}
                                </div>
                            </div>

                            {selectedPaymentDetails.requestedAt && (
                                <div className="detail-group">
                                    <label className="detail-label">Request Date</label>
                                    <div className="detail-value">
                                        {new Date(selectedPaymentDetails.requestedAt).toLocaleDateString('en-IN')}
                                    </div>
                                </div>
                            )}

                            {selectedPaymentDetails.paymentNote && (
                                <div className="detail-group">
                                    <label className="detail-label">Payment Note</label>
                                    <div className="detail-value" style={{
                                        padding: '0.75rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        borderRadius: 'var(--radius-md)',
                                        fontStyle: 'italic'
                                    }}>
                                        {selectedPaymentDetails.paymentNote}
                                    </div>
                                </div>
                            )}

                            {selectedPaymentDetails.note && selectedPaymentDetails.note !== selectedPaymentDetails.paymentNote && (
                                <div className="detail-group">
                                    <label className="detail-label">Additional Note</label>
                                    <div className="detail-value" style={{
                                        padding: '0.75rem',
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        borderRadius: 'var(--radius-md)',
                                        fontStyle: 'italic'
                                    }}>
                                        {selectedPaymentDetails.note}
                                    </div>
                                </div>
                            )}

                            <div className="detail-group">
                                <label className="detail-label">Status</label>
                                <div className="detail-value">
                                    <span className="badge badge-success">Paid</span>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            {returnToArtistModal ? (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => {
                                        setShowPaymentDetailsModal(false);
                                        setReturnToArtistModal(false);
                                        setShowArtistPaymentsModal(true);
                                    }}
                                >
                                    ← Back to All Payments
                                </button>
                            ) : (
                                <button
                                    className="btn btn-ghost"
                                    onClick={() => setShowPaymentDetailsModal(false)}
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <ToastContainer toasts={toasts} onClose={removeToast} />

            <style>{`
                /* Table Container - Left Alignment */
                .table-container {
                    width: 100%;
                    max-width: 100%;
                    margin: 0 auto;
                }

                .table {
                    width: 100%;
                    margin: 0 auto;
                }

                .table th,
                .table td {
                    text-align: left;
                }

                /* First column (names/titles) - left aligned */
                .table th:first-child,
                .table td:first-child {
                    text-align: left;
                }

                /* Last column (actions) - left */
                .table th:last-child,
                .table td:last-child {
                    text-align: left;
                }

                .stats-grid-horizontal {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                    max-width: 1200px;
                    margin-left: auto;
                    margin-right: auto;
                }

                .stat-card-horizontal {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    padding: 1.25rem 1.5rem;
                    gap: 0.5rem;
                    position: relative;
                    transition: all 0.3s ease;
                }

                .stat-card-horizontal.active {
                    border: 2px solid rgba(212, 76, 187, 0.5);
                    box-shadow: 0 8px 32px rgba(212, 76, 187, 0.2);
                }

                .card-expand-icon {
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    color: rgba(255, 255, 255, 0.5);
                }

                .clickable {
                    cursor: pointer;
                }

                .clickable:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
                    transition: all 0.2s ease;
                }

                .icon-circle {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 0.75rem;
                }

                .icon-circle.green {
                    background: rgba(16, 185, 129, 0.2);
                    color: #10B981;
                }

                .icon-circle.orange {
                    background: rgba(251, 146, 60, 0.2);
                    color: #FB923C;
                }

                .icon-circle.blue {
                    background: rgba(59, 130, 246, 0.2);
                    color: #3B82F6;
                }

                .icon-circle.purple {
                    background: rgba(168, 85, 247, 0.2);
                    color: #A855F7;
                }

                .icon-circle.pink {
                    background: rgba(236, 72, 153, 0.2);
                    color: #EC4899;
                }

                .stat-amount {
                    font-size: 2rem;
                    font-weight: 700;
                    line-height: 1;
                    margin: 0;
                }

                .stat-amount.green {
                    color: #10B981;
                }

                .stat-amount.orange {
                    color: #FB923C;
                }

                .stat-amount.blue {
                    color: #3B82F6;
                }

                .stat-amount.purple {
                    color: #A855F7;
                }

                .stat-amount.pink {
                    color: #EC4899;
                }

                .stat-label-new {
                    font-size: 0.75rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: rgba(255, 255, 255, 0.5);
                    margin: 0;
                }

                .stat-sublabel {
                    font-size: 0.7rem;
                    font-weight: 500;
                    color: rgba(255, 255, 255, 0.4);
                    margin-top: 0.25rem;
                }

                .card-details {
                    margin-top: 0;
                    padding: 2rem;
                    animation: slideDown 0.3s ease-out;
                }

                .card-details h3 {
                    margin: 0 0 1.5rem 0;
                    font-size: 1.25rem;
                    color: white;
                }

                @keyframes slideDown {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @media (max-width: 1400px) {
                    .stats-grid-horizontal {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }

                @media (max-width: 768px) {
                    .stats-grid-horizontal {
                        grid-template-columns: 1fr;
                    }
                    
                    .stat-amount {
                        font-size: 1.75rem;
                    }
                }

                .artist-info {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }

                .artist-name {
                    font-weight: 600;
                    color: white;
                }

                .artist-email {
                    font-size: 0.875rem;
                    color: rgba(255, 255, 255, 0.6);
                }

                .amount {
                    font-weight: 600;
                    color: #10B981;
                }

                /* New Modal Styles */
                .payment-modal {
                    max-width: 600px;
                    width: 90%;
                }

                .modal-header-new {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }

                .modal-header-new h2 {
                    margin: 0;
                    font-size: 1.5rem;
                    font-weight: 700;
                    color: white;
                }

                .modal-close-btn {
                    background: transparent;
                    border: none;
                    color: rgba(255, 255, 255, 0.6);
                    cursor: pointer;
                    padding: 0.5rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px;
                    transition: all 0.2s;
                }

                .modal-close-btn:hover {
                    background: rgba(255, 255, 255, 0.1);
                    color: white;
                }

                .modal-body-new {
                    padding: 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .form-group-new {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }

                .form-label-new {
                    font-size: 0.75rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: rgba(255, 255, 255, 0.6);
                }

                .form-input-new {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    padding: 0.75rem 1rem;
                    color: white;
                    font-size: 1rem;
                    transition: all 0.2s;
                }

                .form-input-new:focus {
                    outline: none;
                    border-color: rgba(212, 76, 187, 0.5);
                    background: rgba(255, 255, 255, 0.08);
                }

                .form-input-new:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .form-input-new::placeholder {
                    color: rgba(255, 255, 255, 0.4);
                }

                textarea.form-input-new {
                    resize: vertical;
                    min-height: 80px;
                }

                select.form-input-new {
                    cursor: pointer;
                }

                .modal-footer-new {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem 2rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    gap: 1rem;
                }

                .btn-back {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    background: rgba(59, 130, 246, 0.2);
                    border: 1px solid rgba(59, 130, 246, 0.4);
                    color: #3B82F6;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-back:hover {
                    background: rgba(59, 130, 246, 0.3);
                    transform: translateY(-1px);
                }

                .btn-submit {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    background: rgba(168, 85, 247, 0.2);
                    border: 1px solid rgba(168, 85, 247, 0.4);
                    color: #A855F7;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-submit:hover {
                    background: rgba(168, 85, 247, 0.3);
                    transform: translateY(-1px);
                }

                /* Payment Mode Button Options */
                .payment-mode-options {
                    display: grid !important;
                    grid-template-columns: repeat(2, 1fr) !important;
                    gap: 0.75rem;
                    margin-bottom: 0.5rem;
                    width: 100%;
                }

                .payment-mode-btn {
                    padding: 0.75rem 1rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 2px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 0.875rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                    text-align: center;
                    white-space: nowrap;
                    width: 100%;
                }

                .payment-mode-btn:hover {
                    background: rgba(255, 255, 255, 0.08);
                    border-color: rgba(168, 85, 247, 0.3);
                    color: rgba(255, 255, 255, 0.9);
                }

                .payment-mode-btn.active {
                    background: rgba(168, 85, 247, 0.2);
                    border-color: #A855F7;
                    color: #A855F7;
                }

                /* Modal Styles */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    padding: var(--space-lg);
                    animation: fadeIn 0.2s ease-out;
                }

                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                @keyframes slideUp {
                    from {
                        transform: translateY(30px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }

                .modal-content {
                    background: rgba(30, 30, 45, 0.95);
                    border: 1px solid rgba(255, 255, 255, 0.15);
                    border-radius: var(--radius-xl);
                    width: 100%;
                    max-width: 600px;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                    animation: slideUp 0.3s ease-out;
                }

                .modal-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: var(--space-xl);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }

                .modal-header h2 {
                    margin: 0;
                    font-size: 1.5rem;
                    font-weight: 600;
                    color: var(--color-text-primary);
                }

                .modal-close {
                    padding: 0.5rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: var(--radius-md);
                    color: var(--color-text-secondary);
                    cursor: pointer;
                    transition: all var(--transition-base);
                }

                .modal-close:hover {
                    background: rgba(255, 255, 255, 0.1);
                    color: var(--color-text-primary);
                }

                .modal-body {
                    padding: var(--space-xl);
                }

                .detail-group {
                    margin-bottom: var(--space-lg);
                }

                .detail-group:last-child {
                    margin-bottom: 0;
                }

                .detail-label {
                    display: block;
                    margin-bottom: var(--space-sm);
                    font-size: 0.75rem;
                    font-weight: 600;
                    color: var(--color-text-tertiary);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .detail-value {
                    font-size: 1rem;
                    color: var(--color-text-primary);
                    font-weight: 500;
                }

                .modal-footer {
                    padding: var(--space-xl);
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    display: flex;
                    justify-content: flex-end;
                    gap: var(--space-md);
                }

                /* Mobile responsiveness */
                @media (max-width: 480px) {
                    .payment-mode-options {
                        grid-template-columns: 1fr !important;
                    }
                }

                /* Inline Payment Form Container */
                .payment-form-container {
                    margin-top: 2rem;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    overflow: hidden;
                    animation: slideDown 0.3s ease-out;
                }

                .payment-form-header {
                    padding: 1.5rem 2rem;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }

                .payment-form-header h3 {
                    margin: 0;
                    font-size: 1.25rem;
                    color: white;
                    font-weight: 600;
                }

                .payment-form-body {
                    padding: 2rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }

                .payment-form-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1.5rem 2rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    gap: 1rem;
                }

                /* Payment Confirmation Modal Styles */
                .payment-details {
                    background: rgba(255, 255, 255, 0.03);
                    padding: 1rem;
                    border-radius: 8px;
                    margin-bottom: 1rem;
                }

                .detail-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.5rem 0;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                }

                .detail-row:last-child {
                    border-bottom: none;
                }

                .detail-row .label {
                    color: rgba(255, 255, 255, 0.7);
                    font-size: 0.875rem;
                }

                .detail-row .value {
                    color: white;
                    font-weight: 500;
                }

                .requested-amount {
                    color: #fbbf24;
                    font-size: 1.125rem;
                    font-weight: 600;
                }

                .form-divider {
                    height: 1px;
                    background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.2), transparent);
                    margin: 1.5rem 0;
                }

                .amount-difference {
                    display: block;
                    margin-top: 0.5rem;
                    color: #fbbf24;
                    font-size: 0.875rem;
                    font-weight: 500;
                }

                .form-select {
                    width: 100%;
                    padding: 0.75rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    color: white;
                    font-size: 1rem;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .form-select:focus {
                    outline: none;
                    border-color: var(--color-primary);
                    background: rgba(255, 255, 255, 0.08);
                }

                .form-select option {
                    background: #1a0b2e;
                    color: white;
                }

                .form-textarea {
                    width: 100%;
                    padding: 0.75rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 8px;
                    color: white;
                    font-size: 1rem;
                    font-family: inherit;
                    resize: vertical;
                    min-height: 80px;
                    transition: all 0.3s;
                }

                .form-textarea:focus {
                    outline: none;
                    border-color: var(--color-primary);
                    background: rgba(255, 255, 255, 0.08);
                }

                .form-textarea::placeholder {
                    color: rgba(255, 255, 255, 0.4);
                }

                /* Modal Styling */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0, 0, 0, 0.75);
                    backdrop-filter: blur(8px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    animation: fadeIn 0.2s ease-out;
                }

                .modal-content {
                    background: linear-gradient(135deg, rgba(26, 11, 46, 0.98) 0%, rgba(22, 33, 62, 0.98) 100%);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 16px;
                    width: 90%;
                    max-width: 600px;
                    max-height: 90vh;
                    overflow-y: auto;
                    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                    animation: slideUp 0.3s ease-out;
                }

                .modal-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 2rem;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                }

                .modal-header h2 {
                    margin: 0;
                    font-size: 1.5rem;
                    color: white;
                }

                .modal-close {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    color: white;
                    font-size: 1.5rem;
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .modal-close:hover {
                    background: rgba(239, 68, 68, 0.2);
                    border-color: #EF4444;
                    color: #EF4444;
                }

                .modal-body {
                    padding: 2rem;
                }

                .payment-details {
                    background: rgba(255, 255, 255, 0.03);
                    border-radius: 12px;
                    padding: 1.5rem;
                    margin-bottom: 1.5rem;
                }

                .detail-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                }

                .detail-row:last-child {
                    border-bottom: none;
                }

                .detail-row .label {
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 0.875rem;
                }

                .detail-row .value {
                    color: white;
                    font-weight: 600;
                }

                .detail-row .requested-amount {
                    color: #A855F7;
                    font-size: 1.125rem;
                }

                .form-divider {
                    height: 1px;
                    background: rgba(255, 255, 255, 0.1);
                    margin: 1.5rem 0;
                }

                .form-group {
                    margin-bottom: 1.5rem;
                }

                .form-label {
                    display: block;
                    margin-bottom: 0.5rem;
                    color: rgba(255, 255, 255, 0.8);
                    font-size: 0.875rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .form-input {
                    width: 100%;
                    padding: 0.75rem 1rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    color: white;
                    font-size: 1rem;
                }

                .form-input:focus {
                    outline: none;
                    border-color: #A855F7;
                    background: rgba(255, 255, 255, 0.08);
                }

                .amount-difference {
                    display: block;
                    margin-top: 0.5rem;
                    font-size: 0.75rem;
                    color: rgba(168, 85, 247, 0.8);
                }

                .modal-footer {
                    display: flex;
                    gap: 1rem;
                    padding: 1.5rem 2rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                    justify-content: flex-end;
                }

                .btn-cancel {
                    padding: 0.75rem 1.5rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    color: white;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-cancel:hover {
                    background: rgba(255, 255, 255, 0.1);
                }

                .btn-success {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    background: rgba(34, 197, 94, 0.2);
                    border: 1px solid rgba(34, 197, 94, 0.4);
                    color: #22C55E;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .btn-success:hover {
                    background: rgba(34, 197, 94, 0.3);
                    transform: translateY(-1px);
                }

                @keyframes fadeIn {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }

                @keyframes slideUp {
                    from {
                        transform: translateY(30px);
                        opacity: 0;
                    }
                    to {
                        transform: translateY(0);
                        opacity: 1;
                    }
                }

                /* Revenue Stats Styles */
                .revenue-stats-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }

                .revenue-stat-card {
                    padding: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 1.25rem;
                    transition: all 0.3s ease;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .revenue-stat-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 32px rgba(139, 92, 246, 0.2);
                }

                .revenue-icon {
                    width: 60px;
                    height: 60px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }

                .revenue-icon.green {
                    background: rgba(16, 185, 129, 0.15);
                    color: #10B981;
                }

                .revenue-icon.orange {
                    background: rgba(251, 146, 60, 0.15);
                    color: #FB923C;
                }

                .revenue-icon.purple {
                    background: rgba(168, 85, 247, 0.15);
                    color: #A855F7;
                }

                .revenue-content {
                    flex: 1;
                }

                .revenue-value {
                    font-size: 2rem;
                    font-weight: 700;
                    color: white;
                    line-height: 1;
                    margin-bottom: 0.5rem;
                }

                .revenue-label {
                    font-size: 0.75rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    color: rgba(255, 255, 255, 0.5);
                }

                @media (max-width: 1200px) {
                    .revenue-stats-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }

                @media (max-width: 768px) {
                    .revenue-stats-grid {
                        grid-template-columns: 1fr;
                    }

                    .revenue-value {
                        font-size: 1.5rem;
                    }
                }

                /* Search Section Styles */
                .search-section {
                    padding: 1.5rem;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }

                .search-container {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }

                .search-input-wrapper {
                    position: relative;
                    display: flex;
                    align-items: center;
                }

                .search-icon {
                    position: absolute;
                    left: 1rem;
                    color: rgba(255, 255, 255, 0.5);
                    pointer-events: none;
                }

                .search-input {
                    width: 100%;
                    padding: 0.875rem 3rem 0.875rem 3rem;
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 12px;
                    color: white;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                }

                .search-input:focus {
                    outline: none;
                    border-color: rgba(168, 85, 247, 0.5);
                    background: rgba(255, 255, 255, 0.08);
                    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
                }

                .search-input::placeholder {
                    color: rgba(255, 255, 255, 0.4);
                }

                .clear-search-btn {
                    position: absolute;
                    right: 1rem;
                    background: rgba(239, 68, 68, 0.2);
                    border: 1px solid rgba(239, 68, 68, 0.3);
                    color: #EF4444;
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .clear-search-btn:hover {
                    background: rgba(239, 68, 68, 0.3);
                    transform: scale(1.1);
                }

                .search-info {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 0.5rem;
                }

                .search-results-count {
                    font-size: 0.875rem;
                    color: rgba(168, 85, 247, 0.9);
                    font-weight: 600;
                }

                .search-results-section {
                    margin-top: 1.5rem;
                    padding-top: 1.5rem;
                    border-top: 1px solid rgba(255, 255, 255, 0.1);
                }

                .no-results {
                    text-align: center;
                    padding: 3rem 1rem;
                    color: rgba(255, 255, 255, 0.5);
                }

                .no-results p {
                    margin: 0;
                    font-size: 1rem;
                }

                /* ===== MOBILE TABLE TO CARD CONVERSION ===== */
                @media (max-width: 768px) {
                    /* Force dashboard width */
                    :global(.dashboard-main) {
                        padding: var(--space-md) !important;
                        width: 100% !important;
                        max-width: 100vw !important;
                        overflow-x: hidden !important;
                    }

                    /* Table to card conversion */
                    :global(.table-container) {
                        width: 100% !important;
                        overflow: visible !important;
                        padding: var(--space-sm) 0 !important;
                    }

                    :global(.table) thead {
                        display: none !important;
                    }

                    :global(.table),
                    :global(.table) tbody {
                        display: block !important;
                        width: 100% !important;
                    }

                    /* Premium card design */
                    :global(.table) tbody tr {
                        display: block !important;
                        background: linear-gradient(135deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.04)) !important;
                        border: 1px solid rgba(168, 85, 247, 0.2) !important;
                        border-radius: 16px !important;
                        padding: var(--space-lg) !important;
                        margin-bottom: var(--space-lg) !important;
                        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3) !important;
                        transition: all 0.3s ease !important;
                        width: 100% !important;
                        box-sizing: border-box !important;
                    }

                    :global(.table) tbody tr:hover {
                        transform: translateY(-2px) !important;
                        box-shadow: 0 8px 24px rgba(168, 85, 247, 0.2) !important;
                        border-color: rgba(168, 85, 247, 0.4) !important;
                    }

                    /* Cell styling */
                    :global(.table) tbody td {
                        display: block !important;
                        padding: 0.75rem 0 !important;
                        border: none !important;
                        text-align: left !important;
                        width: 100% !important;
                        box-sizing: border-box !important;
                        word-wrap: break-word !important;
                        overflow-wrap: break-word !important;
                    }

                    /* Add labels using ::before */
                    :global(.table) tbody td:nth-child(1)::before {
                        content: '📅 Date';
                        display: block;
                        font-weight: 700;
                        color: rgba(168, 85, 247, 0.9);
                        font-size: 0.6875rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 0.5rem;
                        padding-bottom: 0.25rem;
                        border-bottom: 1px solid rgba(168, 85, 247, 0.2);
                    }

                    :global(.table) tbody td:nth-child(2)::before {
                        content: '👤 Artist';
                        display: block;
                        font-weight: 700;
                        color: rgba(168, 85, 247, 0.9);
                        font-size: 0.6875rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 0.5rem;
                        padding-bottom: 0.25rem;
                        border-bottom: 1px solid rgba(168, 85, 247, 0.2);
                    }

                    :global(.table) tbody td:nth-child(3)::before {
                        content: '🎵 Song';
                        display: block;
                        font-weight: 700;
                        color: rgba(168, 85, 247, 0.9);
                        font-size: 0.6875rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 0.5rem;
                        padding-bottom: 0.25rem;
                        border-bottom: 1px solid rgba(168, 85, 247, 0.2);
                    }

                    :global(.table) tbody td:nth-child(4)::before {
                        content: '💰 Amount';
                        display: block;
                        font-weight: 700;
                        color: rgba(168, 85, 247, 0.9);
                        font-size: 0.6875rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 0.5rem;
                        padding-bottom: 0.25rem;
                        border-bottom: 1px solid rgba(168, 85, 247, 0.2);
                    }

                    :global(.table) tbody td:nth-child(5)::before {
                        content: '⚡ Status';
                        display: block;
                        font-weight: 700;
                        color: rgba(168, 85, 247, 0.9);
                        font-size: 0.6875rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 0.5rem;
                        padding-bottom: 0.25rem;
                        border-bottom: 1px solid rgba(168, 85, 247, 0.2);
                    }

                    :global(.table) tbody td:nth-child(6)::before,
                    :global(.table) tbody td:last-child::before {
                        content: '🎯 Action';
                        display: block;
                        font-weight: 700;
                        color: rgba(168, 85, 247, 0.9);
                        font-size: 0.6875rem;
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                        margin-bottom: 0.5rem;
                        padding-bottom: 0.25rem;
                        border-bottom: 1px solid rgba(168, 85, 247, 0.2);
                    }

                    /* First cell (date/title) prominent */
                    :global(.table) tbody td:first-child {
                        font-weight: 600 !important;
                        font-size: 1rem !important;
                        padding-top: 0 !important;
                    }

                    /* Last cell (actions) separated */
                    :global(.table) tbody td:last-child {
                        padding-top: var(--space-md) !important;
                        margin-top: var(--space-md) !important;
                        border-top: 2px solid rgba(168, 85, 247, 0.2) !important;
                        padding-bottom: 0 !important;
                    }

                    /* Artist info */
                    .artist-info {
                        flex-direction: row !important;
                        gap: 0.75rem !important;
                        align-items: center !important;
                    }

                    .artist-name {
                        font-size: 0.9375rem !important;
                    }

                    .artist-email {
                        font-size: 0.8125rem !important;
                    }

                    /* Amount styling */
                    .amount {
                        font-size: 1.125rem !important;
                        font-weight: 700 !important;
                        color: #10B981 !important;
                    }

                    /* Badges */
                    :global(.badge) {
                        padding: 0.5rem 1rem !important;
                        font-size: 0.75rem !important;
                        display: inline-flex !important;
                        align-items: center !important;
                        min-width: 80px !important;
                        justify-content: flex-start !important;
                        align-self: flex-start !important;
                    }

                    /* Buttons */
                    :global(.btn),
                    :global(.btn-sm) {
                        padding: 0.875rem 1.25rem !important;
                        font-size: 0.875rem !important;
                        min-height: 44px !important;
                        width: auto !important;
                        display: inline-flex !important;
                        align-items: center !important;
                        gap: 0.5rem !important;
                    }

                    :global(.btn-success),
                    :global(.btn-primary) {
                        min-width: 120px !important;
                    }

                    /* Stats grid */
                    .stats-grid-horizontal {
                        grid-template-columns: 1fr !important;
                        gap: var(--space-md) !important;
                    }

                    /* Search input */
                    .search-input {
                        padding: 0.75rem 2.5rem 0.75rem 2.5rem !important;
                        font-size: 0.875rem !important;
                    }
                }

                @media (max-width: 768px) {
                    .search-input {
                        padding: 0.75rem 2.5rem 0.75rem 2.5rem;
                        font-size: 0.875rem;
                    }
                }
            `}</style>
            <style>{`
                @media (min-width: 769px) {
                    .mobile-view { display: none; }
                    .desktop-view { display: block; }
                }
                @media (max-width: 768px) {
                    .mobile-view { 
                        display: flex; 
                        flex-direction: column; 
                        gap: 1rem; 
                        width: 100%;
                    }
                    .desktop-view { display: none; }
                    
                    .payment-card-mobile {
                        width: 100%;
                        box-sizing: border-box;
                        padding: 1.25rem;
                        background: rgba(255, 255, 255, 0.03);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 16px;
                        margin: 0 auto;
                    }
                    
                    .payment-card-header {
                        display: flex;
                        justify-content: space-between; /* Changed to space-between to fill width */
                        align-items: center;
                        margin-bottom: 1rem;
                        font-size: 0.875rem;
                        color: rgba(255, 255, 255, 0.6);
                        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                        padding-bottom: 0.5rem;
                    }
                    
                    .payment-date {
                        font-weight: 500;
                        color: var(--color-text-secondary);
                    }
                    
                    .payment-card-body {
                        display: flex;
                        flex-direction: column;
                        gap: 1rem;
                    }
                    
                    .info-row {
                        display: flex;
                        align-items: flex-start;
                        gap: 0.75rem;
                    }
                    
                    .info-row .icon {
                        margin-top: 0.25rem;
                        color: rgba(255, 255, 255, 0.6);
                        flex-shrink: 0;
                    }
                    
                    .info-content {
                        flex: 1;
                        min-width: 0; /* Allow text truncation */
                    }
                    
                    .main-text {
                        font-weight: 600;
                        color: var(--color-text-primary);
                        margin-bottom: 0.25rem;
                        white-space: nowrap;
                        overflow: hidden;
                        text-overflow: ellipsis;
                    }
                    
                    .sub-text {
                        font-size: 0.875rem;
                        color: rgba(255, 255, 255, 0.5);
                        word-break: break-all;
                    }
                    
                    .amount-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-top: 0.5rem;
                        padding-top: 1rem;
                        border-top: 1px solid rgba(255, 255, 255, 0.1);
                    }
                    
                    .amount {
                        font-size: 1.5rem;
                        font-weight: 700;
                        color: var(--color-success);
                    }
                    
                    .payment-card-footer {
                        margin-top: 1rem;
                        text-align: right;
                        font-size: 0.75rem;
                        color: rgba(255, 255, 255, 0.4);
                        font-style: italic;
                    }
                    
                    .no-records {
                        text-align: center;
                        padding: 2rem;
                        color: rgba(255, 255, 255, 0.5);
                        background: rgba(255, 255, 255, 0.03);
                        border-radius: 12px;
                    }
                }
            `}</style>
        </div>
    );
};

export default PaymentRequests;
