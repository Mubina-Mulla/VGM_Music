// Diagnostic script to check artist account in Firebase
import { initializeApp } from "firebase/app";
import { getDatabase, ref, get } from "firebase/database";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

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
const auth = getAuth(app);

// Email to check
const emailToCheck = "azimm.khan7@gmail.com";
const passwordToTest = process.argv[2]; // Pass password as command line argument

console.log("\n🔍 CHECKING ARTIST ACCOUNT");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log(`📧 Email: ${emailToCheck}`);
console.log(`🔑 Password: ${passwordToTest || '(not provided)'}`);
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

async function checkAccount() {
    try {
        // Step 1: Check all inquiries
        console.log("📋 Step 1: Checking inquiries...");
        const inquiriesRef = ref(database, 'inquiryCall');
        const inquiriesSnap = await get(inquiriesRef);

        if (inquiriesSnap.exists()) {
            const inquiries = inquiriesSnap.val();
            const matchingInquiry = Object.entries(inquiries).find(([id, data]) =>
                data.email === emailToCheck
            );

            if (matchingInquiry) {
                const [id, data] = matchingInquiry;
                console.log("✅ Found inquiry:");
                console.log(`   ID: ${id}`);
                console.log(`   Name: ${data.fullName}`);
                console.log(`   Status: ${data.status}`);
                console.log(`   Artist UID: ${data.artistUid || '(not set)'}`);
                console.log(`   Assigned Password: ${data.assignedPassword || '(not set)'}`);

                // Step 2: If inquiry has artistUid, check artist node
                if (data.artistUid) {
                    console.log("\n👤 Step 2: Checking artist node...");
                    const artistRef = ref(database, `artist/${data.artistUid}`);
                    const artistSnap = await get(artistRef);

                    if (artistSnap.exists()) {
                        const artistData = artistSnap.val();
                        console.log("✅ Found artist in database:");
                        console.log(`   UID: ${data.artistUid}`);
                        console.log(`   Email: ${artistData.email}`);
                        console.log(`   Name: ${artistData.name}`);
                        console.log(`   Password in DB: ${artistData.password || '(not stored)'}`);
                        console.log(`   Status: ${artistData.status}`);
                        console.log(`   Created: ${artistData.createdAt}`);
                    } else {
                        console.log("❌ Artist node NOT found in database!");
                        console.log("   This means the database record was deleted or never created.");
                    }
                }
            } else {
                console.log("❌ No inquiry found for this email");
            }
        } else {
            console.log("❌ No inquiries found in database");
        }

        // Step 3: Try to login with provided password
        if (passwordToTest) {
            console.log("\n🔐 Step 3: Testing Firebase Authentication login...");
            try {
                const userCredential = await signInWithEmailAndPassword(auth, emailToCheck, passwordToTest);
                console.log("✅ LOGIN SUCCESSFUL!");
                console.log(`   UID: ${userCredential.user.uid}`);
                console.log(`   Email: ${userCredential.user.email}`);
                console.log("\n✨ The password is CORRECT. The user should be able to login.");
            } catch (loginError) {
                console.log("❌ LOGIN FAILED!");
                console.log(`   Error Code: ${loginError.code}`);
                console.log(`   Error Message: ${loginError.message}`);

                if (loginError.code === 'auth/user-not-found') {
                    console.log("\n💡 DIAGNOSIS: Firebase Auth account does NOT exist.");
                    console.log("   ACTION: Create the account from Admin Dashboard.");
                } else if (loginError.code === 'auth/wrong-password' || loginError.code === 'auth/invalid-credential') {
                    console.log("\n💡 DIAGNOSIS: Account exists but password is WRONG.");
                    console.log("   ACTION: The artist must use their original password,");
                    console.log("   or you need to reset it via Firebase Console.");
                }
            }
        } else {
            console.log("\n⚠️  Step 3: Skipped (no password provided)");
            console.log("   Run: node checkArtist.js <password>");
        }

    } catch (error) {
        console.error("\n❌ ERROR:", error.message);
    }

    process.exit(0);
}

checkAccount();
