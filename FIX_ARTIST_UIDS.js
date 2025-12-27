// This script will help you find and add UIDs for all artists
// Run this in Browser Console (F12) on your Firebase app page

import { database } from './src/firebase';
import { ref, get, update } from 'firebase/database';

async function fixArtistUIDs() {
    console.log('🔧 Starting UID Fix for Artists...\n');

    try {
        // Get all artists from database
        const artistsRef = ref(database, 'artist');
        const snapshot = await get(artistsRef);

        if (!snapshot.exists()) {
            console.log('❌ No artists found!');
            return;
        }

        const artists = snapshot.val();
        console.log(`📊 Found ${Object.keys(artists).length} artists\n`);

        // Check each artist
        for (const [emailKey, artistData] of Object.entries(artists)) {
            console.log(`\n👤 Artist: ${artistData.name || emailKey}`);
            console.log(`   Email: ${artistData.email || emailKey}`);

            if (!artistData.uid) {
                console.log(`   ⚠️ MISSING UID!`);
                console.log(`   📝 Please add UID manually in Firebase Console`);
                console.log(`   Path: artist/${emailKey}/uid`);
                console.log(`   \n   Steps:`);
                console.log(`   1. Go to Firebase Console > Authentication > Users`);
                console.log(`   2. Find user: ${artistData.email || emailKey}`);
                console.log(`   3. Copy their UID`);
                console.log(`   4. Go to Database > artist/${emailKey}`);
                console.log(`   5. Add field: uid = <copied UID>`);
            } else {
                console.log(`   ✅ Has UID: ${artistData.uid}`);
            }
        }

        console.log('\n\n✅ Check complete!');

    } catch (error) {
        console.error('❌ Error:', error);
    }
}

// Instructions to use this script:
console.log('📋 To check which artists need UIDs, run:');
console.log('   fixArtistUIDs()');
console.log('');

// Make function available globally
window.fixArtistUIDs = fixArtistUIDs;
