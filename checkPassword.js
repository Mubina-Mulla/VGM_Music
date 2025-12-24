// Check if artist has password stored in database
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

async function checkPassword(email) {
  try {
    const artistsRef = ref(database, "artist");
    const snapshot = await get(artistsRef);
    
    if (!snapshot.exists()) {
      console.log("No artists found");
      process.exit(1);
    }
    
    const artists = snapshot.val();
    
    for (const [uid, data] of Object.entries(artists)) {
      if (data.email === email) {
        console.log(`\n✅ Found: ${data.name} (${email})`);
        console.log(`   UID: ${uid}`);
        
        if (data.password) {
          console.log(`   🔐 Password in database: ${data.password}`);
          console.log(`\n💡 Try logging in with:`);
          console.log(`   Email: ${email}`);
          console.log(`   Password: ${data.password}`);
        } else {
          console.log(`   ⚠️  No password stored in database`);
          console.log(`\n💡 Common passwords to try:`);
          console.log(`   - artist123`);
          console.log(`   - 123456`);
          console.log(`   - password`);
          console.log(`\n   Or check Firebase Console → Authentication`);
        }
        
        process.exit(0);
      }
    }
    
    console.log(`❌ No artist found with email: ${email}`);
    process.exit(1);
    
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

const email = process.argv[2] || "asim@gmail.com";
checkPassword(email);
