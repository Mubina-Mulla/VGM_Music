// Script to check artist profile data in Firebase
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

async function checkArtistProfiles() {
  try {
    console.log("🔍 Checking all artists in Firebase...\n");
    
    const artistsRef = ref(database, "artist");
    const snapshot = await get(artistsRef);
    
    if (snapshot.exists()) {
      const artists = snapshot.val();
      
      console.log("📊 Total Artists:", Object.keys(artists).length);
      console.log("============================================================");
      
      for (const [uid, artistData] of Object.entries(artists)) {
        console.log("\n👤 Artist UID:", uid);
        console.log("   Email:", artistData.email || "N/A");
        console.log("   Name:", artistData.name || "N/A");
        console.log("   Profile Completed:", artistData.profileCompleted || false);
        
        if (artistData.profile) {
          console.log("   ✅ Has Profile Data:");
          console.log("      Personal:", artistData.profile.personal ? "✓" : "✗");
          console.log("      KYC:", artistData.profile.kyc ? "✓" : "✗");
          console.log("      Banking:", artistData.profile.banking ? "✓" : "✗");
        } else {
          console.log("   ❌ No Profile Data");
        }
        
        console.log("------------------------------------------------------------");
      }
    } else {
      console.log("❌ No artists found in database");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

checkArtistProfiles();
