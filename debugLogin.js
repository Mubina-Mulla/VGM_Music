// Debug: Check if UID from Firebase Auth matches database UID
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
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

async function debugLogin(email) {
  try {
    console.log(`\n🔍 DEBUGGING LOGIN FOR: ${email}\n`);
    console.log("=".repeat(70));
    
    // Step 1: Get all artists from database
    console.log("\n1️⃣  Fetching all artists from database...");
    const artistsRef = ref(database, "artist");
    const artistsSnap = await get(artistsRef);
    
    if (!artistsSnap.exists()) {
      console.log("❌ No artists found in database!");
      process.exit(1);
    }
    
    const artists = artistsSnap.val();
    console.log(`✅ Found ${Object.keys(artists).length} artists in database`);
    
    // Step 2: Find artist by email in database
    console.log(`\n2️⃣  Searching for artist with email: ${email}...`);
    let foundUid = null;
    let foundData = null;
    
    for (const [uid, data] of Object.entries(artists)) {
      if (data.email === email) {
        foundUid = uid;
        foundData = data;
        break;
      }
    }
    
    if (!foundUid) {
      console.log(`❌ No artist found with email: ${email}`);
      console.log("\n💡 Available emails:");
      Object.entries(artists).forEach(([uid, data]) => {
        console.log(`   - ${data.email} (UID: ${uid})`);
      });
      process.exit(1);
    }
    
    console.log(`✅ Found artist in database!`);
    console.log(`   Database UID: ${foundUid}`);
    console.log(`   Name: ${foundData.name}`);
    console.log(`   Email: ${foundData.email}`);
    console.log(`   Role: ${foundData.role}`);
    
    // Step 3: Try to authenticate (if password provided)
    const password = process.argv[3];
    if (password) {
      console.log(`\n3️⃣  Attempting Firebase Authentication...`);
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const authUid = userCredential.user.uid;
        
        console.log(`✅ Authentication successful!`);
        console.log(`   Auth UID: ${authUid}`);
        
        // Step 4: Compare UIDs
        console.log(`\n4️⃣  Comparing UIDs...`);
        console.log(`   Database UID: ${foundUid}`);
        console.log(`   Auth UID:     ${authUid}`);
        
        if (foundUid === authUid) {
          console.log(`   ✅ UIDs MATCH! Login should work!`);
          
          // Test the exact login flow
          console.log(`\n5️⃣  Testing exact login flow from AuthContext...`);
          const artistRef = ref(database, "artist/" + authUid);
          const artistSnap = await get(artistRef);
          
          if (artistSnap.exists()) {
            console.log(`   ✅ Artist found at artist/${authUid}`);
            console.log(`\n🎉 LOGIN SHOULD WORK PERFECTLY!`);
            console.log(`\n📝 Login credentials:`);
            console.log(`   Email: ${email}`);
            console.log(`   Password: ${password}`);
            console.log(`\n🌐 Try logging in at: http://localhost:3000/login`);
          } else {
            console.log(`   ❌ Artist NOT found at artist/${authUid}`);
            console.log(`   ⚠️  This is the problem!`);
          }
        } else {
          console.log(`   ❌ UIDs DON'T MATCH!`);
          console.log(`\n⚠️  PROBLEM FOUND:`);
          console.log(`   The Firebase Auth UID (${authUid}) doesn't match`);
          console.log(`   the database UID (${foundUid}).`);
          console.log(`\n💡 SOLUTION:`);
          console.log(`   The artist data needs to be at: artist/${authUid}`);
          console.log(`   But it's currently at: artist/${foundUid}`);
        }
        
      } catch (authError) {
        console.log(`❌ Authentication failed: ${authError.message}`);
        if (authError.code === 'auth/wrong-password') {
          console.log(`   💡 Wrong password. Try another password.`);
        }
      }
    } else {
      console.log(`\n💡 To test authentication, provide password:`);
      console.log(`   node debugLogin.js ${email} <password>`);
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error("\n❌ ERROR:", error.message);
    process.exit(1);
  }
}

const email = process.argv[2];

if (!email) {
  console.log("\n❌ ERROR: Please provide email");
  console.log("\n📖 USAGE:");
  console.log("   node debugLogin.js <email> [password]\n");
  console.log("📝 EXAMPLES:");
  console.log("   node debugLogin.js asim@gmail.com");
  console.log("   node debugLogin.js asim@gmail.com artist123\n");
  process.exit(1);
}

debugLogin(email);
