/**
 * Database Migration Script
 * Migrates from old structure to new structure
 * 
 * OLD STRUCTURE:
 * - admin/{uid}
 * - artist/{emailKey}
 * - songs/{songId}
 * - paymentRequests/{emailKey}/{songKey}
 * - paymentHistory/{paymentId}
 * 
 * NEW STRUCTURE:
 * - admin/{emailKey}
 * - artists/{emailKey}
 * - artistProfiles/{emailKey}
 * - songs/{emailKey}/{songName}
 * - payments/paymentRequests/{emailKey}/{requestId}
 * - payments/paymentHistory/{emailKey}/{paymentId}
 * - payments/adminPayments/{emailKey}/{songName}/{paymentId}
 * - claims/{claimId}
 * - inquiryCall/{emailKey}
 */

import { database } from '../firebase';
import { ref, get, set, remove } from 'firebase/database';

export const migrateDatabase = async () => {
    console.log('🚀 Starting database migration...');

    try {
        // Step 1: Migrate Artists
        console.log('📦 Step 1: Migrating artists...');
        await migrateArtists();

        // Step 2: Migrate Songs
        console.log('📦 Step 2: Migrating songs...');
        await migrateSongs();

        // Step 3: Migrate Payments
        console.log('📦 Step 3: Migrating payments...');
        await migratePayments();

        // Step 4: Migrate Inquiries
        console.log('📦 Step 4: Migrating inquiries...');
        await migrateInquiries();

        console.log('✅ Migration completed successfully!');
        return { success: true, message: 'Migration completed' };
    } catch (error) {
        console.error('❌ Migration failed:', error);
        return { success: false, error: error.message };
    }
};

const migrateArtists = async () => {
    try {
        // Get old artist data
        const oldArtistRef = ref(database, 'artist');
        const snapshot = await get(oldArtistRef);

        if (!snapshot.exists()) {
            console.log('No artists to migrate');
            return;
        }

        const artists = snapshot.val();

        for (const [emailKey, artistData] of Object.entries(artists)) {
            console.log(`Migrating artist: ${emailKey}`);

            // Separate basic info and profile info
            const basicInfo = {
                uid: artistData.uid,
                email: artistData.email,
                name: artistData.name,
                phone: artistData.phone || '',
                role: 'artist',
                profileCompleted: artistData.profileCompleted || false,
                createdFromInquiry: artistData.assignedFrom === 'inquiry' || false,
                createdAt: artistData.createdAt || new Date().toISOString()
            };

            const profileInfo = {
                pan: artistData.pan || '',
                aadhar: artistData.aadhar || '',
                bank: {
                    accountNumber: artistData.bankAccount || '',
                    ifsc: artistData.ifsc || '',
                    bankName: artistData.bankName || '',
                    holderName: artistData.accountHolderName || ''
                },
                address: artistData.address || '',
                updatedAt: artistData.updatedAt || new Date().toISOString()
            };

            // Write to new structure
            await set(ref(database, `artists/${emailKey}`), basicInfo);
            await set(ref(database, `artistProfiles/${emailKey}`), profileInfo);

            console.log(`✅ Migrated artist: ${emailKey}`);
        }

        console.log('✅ Artists migration completed');
    } catch (error) {
        console.error('Error migrating artists:', error);
        throw error;
    }
};

const migrateSongs = async () => {
    try {
        const oldSongsRef = ref(database, 'songs');
        const snapshot = await get(oldSongsRef);

        if (!snapshot.exists()) {
            console.log('No songs to migrate');
            return;
        }

        const songs = snapshot.val();

        for (const [songId, songData] of Object.entries(songs)) {
            if (!songData.artistEmail) {
                console.log(`Skipping song ${songId} - no artist email`);
                continue;
            }

            const emailKey = songData.artistEmail.replace(/\./g, '_');
            const songName = songData.title?.replace(/[.#$[\]]/g, '_') || songId;

            const newSongData = {
                songId: songId,
                title: songData.title,
                songUrl: songData.audioUrl || songData.songUrl,
                coverImage: songData.coverImageURL || songData.coverImage,
                status: songData.status || 'pending',
                uploadedAt: songData.submittedAt || songData.uploadedAt || new Date().toISOString(),
                // Keep other fields
                ...songData
            };

            await set(ref(database, `songs/${emailKey}/${songName}`), newSongData);
            console.log(`✅ Migrated song: ${emailKey}/${songName}`);
        }

        console.log('✅ Songs migration completed');
    } catch (error) {
        console.error('Error migrating songs:', error);
        throw error;
    }
};

const migratePayments = async () => {
    try {
        // Migrate payment requests
        const oldRequestsRef = ref(database, 'paymentRequests');
        const requestsSnapshot = await get(oldRequestsRef);

        if (requestsSnapshot.exists()) {
            const requests = requestsSnapshot.val();

            for (const [emailKey, songs] of Object.entries(requests)) {
                for (const [songKey, requestData] of Object.entries(songs)) {
                    const requestId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

                    const newRequestData = {
                        amount: requestData.amount,
                        status: requestData.status || 'pending',
                        requestedAt: requestData.requestedAt || new Date().toISOString(),
                        songTitle: requestData.songTitle,
                        // Keep other fields
                        ...requestData
                    };

                    await set(ref(database, `payments/paymentRequests/${emailKey}/${requestId}`), newRequestData);
                }
            }
        }

        // Migrate payment history
        const oldHistoryRef = ref(database, 'paymentHistory');
        const historySnapshot = await get(oldHistoryRef);

        if (historySnapshot.exists()) {
            const history = historySnapshot.val();

            for (const [paymentId, paymentData] of Object.entries(history)) {
                if (!paymentData.artistEmail) continue;

                const emailKey = paymentData.artistEmail.replace(/\./g, '_');
                const songName = paymentData.songTitle?.replace(/[.#$[\]]/g, '_') || 'unknown';

                const newPaymentData = {
                    amount: paymentData.amount,
                    songName: paymentData.songTitle,
                    status: paymentData.status || 'paid',
                    paidAt: paymentData.paidAt || new Date().toISOString(),
                    remark: paymentData.note || '',
                    // Keep other fields
                    ...paymentData
                };

                // Store in both paymentHistory and adminPayments
                await set(ref(database, `payments/paymentHistory/${emailKey}/${paymentId}`), newPaymentData);
                await set(ref(database, `payments/adminPayments/${emailKey}/${songName}/${paymentId}`), newPaymentData);
            }
        }

        console.log('✅ Payments migration completed');
    } catch (error) {
        console.error('Error migrating payments:', error);
        throw error;
    }
};

const migrateInquiries = async () => {
    try {
        const oldInquiriesRef = ref(database, 'inquiryCall');
        const snapshot = await get(oldInquiriesRef);

        if (!snapshot.exists()) {
            console.log('No inquiries to migrate');
            return;
        }

        const inquiries = snapshot.val();

        for (const [inquiryId, inquiryData] of Object.entries(inquiries)) {
            if (!inquiryData.email) {
                console.log(`Skipping inquiry ${inquiryId} - no email`);
                continue;
            }

            const emailKey = inquiryData.email.replace(/\./g, '_').replace(/@/g, '_at_');

            const newInquiryData = {
                fullName: inquiryData.fullName,
                email: inquiryData.email,
                phone: inquiryData.phone || '',
                message: inquiryData.message || '',
                status: inquiryData.status || 'new',
                createdAt: inquiryData.createdAt || new Date().toISOString()
            };

            await set(ref(database, `inquiryCall/${emailKey}`), newInquiryData);
            console.log(`✅ Migrated inquiry: ${emailKey}`);
        }

        console.log('✅ Inquiries migration completed');
    } catch (error) {
        console.error('Error migrating inquiries:', error);
        throw error;
    }
};

// Helper function to backup old data before migration
export const backupOldData = async () => {
    console.log('💾 Creating backup of old data...');

    try {
        const collections = ['artist', 'songs', 'paymentRequests', 'paymentHistory', 'inquiryCall'];
        const backup = {};

        for (const collection of collections) {
            const collectionRef = ref(database, collection);
            const snapshot = await get(collectionRef);

            if (snapshot.exists()) {
                backup[collection] = snapshot.val();
            }
        }

        // Store backup with timestamp
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        await set(ref(database, `_backups/backup_${timestamp}`), backup);

        console.log('✅ Backup created successfully');
        return { success: true, timestamp };
    } catch (error) {
        console.error('❌ Backup failed:', error);
        return { success: false, error: error.message };
    }
};
