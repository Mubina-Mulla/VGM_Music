// Fix: Move artist data to correct Firebase Auth UID
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { getDatabase, ref, get, set, remove } from "firebase/database";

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

async function fixAllArtistUIDs() {
  try {
    console.log("\n🔧 FIXING ARTIST UIDs IN DATABASE\n");
    console.log("=".repeat(70));
    
    // Get all artists from database
    const artistsRef = ref(database, "artist");
    const snapshot = await get(artistsRef);
    
    if (!snapshot.exists()) {
      console.log("❌ No artists found");
      process.exit(1);
    }
    
    const artists = snapshot.val();
    const artistsList = Object.entries(artists);
    
    console.log(`\n📊 Found ${artistsList.length} artists\n`);
    
    let fixed = 0;
    let alreadyCorrect = 0;
    let errors = 0;
    
    for (const [oldUid, data] of artistsList) {
      const email = data.email;
      const password = data.password;
      
      if (!email || !password) {
        console.log(`⚠️  Skipping ${data.name}: No email/password`);
        errors++;
        continue;
      }
      
      try {
        // Authenticate to get correct UID
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const correctUid = userCredential.user.uid;
        
        if (oldUid === correctUid) {
          console.log(`✅ ${data.name} (${email}): UID already correct`);
          alreadyCorrect++;
        } else {
          console.log(`🔧 ${data.name} (${email}):`);
          console.log(`   Old UID: ${oldUid}`);
          console.log(`   New UID: ${correctUid}`);
          
          // Copy data to new location
          const newRef = ref(database, `artist/${correctUid}`);
          await set(newRef, {
            ...data,
            uid: correctUid // Update UID in data
          });
          
          // Remove old location
          const oldRef = ref(database, `artist/${oldUid}`);
          await remove(oldRef);
          
          console.log(`   ✅ Moved to correct location`);
          fixed++;
        }
        
        // Sign out after each check
        await auth.signOut();
        
      } catch (error) {
        console.log(`❌ ${data.name} (${email}): ${error.message}`);
        errors++;
      }
    }
    
    console.log("\n" + "=".repeat(70));
    console.log("\n📊 SUMMARY:");
    console.log(`   ✅ Fixed: ${fixed}`);
    console.log(`   ℹ️  Already correct: ${alreadyCorrect}`);
    console.log(`   ❌ Errors: ${errors}`);
    console.log(`   📝 Total: ${artistsList.length}`);
    
    if (fixed > 0) {
      console.log("\n🎉 UIDs fixed! All artists can now login properly!");
    }
    
    console.log("\n💡 Test login:");
    console.log(`   Email: asim@gmail.com`);
    console.log(`   Password: 123456\n`);
    
    process.exit(0);
    
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    process.exit(1);
  }
}

fixAllArtistUIDs();
