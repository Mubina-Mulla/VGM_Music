import { getDatabase, ref, push, set, onValue, update, get } from 'firebase/database';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth } from '../firebase';

const database = getDatabase();
const storage = getStorage();

/**
 * Firebase Realtime Database Structure:
 * 
 * /claims/{claimId}
 *   ├── id: "unique-claim-id"
 *   ├── artistEmail: "artist@example.com"
 *   ├── artistId: "artist_at_example_com"
 *   ├── songTitle: "Song Name"
 *   ├── infringementUrl: "https://..."
 *   ├── description: "Claim description"
 *   ├── proofFileUrl: "https://firebasestorage.../proof.jpg" (optional)
 *   ├── proofFileName: "proof.jpg" (optional)
 *   ├── status: "pending" | "approved" | "rejected"
 *   ├── submittedDate: "2024-02-10T12:00:00.000Z"
 *   ├── adminResponse: "Response text" (optional)
 *   ├── adminEmail: "admin@example.com" (optional)
 *   ├── reviewedDate: "2024-02-15T12:00:00.000Z" (optional)
 *   └── updatedAt: "2024-02-15T12:00:00.000Z"
 */

/**
 * Upload proof file to Firebase Storage
 * @param {File} file - The file to upload
 * @param {string} claimId - The claim ID
 * @returns {Promise<{url: string, fileName: string}>} - Download URL and file name
 */
export const uploadProofFile = async (file, claimId) => {
  try {
    if (!file) return null;

    // Create a storage reference with path: claims/{claimId}/proof_{timestamp}_{filename}
    const timestamp = Date.now();
    const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const fileName = `proof_${timestamp}_${sanitizedFileName}`;
    const fileRef = storageRef(storage, `claims/${claimId}/${fileName}`);

    // Upload the file
    const snapshot = await uploadBytes(fileRef, file);
    
    // Get the download URL
    const downloadURL = await getDownloadURL(snapshot.ref);

    return {
      url: downloadURL,
      fileName: file.name
    };
  } catch (error) {
    console.error('Error uploading proof file:', error);
    throw new Error('Failed to upload proof file: ' + error.message);
  }
};

/**
 * Submit a new copyright claim
 * @param {Object} claimData - The claim data
 * @returns {Promise<{success: boolean, claimId: string, message: string}>}
 */
export const submitClaim = async (claimData) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be authenticated to submit a claim');
    }

    // Generate a new claim ID
    const claimsRef = ref(database, 'claims');
    const newClaimRef = push(claimsRef);
    const claimId = newClaimRef.key;

    // Upload proof file if provided
    let proofFileUrl = null;
    let proofFileName = null;
    if (claimData.proofFile) {
      const uploadResult = await uploadProofFile(claimData.proofFile, claimId);
      if (uploadResult) {
        proofFileUrl = uploadResult.url;
        proofFileName = uploadResult.fileName;
      }
    }

    // Create claim object
    const claim = {
      id: claimId,
      artistEmail: user.email,
      artistId: user.email.replace(/\./g, '_').replace(/@/g, '_at_'),
      songTitle: claimData.songTitle,
      infringementUrl: claimData.infringementUrl,
      description: claimData.description,
      proofFileUrl: proofFileUrl,
      proofFileName: proofFileName,
      status: 'pending',
      submittedDate: new Date().toISOString(),
      adminResponse: null,
      adminEmail: null,
      reviewedDate: null,
      updatedAt: new Date().toISOString()
    };

    // Save to Firebase Realtime Database
    await set(newClaimRef, claim);

    return {
      success: true,
      claimId: claimId,
      message: 'Claim submitted successfully'
    };
  } catch (error) {
    console.error('Error submitting claim:', error);
    return {
      success: false,
      claimId: null,
      message: error.message
    };
  }
};

/**
 * Get claims for a specific artist
 * @param {string} artistEmail - The artist's email
 * @param {function} callback - Callback function to receive real-time updates
 * @returns {function} - Unsubscribe function
 */
export const getClaimsByArtist = (artistEmail, callback) => {
  try {
    const claimsRef = ref(database, 'claims');
    
    // Listen for real-time updates
    const unsubscribe = onValue(claimsRef, (snapshot) => {
      if (snapshot.exists()) {
        const allClaims = snapshot.val();
        
        // Filter claims by artist email (case-insensitive)
        console.log(`Filtering claims for artist: ${artistEmail}`);
        const artistClaims = Object.values(allClaims).filter(
          claim => {
            const match = claim.artistEmail && claim.artistEmail.toLowerCase() === artistEmail.toLowerCase();
            if (!match) {
               // console.log(`Skipping claim ${claim.id}: email ${claim.artistEmail} != ${artistEmail}`);
            }
            return match;
          }
        );
        console.log(`Found ${artistClaims.length} matching claims`);
        
        // Sort by submission date (newest first)
        artistClaims.sort((a, b) => 
          new Date(b.submittedDate) - new Date(a.submittedDate)
        );
        
        callback({ success: true, claims: artistClaims });
      } else {
        callback({ success: true, claims: [] });
      }
    }, (error) => {
      console.error('Error fetching claims:', error);
      callback({ success: false, claims: [], error: error.message });
    });

    // Return unsubscribe function
    return unsubscribe;
  } catch (error) {
    console.error('Error setting up claims listener:', error);
    callback({ success: false, claims: [], error: error.message });
    return () => {};
  }
};

/**
 * Get all claims (for admin dashboard)
 * @param {function} callback - Callback function to receive real-time updates
 * @returns {function} - Unsubscribe function
 */
export const getAllClaims = (callback) => {
  try {
    const claimsRef = ref(database, 'claims');
    
    // Listen for real-time updates
    const unsubscribe = onValue(claimsRef, (snapshot) => {
      if (snapshot.exists()) {
        const allClaims = snapshot.val();
        
        // Convert to array and sort by submission date (newest first)
        const claimsArray = Object.values(allClaims).sort((a, b) => 
          new Date(b.submittedDate) - new Date(a.submittedDate)
        );
        
        callback({ success: true, claims: claimsArray });
      } else {
        callback({ success: true, claims: [] });
      }
    }, (error) => {
      console.error('Error fetching all claims:', error);
      callback({ success: false, claims: [], error: error.message });
    });

    // Return unsubscribe function
    return unsubscribe;
  } catch (error) {
    console.error('Error setting up claims listener:', error);
    callback({ success: false, claims: [], error: error.message });
    return () => {};
  }
};

/**
 * Update claim status (for admin)
 * @param {string} claimId - The claim ID
 * @param {string} status - New status: 'approved' or 'rejected'
 * @param {string} adminResponse - Admin's response message
 * @returns {Promise<{success: boolean, message: string}>}
 */
export const updateClaimStatus = async (claimId, status, adminResponse) => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be authenticated');
    }

    const claimRef = ref(database, `claims/${claimId}`);
    
    // Check if claim exists
    const snapshot = await get(claimRef);
    if (!snapshot.exists()) {
      throw new Error('Claim not found');
    }

    // Update claim
    const updates = {
      status: status,
      adminResponse: adminResponse,
      adminEmail: user.email,
      reviewedDate: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await update(claimRef, updates);

    return {
      success: true,
      message: `Claim ${status} successfully`
    };
  } catch (error) {
    console.error('Error updating claim status:', error);
    return {
      success: false,
      message: error.message
    };
  }
};

/**
 * Get a single claim by ID
 * @param {string} claimId - The claim ID
 * @returns {Promise<{success: boolean, claim: Object}>}
 */
export const getClaimById = async (claimId) => {
  try {
    const claimRef = ref(database, `claims/${claimId}`);
    const snapshot = await get(claimRef);
    
    if (snapshot.exists()) {
      return {
        success: true,
        claim: snapshot.val()
      };
    } else {
      return {
        success: false,
        claim: null,
        message: 'Claim not found'
      };
    }
  } catch (error) {
    console.error('Error fetching claim:', error);
    return {
      success: false,
      claim: null,
      message: error.message
    };
  }
};
