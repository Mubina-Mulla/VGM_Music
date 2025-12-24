// View specific artist profile data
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

async function viewArtistProfile(uid) {
  try {
    console.log(`\n🔍 Fetching profile for Artist UID: ${uid}\n`);
    
    const artistRef = ref(database, `artist/${uid}`);
    const snapshot = await get(artistRef);
    
    if (snapshot.exists()) {
      const data = snapshot.val();
      
      console.log("============================================================");
      console.log("📊 ARTIST PROFILE DATA");
      console.log("============================================================\n");
      
      console.log("👤 BASIC INFO:");
      console.log("   UID:", uid);
      console.log("   Name:", data.name || "Not set");
      console.log("   Email:", data.email || "Not set");
      console.log("   Phone:", data.phone || "Not set");
      console.log("   Role:", data.role || "Not set");
      console.log("   Profile Completed:", data.profileCompleted ? "✅ Yes" : "❌ No");
      
      if (data.profileCompletedDate) {
        const date = new Date(data.profileCompletedDate);
        console.log("   Completed On:", date.toLocaleString());
      }
      
      console.log("\n" + "─".repeat(60) + "\n");
      
      if (data.profile) {
        console.log("📋 DETAILED PROFILE:\n");
        
        if (data.profile.personal) {
          console.log("   👤 Personal Information:");
          console.log("      Name:", data.profile.personal.name || "N/A");
          console.log("      Email:", data.profile.personal.email || "N/A");
          console.log("      Phone:", data.profile.personal.phone || "N/A");
          console.log("      Photo:", data.profile.personal.profilePhoto ? "✅ Uploaded" : "❌ Not uploaded");
        }
        
        console.log();
        
        if (data.profile.kyc) {
          console.log("   🔐 KYC Details:");
          console.log("      PAN:", data.profile.kyc.pan || "N/A");
          console.log("      Aadhar:", data.profile.kyc.aadhar ? "****" + data.profile.kyc.aadhar.slice(-4) : "N/A");
        }
        
        console.log();
        
        if (data.profile.banking) {
          console.log("   🏦 Banking Information:");
          console.log("      Account Holder:", data.profile.banking.accountHolderName || "N/A");
          console.log("      Bank Name:", data.profile.banking.bankName || "N/A");
          console.log("      Account Number:", data.profile.banking.bankAccount ? "****" + data.profile.banking.bankAccount.slice(-4) : "N/A");
          console.log("      IFSC Code:", data.profile.banking.ifsc || "N/A");
        }
        
        console.log();
        
        if (data.profile.updatedAt) {
          const updateDate = new Date(data.profile.updatedAt);
          console.log("   🕒 Last Updated:", updateDate.toLocaleString());
        }
      } else {
        console.log("⚠️  NO DETAILED PROFILE DATA FOUND");
        console.log("   Artist has not completed the profile form yet.");
      }
      
      console.log("\n" + "============================================================");
      
    } else {
      console.log("❌ Artist not found with UID:", uid);
      console.log("\n💡 TIP: Use 'node checkArtistProfile.js' to see all artist UIDs");
    }
    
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
  console.log("   node viewArtistProfile.js <UID>\n");
  console.log("📝 EXAMPLE:");
  console.log("   node viewArtistProfile.js xyz123\n");
  console.log("💡 TIP:");
  console.log("   Run 'node checkArtistProfile.js' to see all artist UIDs\n");
  process.exit(1);
}

viewArtistProfile(uid);
