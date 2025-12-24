// Get all artist passwords from database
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

async function getAllPasswords() {
  try {
    const artistsRef = ref(database, "artist");
    const snapshot = await get(artistsRef);
    
    if (!snapshot.exists()) {
      console.log("No artists found");
      process.exit(1);
    }
    
    const artists = snapshot.val();
    const artistsList = Object.entries(artists);
    
    console.log("\n╔══════════════════════════════════════════════════════════════════════╗");
    console.log("║                                                                      ║");
    console.log("║              🔐 ALL ARTIST LOGIN CREDENTIALS                         ║");
    console.log("║                                                                      ║");
    console.log("╚══════════════════════════════════════════════════════════════════════╝\n");
    
    console.log(`📊 Total Artists: ${artistsList.length}\n`);
    console.log("=".repeat(75) + "\n");
    
    artistsList.forEach(([uid, data], index) => {
      console.log(`${index + 1}. 👤 ${data.name || "Unknown"}`);
      console.log(`   📧 Email: ${data.email || "N/A"}`);
      
      if (data.password) {
        console.log(`   🔐 Password: ${data.password}`);
      } else {
        console.log(`   ⚠️  Password: Not stored in database (check Firebase Auth)`);
      }
      
      console.log(`   📝 Profile Completed: ${data.profileCompleted ? "✅ Yes" : "❌ No"}`);
      console.log(`   🆔 UID: ${uid}`);
      console.log(`   ${"-".repeat(71)}`);
    });
    
    console.log("\n=".repeat(75));
    console.log("\n🌐 LOGIN URL: http://localhost:3000/login");
    console.log("\n💡 WORKING CREDENTIALS:\n");
    
    const withPasswords = artistsList.filter(([_, data]) => data.password);
    
    withPasswords.forEach(([_, data], index) => {
      console.log(`   ${index + 1}. Email: ${data.email}`);
      console.log(`      Password: ${data.password}\n`);
    });
    
    console.log("=".repeat(75) + "\n");
    
    process.exit(0);
    
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

getAllPasswords();
