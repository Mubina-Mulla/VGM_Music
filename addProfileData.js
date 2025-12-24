// Manually add complete profile data for an artist
import { initializeApp } from "firebase/app";
import { getDatabase, ref, update } from "firebase/database";
import readline from 'readline';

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

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function addProfileData(uid) {
  try {
    console.log(`\n📝 Adding profile data for Artist UID: ${uid}\n`);
    console.log("Please enter the following details:\n");
    
    // Personal Info
    const name = await askQuestion("Full Name: ");
    const email = await askQuestion("Email: ");
    const phone = await askQuestion("Phone: ");
    
    console.log("\n🔐 KYC Details:\n");
    const pan = await askQuestion("PAN Number (e.g., ABCDE1234F): ");
    const aadhar = await askQuestion("Aadhar Number (12 digits): ");
    
    console.log("\n🏦 Banking Details:\n");
    const accountHolderName = await askQuestion("Account Holder Name: ");
    const bankName = await askQuestion("Bank Name: ");
    const bankAccount = await askQuestion("Bank Account Number: ");
    const ifsc = await askQuestion("IFSC Code: ");
    
    rl.close();
    
    console.log("\n💾 Saving data to Firebase...\n");
    
    const artistRef = ref(database, `artist/${uid}`);
    
    // Update main artist node
    await update(artistRef, {
      profileCompleted: true,
      profileCompletedDate: new Date().toISOString(),
      name: name,
      email: email,
      phone: phone
    });
    
    // Create profile sub-node
    const profileRef = ref(database, `artist/${uid}/profile`);
    await update(profileRef, {
      personal: {
        name: name,
        email: email,
        phone: phone
      },
      kyc: {
        pan: pan,
        aadhar: aadhar
      },
      banking: {
        accountHolderName: accountHolderName,
        bankName: bankName,
        bankAccount: bankAccount,
        ifsc: ifsc
      },
      updatedAt: new Date().toISOString()
    });
    
    console.log("✅ Profile data saved successfully!");
    console.log("\n📊 Summary:");
    console.log("   Artist UID:", uid);
    console.log("   Name:", name);
    console.log("   Email:", email);
    console.log("   Profile Completed: ✅ Yes");
    console.log("\n💡 You can now view this profile using:");
    console.log(`   node viewArtistProfile.js ${uid}\n`);
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    rl.close();
    process.exit(1);
  }
}

// Get UID from command line argument
const uid = process.argv[2];

if (!uid) {
  console.log("\n❌ ERROR: Please provide artist UID");
  console.log("\n📖 USAGE:");
  console.log("   node addProfileData.js <UID>\n");
  console.log("📝 EXAMPLE (for pawartushar):");
  console.log("   node addProfileData.js 7d94mFg7toMZCCwyiKcASOz2Gjq1\n");
  console.log("💡 TIP:");
  console.log("   Run 'node checkArtistProfile.js' to see all artist UIDs\n");
  process.exit(1);
}

addProfileData(uid);
