/*
 * CLEAR ALL PENDING PAYMENT REQUESTS SCRIPT
 * This script will delete ALL pending payment requests from Firebase
 * Run this in the browser console on the admin payment page
 */

// Copy and paste this entire code in browser console and press Enter

(async function clearAllPendingRequests() {
    console.log('🗑️ Starting to clear all pending requests...');

    try {
        // Import Firebase functions
        const { ref, get, set } = window.firebase || {};
        const database = window.database;

        if (!database || !ref || !get || !set) {
            console.error('❌ Firebase not available. Make sure you are on the admin dashboard page.');
            return;
        }

        const paymentsRef = ref(database, 'paymentRequests');
        const snapshot = await get(paymentsRef);

        if (!snapshot.exists()) {
            console.log('ℹ️ No payment requests found in database');
            return;
        }

        let totalCount = 0;
        let deletedCount = 0;
        const deletePromises = [];

        // Count and collect delete operations
        snapshot.forEach(artistChild => {
            const artistEmailKey = artistChild.key;
            artistChild.forEach(songChild => {
                const request = songChild.val();
                totalCount++;

                if (request.status === 'pending') {
                    console.log(`🔍 Found pending: ${artistEmailKey}/${songChild.key}`);
                    const requestRef = ref(database, `paymentRequests/${artistEmailKey}/${songChild.key}`);
                    deletePromises.push(
                        set(requestRef, null).then(() => {
                            deletedCount++;
                            console.log(`✅ Deleted: ${artistEmailKey}/${songChild.key}`);
                        }).catch(err => {
                            console.error(`❌ Failed to delete ${artistEmailKey}/${songChild.key}:`, err);
                        })
                    );
                }
            });
        });

        console.log(`📊 Total requests: ${totalCount}`);
        console.log(`⏳ Deleting ${deletePromises.length} pending requests...`);

        if (deletePromises.length === 0) {
            console.log('ℹ️ No pending requests to delete');
            return;
        }

        // Execute all delete operations
        await Promise.all(deletePromises);

        console.log(`✅ Successfully deleted ${deletedCount} pending requests!`);
        console.log('🔄 Refresh the page to see updated data');

    } catch (error) {
        console.error('❌ Error:', error);
    }
})();
