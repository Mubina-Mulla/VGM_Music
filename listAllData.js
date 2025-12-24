// List all inquiries in Firebase
import { initializeApp } from "firebase/app";
import { getDatabase, ref, get } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyAwIA8VVkaL8ETaysHDpwyEBRwgaOSeYuM",
    authDomain: "vgmmusicproject2.firebaseapp.com",
    databaseURL: "https://vgmmusicproject2-default-rtdb.firebaseio.com",
    projectId: "vgmmusicproject2",
    storageBucket: "vgmmusicproject2.firebasestorage.app",
    messagingSenderId: "360524745182",
    appId: "1:360524745182:web:10007fa173b281b2fd354f",
    measurementId: "G-43ZVQJSPM8"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function listAllInquiries() {
    try {
        console.log("\n📋 LISTING ALL INQUIRIES");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

        const inquiriesRef = ref(database, 'inquiryCall');
        const snapshot = await get(inquiriesRef);

        if (snapshot.exists()) {
            const inquiries = snapshot.val();
            const inquiriesArray = Object.entries(inquiries);

            console.log(`Found ${inquiriesArray.length} inquiries:\n`);

            inquiriesArray.forEach(([id, data], index) => {
                console.log(`${index + 1}. ID: ${id}`);
                console.log(`   Name: ${data.fullName || '(not set)'}`);
                console.log(`   Email: ${data.email || '(not set)'}`);
                console.log(`   Phone: ${data.phone || '(not set)'}`);
                console.log(`   Status: ${data.status || 'pending'}`);
                console.log(`   Artist UID: ${data.artistUid || '(not set)'}`);
                console.log(`   Password: ${data.assignedPassword || '(not set)'}`);
                console.log(`   Created: ${data.createdAt || data.timestamp || '(not set)'}`);
                console.log("");
            });

            // Also list all artists
            console.log("\n👥 LISTING ALL ARTISTS");
            console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

            const artistsRef = ref(database, 'artist');
            const artistsSnapshot = await get(artistsRef);

            if (artistsSnapshot.exists()) {
                const artists = artistsSnapshot.val();
                const artistsArray = Object.entries(artists);

                console.log(`Found ${artistsArray.length} artists:\n`);

                artistsArray.forEach(([uid, data], index) => {
                    console.log(`${index + 1}. UID: ${uid}`);
                    console.log(`   Name: ${data.name || '(not set)'}`);
                    console.log(`   Email: ${data.email || '(not set)'}`);
                    console.log(`   Phone: ${data.phone || '(not set)'}`);
                    console.log(`   Password: ${data.password || '(not stored)'}`);
                    console.log(`   Status: ${data.status || '(not set)'}`);
                    console.log(`   Created: ${data.createdAt || '(not set)'}`);
                    console.log("");
                });
            } else {
                console.log("No artists found in database");
            }

        } else {
            console.log("No inquiries found in database");
        }

    } catch (error) {
        console.error("\n❌ ERROR:", error.message);
    }

    process.exit(0);
}

listAllInquiries();
