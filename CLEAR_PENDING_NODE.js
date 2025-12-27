/**
 * CLEAR ALL PENDING PAYMENT REQUESTS - NODE.JS VERSION
 * Run this script using: node CLEAR_PENDING_NODE.js
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, remove } from 'firebase/database';

// Your Firebase config (get from src/firebase.js)
const firebaseConfig = {
    // Copy your Firebase config here
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function clearAllPendingRequests() {
    console.log('🗑️ Starting to clear all pending payment requests...\n');

    try {
        const paymentsRef = ref(database, 'paymentRequests');
        const snapshot = await get(paymentsRef);

        if (!snapshot.exists()) {
            console.log('ℹ️ No payment requests found in database');
            return;
        }

        let totalCount = 0;
        let pendingCount = 0;
        let deletedCount = 0;

        console.log('📊 Scanning database...\n');

        // First, count everything
        snapshot.forEach(artistChild => {
            const artistEmailKey = artistChild.key;
            artistChild.forEach(songChild => {
                totalCount++;
                const request = songChild.val();
                if (request.status === 'pending') {
                    pendingCount++;
                    console.log(`📌 Found pending request:`);
                    console.log(`   Artist: ${request.artistName || artistEmailKey}`);
                    console.log(`   Song: ${request.songTitle || songChild.key}`);
                    console.log(`   Amount: ₹${request.amount}`);
                    console.log('');
                }
            });
        });

        console.log(`\n📊 Summary:`);
        console.log(`   Total requests: ${totalCount}`);
        console.log(`   Pending requests: ${pendingCount}`);
        console.log(`   Paid/Other requests: ${totalCount - pendingCount}`);
        console.log('');

        if (pendingCount === 0) {
            console.log('✅ No pending requests to delete!');
            process.exit(0);
            return;
        }

        console.log(`⚠️  About to delete ${pendingCount} pending requests...`);
        console.log('⏳ Deleting...\n');

        // Now delete
        for (const [artistEmailKey, artistData] of Object.entries(snapshot.val())) {
            for (const [songKey, request] of Object.entries(artistData)) {
                if (request.status === 'pending') {
                    const requestRef = ref(database, `paymentRequests/${artistEmailKey}/${songKey}`);
                    try {
                        await remove(requestRef);
                        deletedCount++;
                        console.log(`✅ Deleted ${deletedCount}/${pendingCount}: ${artistEmailKey}/${songKey}`);
                    } catch (error) {
                        console.error(`❌ Failed to delete ${artistEmailKey}/${songKey}:`, error.message);
                    }
                }
            }
        }

        console.log(`\n🎉 Successfully deleted ${deletedCount} out of ${pendingCount} pending requests!`);

        if (deletedCount < pendingCount) {
            console.log(`⚠️  ${pendingCount - deletedCount} requests failed to delete`);
        }

        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

// Run the function
clearAllPendingRequests();
