// List all artists with login instructions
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

async function listAllArtistsWithLogin() {
  try {
    console.log("\n🔍 Fetching all artists from database...\n");
    console.log("=".repeat(80));
    
    const artistsRef = ref(database, "artist");
    const snapshot = await get(artistsRef);
    
    if (!snapshot.exists()) {
      console.log("❌ No artists found");
      process.exit(1);
    }
    
    const artists = snapshot.val();
    const artistsList = Object.entries(artists);
    
    console.log(`\n📊 TOTAL ARTISTS: ${artistsList.length}\n`);
    console.log("=".repeat(80));
    
    artistsList.forEach(([uid, data], index) => {
      console.log(`\n${index + 1}. 👤 ${data.name || "Unknown"}`);
      console.log(`   📧 Email: ${data.email}`);
      console.log(`   🆔 UID: ${uid}`);
      console.log(`   📝 Profile Completed: ${data.profileCompleted ? "✅ Yes" : "❌ No"}`);
      console.log(`   🔐 Login:`);
      console.log(`      Email: ${data.email}`);
      console.log(`      Password: artist123 (or check stored password if different)`);
      console.log(`   🧪 Test: node testLogin.js ${data.email}`);
      console.log(`   -`.repeat(40));
    });
    
    console.log("\n" + "=".repeat(80));
    console.log("\n💡 IMPORTANT NOTES:");
    console.log("   • All artists should have password: artist123");
    console.log("   • If login fails, the password might be different");
    console.log("   • Check Firebase Console → Authentication to see/reset passwords");
    console.log("   • Test any artist: node testLogin.js <email>");
    console.log("\n🌐 Login URL: http://localhost:3000/login");
    console.log("\n" + "=".repeat(80) + "\n");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

listAllArtistsWithLogin();
