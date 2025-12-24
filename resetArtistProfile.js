// Reset artist profile completion status to allow re-completing the profile
import { initializeApp } from "firebase/app";
import { getDatabase, ref, update } from "firebase/database";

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

async function resetProfile(uid) {
  try {
    console.log(`\n🔄 Resetting profile for Artist UID: ${uid}\n`);
    
    const artistRef = ref(database, `artist/${uid}`);
    
    await update(artistRef, {
      profileCompleted: false
    });
    
    console.log("✅ Profile completion flag reset to false");
    console.log("📝 Artist can now complete the profile form again on next login");
    console.log("\n💡 Next Steps:");
    console.log("   1. Logout from the application");
    console.log("   2. Login again with the same credentials");
    console.log("   3. Complete the full 3-step profile form");
    console.log("   4. All data will be saved to Firebase properly\n");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

// Get UID from command line argument
const uid = process.argv[2];

if (!uid) {
  console.log("\n❌ ERROR: Please provide artist UID");
  console.log("\n📖 USAGE:");
  console.log("   node resetArtistProfile.js <UID>\n");
  console.log("📝 EXAMPLE (for pawartushar):");
  console.log("   node resetArtistProfile.js 7d94mFg7toMZCCwyiKcASOz2Gjq1\n");
  console.log("💡 TIP:");
  console.log("   Run 'node checkArtistProfile.js' to see all artist UIDs\n");
  process.exit(1);
}

resetProfile(uid);
