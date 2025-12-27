/**
 * CHECK AND DELETE PENDING REQUESTS
 * First shows what's in database, then deletes
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, remove, set } from 'firebase/database';

const firebaseConfig = {
    apiKey: "AIzaSyAwIA8VVkaL8ETaysHDpwyEBRwgaOSeYuM",
    authDomain: "vgmmusicproject2.firebaseapp.com",
    databaseURL: "https://vgmmusicproject2-default-rtdb.firebaseio.com",
    projectId: "vgmmusicproject2",
    storageBucket: "vgmmusicproject2.firebasestorage.app",
    messagingSenderId: "360524745182",
    appId: "1:360524745182:web:10007fa173b281b2fd354f"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function checkAndDelete() {
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 CHECKING PAYMENT REQUESTS DATABASE');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    try {
        const paymentsRef = ref(database, 'paymentRequests');
        const snapshot = await get(paymentsRef);

        console.log('Database path: paymentRequests');
        console.log('Snapshot exists:', snapshot.exists());
        console.log('');

        if (!snapshot.exists()) {
            console.log('✅ Database is already empty - No payment requests found!\n');
            process.exit(0);
        }

        const data = snapshot.val();
        console.log('📊 RAW DATABASE DATA:');
        console.log(JSON.stringify(data, null, 2));
        console.log('\n');

        let totalPending = 0;
        let totalPaid = 0;
        let totalOther = 0;
        const itemsToDelete = [];

        console.log('📋 PAYMENT REQUESTS BREAKDOWN:\n');

        for (const [artistKey, artistData] of Object.entries(data)) {
            console.log(`\n👤 Artist: ${artistKey}`);
            console.log('─────────────────────────────────────');

            for (const [songKey, request] of Object.entries(artistData)) {
                const status = request.status || 'unknown';
                const artistName = request.artistName || artistKey;
                const songTitle = request.songTitle || songKey;
                const amount = request.amount || 0;
                const date = request.requestedAt || 'No date';

                console.log(`  Song: ${songTitle}`);
                console.log(`  Status: ${status}`);
                console.log(`  Amount: ₹${amount}`);
                console.log(`  Date: ${date}`);
                console.log('');

                if (status === 'pending') {
                    totalPending++;
                    itemsToDelete.push({
                        path: `paymentRequests/${artistKey}/${songKey}`,
                        artistKey,
                        songKey,
                        artistName,
                        songTitle,
                        amount
                    });
                } else if (status === 'paid') {
                    totalPaid++;
                } else {
                    totalOther++;
                }
            }
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📊 SUMMARY:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`  ⏳ Pending:  ${totalPending}`);
        console.log(`  ✅ Paid:     ${totalPaid}`);
        console.log(`  ❓ Other:    ${totalOther}`);
        console.log(`  📦 Total:    ${totalPending + totalPaid + totalOther}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        if (totalPending === 0) {
            console.log('ℹ️  No pending requests to delete\n');
            process.exit(0);
        }

        console.log(`🗑️  Found ${totalPending} PENDING requests to delete:\n`);
        itemsToDelete.forEach((item, i) => {
            console.log(`${i + 1}. ${item.artistName} - ${item.songTitle} (₹${item.amount})`);
        });

        console.log('\n⏳ Deleting pending requests...\n');

        let deleted = 0;
        for (const item of itemsToDelete) {
            try {
                await set(ref(database, item.path), null);
                deleted++;
                console.log(`✅ [${deleted}/${totalPending}] Deleted: ${item.songTitle}`);
            } catch (error) {
                console.error(`❌ Failed: ${item.path}`, error.message);
            }
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('✅ COMPLETED!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`  Deleted: ${deleted}/${totalPending}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

checkAndDelete();
