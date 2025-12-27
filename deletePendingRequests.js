/**
 * DIRECT DELETE ALL PENDING PAYMENT REQUESTS
 * This script will delete ALL pending payment requests from Firebase
 * Usage: node deletePendingRequests.js
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, remove } from 'firebase/database';

// Firebase configuration (without analytics for Node.js)
const firebaseConfig = {
    apiKey: "AIzaSyAwIA8VVkaL8ETaysHDpwyEBRwgaOSeYuM",
    authDomain: "vgmmusicproject2.firebaseapp.com",
    databaseURL: "https://vgmmusicproject2-default-rtdb.firebaseio.com",
    projectId: "vgmmusicproject2",
    storageBucket: "vgmmusicproject2.firebasestorage.app",
    messagingSenderId: "360524745182",
    appId: "1:360524745182:web:10007fa173b281b2fd354f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function deletePendingRequests() {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🗑️  DELETE ALL PENDING PAYMENT REQUESTS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    try {
        console.log('📡 Connecting to Firebase...');
        const paymentsRef = ref(database, 'paymentRequests');
        const snapshot = await get(paymentsRef);

        if (!snapshot.exists()) {
            console.log('ℹ️  No payment requests found in database\n');
            process.exit(0);
        }

        const data = snapshot.val();
        let totalRequests = 0;
        let pendingRequests = 0;
        let paidRequests = 0;
        const pendingToDelete = [];

        console.log('📊 Scanning payment requests...\n');

        // Scan all requests
        for (const [artistEmailKey, artistData] of Object.entries(data)) {
            for (const [songKey, request] of Object.entries(artistData)) {
                totalRequests++;

                if (request.status === 'pending') {
                    pendingRequests++;
                    pendingToDelete.push({
                        path: `paymentRequests/${artistEmailKey}/${songKey}`,
                        artistEmailKey,
                        songKey,
                        artistName: request.artistName || artistEmailKey,
                        songTitle: request.songTitle || songKey,
                        amount: request.amount || 0
                    });
                } else if (request.status === 'paid') {
                    paidRequests++;
                }
            }
        }

        console.log('📈 DATABASE SUMMARY:');
        console.log('─────────────────────────────────────────');
        console.log(`   Total Requests:    ${totalRequests}`);
        console.log(`   Pending Requests:  ${pendingRequests} ❌`);
        console.log(`   Paid Requests:     ${paidRequests} ✅`);
        console.log('─────────────────────────────────────────\n');

        if (pendingRequests === 0) {
            console.log('✅ No pending requests to delete!\n');
            process.exit(0);
        }

        // Display pending requests
        console.log('📋 PENDING REQUESTS TO DELETE:\n');
        pendingToDelete.forEach((item, index) => {
            console.log(`${index + 1}. ${item.artistName}`);
            console.log(`   Song: ${item.songTitle}`);
            console.log(`   Amount: ₹${item.amount}`);
            console.log(`   Path: ${item.path}\n`);
        });

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`⚠️  DELETING ${pendingRequests} PENDING REQUESTS...`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        let deletedCount = 0;
        let failedCount = 0;

        // Delete each pending request
        for (const item of pendingToDelete) {
            try {
                const requestRef = ref(database, item.path);
                await remove(requestRef);
                deletedCount++;
                console.log(`✅ [${deletedCount}/${pendingRequests}] Deleted: ${item.artistName} - ${item.songTitle}`);
            } catch (error) {
                failedCount++;
                console.error(`❌ Failed to delete ${item.path}:`, error.message);
            }
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ DELETION COMPLETE!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`   Successfully deleted: ${deletedCount}`);

        if (failedCount > 0) {
            console.log(`   Failed to delete:     ${failedCount}`);
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        // Verify deletion
        console.log('🔍 Verifying deletion...');
        const verifySnapshot = await get(paymentsRef);

        if (verifySnapshot.exists()) {
            const verifyData = verifySnapshot.val();
            let remainingPending = 0;

            for (const artistData of Object.values(verifyData)) {
                for (const request of Object.values(artistData)) {
                    if (request.status === 'pending') {
                        remainingPending++;
                    }
                }
            }

            if (remainingPending === 0) {
                console.log('✅ Verification successful - No pending requests remaining!\n');
            } else {
                console.log(`⚠️  Warning: ${remainingPending} pending requests still exist\n`);
            }
        } else {
            console.log('✅ Verification successful - Database is clean!\n');
        }

        process.exit(0);

    } catch (error) {
        console.error('\n❌ ERROR:', error);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

// Run immediately
console.log('\n');
deletePendingRequests();
