import { ref, onValue, update, get, query, orderByChild, equalTo } from 'firebase/database';
import { database } from '../firebase';

/**
 * Get all payment requests in real-time
 * @param {Function} callback - Callback function to receive payment requests
 * @returns {Function} Unsubscribe function
 */
export const getAllPaymentRequests = (callback) => {
    const paymentRequestsRef = ref(database, 'paymentRequests');
    
    const unsubscribe = onValue(paymentRequestsRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            let allRequests = [];
            
            // Loop through each artist's folder
            Object.keys(data).forEach(artistKey => {
                const artistData = data[artistKey];
                
                // If artistData contains payment requests directly
                if (artistData && typeof artistData === 'object') {
                    Object.keys(artistData).forEach(requestKey => {
                        const request = artistData[requestKey];
                        
                        if (request && typeof request === 'object') {
                            // Normalize the data structure
                            allRequests.push({
                                id: `${artistKey}/${requestKey}`, // Compound ID
                                artistKey: artistKey,
                                requestKey: requestKey,
                                ...request,
                                // Ensure we have the correct email field
                                artistEmail: request.artistEmail || artistKey.replace(/_/g, '.').replace(/at/g, '@'),
                                artistName: request.artistName || artistKey.split('_')[0] || 'Unknown Artist',
                                userEmail: request.userEmail || request.artistEmail || artistKey.replace(/_/g, '.').replace(/at/g, '@'),
                                userName: request.userName || request.artistName || artistKey.split('_')[0] || 'Unknown User'
                            });
                        }
                    });
                }
            });
            
            // Sort by date (newest first)
            allRequests.sort((a, b) => {
                const dateA = new Date(a.requestDate || a.requestedAt || a.createdAt || 0);
                const dateB = new Date(b.requestDate || b.requestedAt || b.createdAt || 0);
                return dateB - dateA;
            });
            
            console.log('Fetched payment requests:', allRequests.length);
            callback(allRequests);
        } else {
            console.log('No payment requests found');
            callback([]);
        }
    }, (error) => {
        console.error('Error fetching payment requests:', error);
        callback([]);
    });
    
    return unsubscribe;
};

/**
 * Search for payment requests by artist email
 * @param {string} artistEmail - Artist email to search for
 * @returns {Promise<Object>} Result object with payment requests
 */
export const searchArtistPayments = async (artistEmail) => {
    try {
        // Convert email to Firebase-safe key format
        const artistKey = artistEmail.replace(/[\.@]/g, '_');
        
        console.log('Searching for artist key:', artistKey);
        
        const artistRef = ref(database, `paymentRequests/${artistKey}`);
        const snapshot = await get(artistRef);
        
        if (snapshot.exists()) {
            const artistData = snapshot.val();
            const requests = [];
            
            // Extract all payment requests from this artist
            Object.keys(artistData).forEach(requestKey => {
                const request = artistData[requestKey];
                if (request && typeof request === 'object') {
                    requests.push({
                        id: `${artistKey}/${requestKey}`, // Compound ID
                        artistKey: artistKey,
                        requestKey: requestKey,
                        ...request,
                        // Add normalized fields
                        artistEmail: request.artistEmail || artistEmail,
                        artistName: request.artistName || artistEmail.split('@')[0] || 'Unknown Artist',
                        userEmail: request.userEmail || request.artistEmail || artistEmail,
                        userName: request.userName || request.artistName || artistEmail.split('@')[0] || 'Unknown User'
                    });
                }
            });
            
            console.log(`Found ${requests.length} payment requests for ${artistEmail}`);
            
            return {
                success: true,
                data: requests,
                message: `Found ${requests.length} payment request(s)`
            };
        } else {
            console.log(`No payment requests found for artist: ${artistEmail}`);
            return {
                success: false,
                data: [],
                message: `No payment requests found for ${artistEmail}`
            };
        }
    } catch (error) {
        console.error('Error searching artist payments:', error);
        return {
            success: false,
            data: [],
            message: 'Error searching for artist payments: ' + error.message
        };
    }
};

/**
 * Get payment requests by user email
 * @param {string} email - User email
 * @param {Function} callback - Callback function
 * @returns {Function} Unsubscribe function
 */
export const getPaymentRequestsByUser = (email, callback) => {
    // Convert email to Firebase-safe key format
    const userKey = email.replace(/[\.@]/g, '_');
    
    const userRequestsRef = ref(database, `paymentRequests/${userKey}`);
    
    const unsubscribe = onValue(userRequestsRef, (snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            const requestsArray = Object.keys(data).map(key => ({
                id: `${userKey}/${key}`,
                requestKey: key,
                artistKey: userKey,
                ...data[key],
                userEmail: email,
                artistEmail: data[key].artistEmail || email,
                artistName: data[key].artistName || email.split('@')[0] || 'Unknown Artist'
            }));
            
            // Sort by date (newest first)
            requestsArray.sort((a, b) => {
                const dateA = new Date(a.requestDate || a.requestedAt || a.createdAt || 0);
                const dateB = new Date(b.requestDate || b.requestedAt || b.createdAt || 0);
                return dateB - dateA;
            });
            
            callback(requestsArray);
        } else {
            callback([]);
        }
    }, (error) => {
        console.error('Error fetching user payment requests:', error);
        callback([]);
    });
    
    return unsubscribe;
};

/**
 * Update payment request status
 * @param {string} requestId - Payment request ID (compound: artistKey/requestKey)
 * @param {string} status - New status ('pending', 'paid', 'rejected')
 * @param {Object} paymentDetails - Payment details (optional)
 * @returns {Promise<Object>} Result object
 */
export const updatePaymentStatus = async (requestId, status, paymentDetails = {}) => {
    try {
        // Parse compound ID (artistKey/requestKey)
        const [artistKey, requestKey] = requestId.split('/');
        
        if (!artistKey || !requestKey) {
            return {
                success: false,
                message: 'Invalid payment request ID format'
            };
        }
        
        const requestRef = ref(database, `paymentRequests/${artistKey}/${requestKey}`);
        
        const updateData = {
            status: status,
            updatedAt: new Date().toISOString()
        };
        
        if (status === 'paid') {
            updateData.paidDate = new Date().toISOString();
            updateData.paymentDetails = {
                processedBy: paymentDetails.adminEmail || 'admin',
                transactionId: paymentDetails.transactionId || `TXN-${Date.now()}`,
                paymentMethod: paymentDetails.paymentMethod || 'Bank Transfer',
                processedDate: new Date().toISOString()
            };
            
            // Also update the transactionId at the root level for easy access
            updateData.transactionId = paymentDetails.transactionId || `TXN-${Date.now()}`;
        }
        
        if (status === 'rejected') {
            updateData.rejectedDate = new Date().toISOString();
            updateData.rejectionReason = paymentDetails.reason || 'Not specified';
            updateData.rejectedBy = paymentDetails.adminEmail || 'admin';
        }
        
        await update(requestRef, updateData);
        
        return {
            success: true,
            message: `Payment request marked as ${status} successfully`
        };
    } catch (error) {
        console.error('Error updating payment status:', error);
        return {
            success: false,
            message: error.message
        };
    }
};

/**
 * Get payment request by ID
 * @param {string} requestId - Payment request ID (compound: artistKey/requestKey)
 * @returns {Promise<Object>} Payment request data
 */
export const getPaymentRequestById = async (requestId) => {
    try {
        // Parse compound ID
        const [artistKey, requestKey] = requestId.split('/');
        
        if (!artistKey || !requestKey) {
            return {
                success: false,
                message: 'Invalid payment request ID format'
            };
        }
        
        const requestRef = ref(database, `paymentRequests/${artistKey}/${requestKey}`);
        const snapshot = await get(requestRef);
        
        if (snapshot.exists()) {
            const data = snapshot.val();
            const normalizedData = {
                id: requestId,
                artistKey: artistKey,
                requestKey: requestKey,
                ...data,
                // Normalize email fields
                artistEmail: data.artistEmail || artistKey.replace(/_/g, '.').replace(/at/g, '@'),
                userEmail: data.userEmail || data.artistEmail || artistKey.replace(/_/g, '.').replace(/at/g, '@')
            };
            
            return {
                success: true,
                data: normalizedData
            };
        } else {
            return {
                success: false,
                message: 'Payment request not found'
            };
        }
    } catch (error) {
        console.error('Error fetching payment request:', error);
        return {
            success: false,
            message: error.message
        };
    }
};

/**
 * Get payment statistics
 * @returns {Promise<Object>} Payment statistics
 */
export const getPaymentStatistics = async () => {
    try {
        const paymentRequestsRef = ref(database, 'paymentRequests');
        const snapshot = await get(paymentRequestsRef);
        
        if (snapshot.exists()) {
            const data = snapshot.val();
            let allRequests = [];
            
            // Extract all payment requests from all artists
            Object.keys(data).forEach(artistKey => {
                const artistData = data[artistKey];
                if (artistData && typeof artistData === 'object') {
                    Object.keys(artistData).forEach(requestKey => {
                        const request = artistData[requestKey];
                        if (request && typeof request === 'object') {
                            allRequests.push(request);
                        }
                    });
                }
            });
            
            const stats = {
                total: allRequests.length,
                pending: allRequests.filter(r => r.status === 'pending').length,
                paid: allRequests.filter(r => r.status === 'paid').length,
                rejected: allRequests.filter(r => r.status === 'rejected').length,
                totalAmount: allRequests.reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
                pendingAmount: allRequests
                    .filter(r => r.status === 'pending')
                    .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
                paidAmount: allRequests
                    .filter(r => r.status === 'paid')
                    .reduce((sum, r) => sum + (parseFloat(r.amount) || 0), 0),
                totalArtists: Object.keys(data).length
            };
            
            return {
                success: true,
                data: stats
            };
        } else {
            return {
                success: true,
                data: {
                    total: 0,
                    pending: 0,
                    paid: 0,
                    rejected: 0,
                    totalAmount: 0,
                    pendingAmount: 0,
                    paidAmount: 0,
                    totalArtists: 0
                }
            };
        }
    } catch (error) {
        console.error('Error fetching payment statistics:', error);
        return {
            success: false,
            message: error.message
        };
    }
};

/**
 * Create a new payment request
 * @param {string} artistEmail - Artist email
 * @param {Object} paymentData - Payment request data
 * @returns {Promise<Object>} Result object
 */
export const createPaymentRequest = async (artistEmail, paymentData) => {
    try {
        // Convert email to Firebase-safe key format
        const artistKey = artistEmail.replace(/[\.@]/g, '_');
        const requestKey = `request_${Date.now()}`;
        
        const requestRef = ref(database, `paymentRequests/${artistKey}/${requestKey}`);
        
        const requestData = {
            ...paymentData,
            artistEmail: artistEmail,
            artistName: paymentData.artistName || artistEmail.split('@')[0],
            status: 'pending',
            requestedAt: new Date().toISOString(),
            createdAt: new Date().toISOString()
        };
        
        await update(requestRef, requestData);
        
        return {
            success: true,
            message: 'Payment request created successfully',
            requestId: `${artistKey}/${requestKey}`
        };
    } catch (error) {
        console.error('Error creating payment request:', error);
        return {
            success: false,
            message: error.message
        };
    }
};

/**
 * Search payment requests by song title
 * @param {string} searchTerm - Search term (song title)
 * @returns {Promise<Object>} Result object with payment requests
 */
export const searchBySongTitle = async (searchTerm) => {
    try {
        const paymentRequestsRef = ref(database, 'paymentRequests');
        const snapshot = await get(paymentRequestsRef);
        
        if (snapshot.exists()) {
            const data = snapshot.val();
            let matchingRequests = [];
            
            Object.keys(data).forEach(artistKey => {
                const artistData = data[artistKey];
                if (artistData && typeof artistData === 'object') {
                    Object.keys(artistData).forEach(requestKey => {
                        const request = artistData[requestKey];
                        if (request && typeof request === 'object') {
                            // Case-insensitive search
                            const songTitle = request.songTitle || '';
                            if (songTitle.toLowerCase().includes(searchTerm.toLowerCase())) {
                                matchingRequests.push({
                                    id: `${artistKey}/${requestKey}`,
                                    artistKey: artistKey,
                                    requestKey: requestKey,
                                    ...request,
                                    artistEmail: request.artistEmail || artistKey.replace(/_/g, '.').replace(/at/g, '@')
                                });
                            }
                        }
                    });
                }
            });
            
            return {
                success: true,
                data: matchingRequests,
                message: `Found ${matchingRequests.length} matching payment request(s)`
            };
        } else {
            return {
                success: false,
                data: [],
                message: 'No payment requests found'
            };
        }
    } catch (error) {
        console.error('Error searching by song title:', error);
        return {
            success: false,
            data: [],
            message: error.message
        };
    }
};