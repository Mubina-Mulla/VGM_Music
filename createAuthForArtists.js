// Create Firebase Authentication accounts for artists in the database
import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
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
const auth = getAuth(app);
const database = getDatabase(app);

async function createAuthForAllArtists() {
  try {
    console.log("🔍 Fetching all artists from database...\n");
    
    const artistsRef = ref(database, "artist");
    const snapshot = await get(artistsRef);
    
    if (!snapshot.exists()) {
      console.log("❌ No artists found in database");
      process.exit(1);
    }
    
    const artists = snapshot.val();
    const artistsList = Object.entries(artists);
    
    console.log(`📊 Found ${artistsList.length} artists in database\n`);
    console.log("=".repeat(70));
    
    // Default password for all artists (you can change this)
    const defaultPassword = "artist123";
    
    console.log(`\n⚠️  DEFAULT PASSWORD: ${defaultPassword}`);
    console.log("    (All artists will have this password)\n");
    console.log("=" .repeat(70) + "\n");
    
    let successCount = 0;
    let alreadyExistsCount = 0;
    let errorCount = 0;
    
    for (const [uid, artistData] of artistsList) {
      const email = artistData.email;
      
      if (!email) {
        console.log(`❌ Skipping UID ${uid}: No email found`);
        errorCount++;
        continue;
      }
      
      try {
        // Try to create Firebase Authentication account
        await createUserWithEmailAndPassword(auth, email, defaultPassword);
        console.log(`✅ Created auth account: ${email}`);
        successCount++;
      } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
          console.log(`ℹ️  Already exists: ${email}`);
          alreadyExistsCount++;
        } else {
          console.log(`❌ Error for ${email}: ${error.message}`);
          errorCount++;
        }
      }
    }
    
    console.log("\n" + "=".repeat(70));
    console.log("\n📊 SUMMARY:");
    console.log(`   ✅ Successfully created: ${successCount}`);
    console.log(`   ℹ️  Already existed: ${alreadyExistsCount}`);
    console.log(`   ❌ Errors: ${errorCount}`);
    console.log(`   📝 Total artists: ${artistsList.length}`);
    
    console.log("\n🎉 Done! All artists can now login with:");
    console.log(`   Password: ${defaultPassword}`);
    console.log("\n💡 You can change individual passwords later in Firebase Console\n");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

createAuthForAllArtists();
