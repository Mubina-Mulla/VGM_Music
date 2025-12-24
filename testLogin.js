// Test login for a specific artist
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

async function testLogin(email, password) {
  try {
    console.log(`\n🔐 Testing login for: ${email}\n`);
    console.log("=".repeat(70));
    
    // Step 1: Firebase Authentication
    console.log("\n1️⃣  Testing Firebase Authentication...");
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const fbUser = userCredential.user;
    console.log(`   ✅ Authentication successful!`);
    console.log(`   UID: ${fbUser.uid}`);
    
    // Step 2: Check in admin node
    console.log("\n2️⃣  Checking admin node...");
    const adminRef = ref(database, "admin/" + fbUser.uid);
    const adminSnap = await get(adminRef);
    if (adminSnap.exists()) {
      console.log(`   ✅ Found in admin node`);
      console.log(`   Role: admin`);
      console.log("\n🎉 LOGIN SUCCESS as ADMIN!");
      process.exit(0);
    }
    console.log(`   ℹ️  Not found in admin node`);
    
    // Step 3: Check in artist node
    console.log("\n3️⃣  Checking artist node...");
    const artistRef = ref(database, "artist/" + fbUser.uid);
    const artistSnap = await get(artistRef);
    if (artistSnap.exists()) {
      const artistData = artistSnap.val();
      console.log(`   ✅ Found in artist node`);
      console.log(`   Name: ${artistData.name}`);
      console.log(`   Email: ${artistData.email}`);
      console.log(`   Role: ${artistData.role}`);
      console.log(`   Profile Completed: ${artistData.profileCompleted || false}`);
      console.log("\n🎉 LOGIN SUCCESS as ARTIST!");
      console.log("\n📋 Full User Object:");
      console.log(JSON.stringify({
        ...artistData,
        uid: fbUser.uid,
        email: fbUser.email,
        role: "artist",
        profileCompleted: artistData.profileCompleted || false
      }, null, 2));
      process.exit(0);
    }
    console.log(`   ℹ️  Not found in artist node`);
    
    // Step 4: Check in users node (fallback)
    console.log("\n4️⃣  Checking users node...");
    const userRef = ref(database, "users/" + fbUser.uid);
    const userSnap = await get(userRef);
    if (userSnap.exists()) {
      console.log(`   ✅ Found in users node`);
      console.log("\n🎉 LOGIN SUCCESS!");
      process.exit(0);
    }
    console.log(`   ℹ️  Not found in users node`);
    
    console.log("\n❌ LOGIN FAILED: User authenticated but no role found in database");
    console.log("\n💡 This means:");
    console.log("   - Firebase Authentication: ✅ User exists");
    console.log("   - Database: ❌ No data found for this UID");
    console.log("\n🔧 Solution: Add user data to artist node with this UID: " + fbUser.uid);
    
    process.exit(1);
    
  } catch (error) {
    console.error("\n❌ LOGIN ERROR:", error.message);
    console.error("\nError code:", error.code);
    
    if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
      console.log("\n💡 Wrong password. The default password is: artist123");
    } else if (error.code === 'auth/user-not-found') {
      console.log("\n💡 User not found in Firebase Authentication");
      console.log("   Run: node createAuthForArtists.js");
    }
    
    process.exit(1);
  }
}

// Get email and password from command line
const email = process.argv[2];
const password = process.argv[3] || "artist123";

if (!email) {
  console.log("\n❌ ERROR: Please provide email");
  console.log("\n📖 USAGE:");
  console.log("   node testLogin.js <email> [password]\n");
  console.log("📝 EXAMPLES:");
  console.log("   node testLogin.js asim@gmail.com");
  console.log("   node testLogin.js asim@gmail.com artist123\n");
  console.log("💡 Default password is: artist123\n");
  process.exit(1);
}

testLogin(email, password);
