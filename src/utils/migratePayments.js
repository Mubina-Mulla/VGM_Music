import { database } from '../firebase';
import { ref, get, set, remove } from 'firebase/database';

/**
 * Migration script to clean up payment data from artist nodes
 * This removes the old artist/{emailKey}/payments structure
 */
export const cleanupOldPaymentData = async () => {
    try {
        console.log('Starting payment data cleanup...');

        // Get all artists
        const artistsRef = ref(database, 'artist');
        const artistsSnapshot = await get(artistsRef);

        if (!artistsSnapshot.exists()) {
            console.log('No artists found');
            return { success: true, message: 'No artists found' };
        }

        let cleanedCount = 0;
        let migratedCount = 0;
        const errors = [];

        // Process each artist
        for (const [emailKey, artistData] of Object.entries(artistsSnapshot.val())) {
            try {
                // Check if artist has payments node
                if (artistData.payments) {
                    console.log(`Processing payments for artist: ${emailKey}`);

                    // Optional: Migrate payments to new location before deleting
                    const payments = artistData.payments;
                    for (const [paymentKey, paymentData] of Object.entries(payments)) {
                        try {
                            // Check if payment already exists in new location
                            const newPaymentRef = ref(database, `payments/${emailKey}/${paymentKey}`);
                            const existingPayment = await get(newPaymentRef);

                            if (!existingPayment.exists()) {
                                // Copy to new location
                                await set(newPaymentRef, paymentData);
                                migratedCount++;
                                console.log(`  ✓ Migrated payment ${paymentKey}`);
                            } else {
                                console.log(`  - Payment ${paymentKey} already exists in new location`);
                            }
                        } catch (error) {
                            console.error(`  ✗ Error migrating payment ${paymentKey}:`, error);
                            errors.push({ emailKey, paymentKey, error: error.message });
                        }
                    }

                    // Remove old payments node from artist
                    const oldPaymentsRef = ref(database, `artist/${emailKey}/payments`);
                    await remove(oldPaymentsRef);
                    cleanedCount++;
                    console.log(`  ✓ Removed old payments node for ${emailKey}`);
                }
            } catch (error) {
                console.error(`Error processing artist ${emailKey}:`, error);
                errors.push({ emailKey, error: error.message });
            }
        }

        console.log('\n=== Migration Complete ===');
        console.log(`Artists cleaned: ${cleanedCount}`);
        console.log(`Payments migrated: ${migratedCount}`);

        if (errors.length > 0) {
            console.log(`Errors encountered: ${errors.length}`);
            console.error('Errors:', errors);
        }

        return {
            success: true,
            cleanedCount,
            migratedCount,
            errors
        };
    } catch (error) {
        console.error('Migration failed:', error);
        return {
            success: false,
            error: error.message
        };
    }
};

/**
 * Just remove payment data without migration (use with caution!)
 */
export const removeOldPaymentDataOnly = async () => {
    try {
        console.log('Starting payment data removal (NO MIGRATION)...');
        console.warn('⚠️  This will DELETE old payment data without backing it up!');

        const artistsRef = ref(database, 'artist');
        const artistsSnapshot = await get(artistsRef);

        if (!artistsSnapshot.exists()) {
            return { success: true, message: 'No artists found' };
        }

        let removedCount = 0;

        for (const emailKey of Object.keys(artistsSnapshot.val())) {
            const paymentsRef = ref(database, `artist/${emailKey}/payments`);
            const paymentsSnapshot = await get(paymentsRef);

            if (paymentsSnapshot.exists()) {
                await remove(paymentsRef);
                removedCount++;
                console.log(`✓ Removed payments for ${emailKey}`);
            }
        }

        console.log(`\nRemoved payment data from ${removedCount} artists`);
        return { success: true, removedCount };
    } catch (error) {
        console.error('Removal failed:', error);
        return { success: false, error: error.message };
    }
};

// Run this function in browser console or create a temporary page
// Example: cleanupOldPaymentData().then(console.log);
