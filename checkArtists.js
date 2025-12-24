const { initializeApp } = require('firebase/app');
const { getDatabase, ref, get } = require('firebase/database');

const firebaseConfig = {
  apiKey: "AIzaSyC149ca8fJl7EiBX7vOMaro84cwjgyVdKk",
  authDomain: "vgm-music-platform.firebaseapp.com",
  databaseURL: "https://vgm-music-platform-default-rtdb.firebaseio.com",
  projectId: "vgm-music-platform",
  storageBucket: "vgm-music-platform.firebasestorage.app",
  messagingSenderId: "851237537940",
  appId: "1:851237537940:web:02c611ba0e341e1cb85fb3"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function checkArtists() {
  try {
    console.log('🔍 Checking artists in database...\n');

    // Check users node
    const usersRef = ref(database, 'users');
    const usersSnapshot = await get(usersRef);
    
    if (usersSnapshot.exists()) {
      const users = usersSnapshot.val();
      console.log('📊 Total users found:', Object.keys(users).length);
      console.log('\n👥 All users:');
      
      Object.entries(users).forEach(([uid, user]) => {
        console.log(`\nUID: ${uid}`);
        console.log(`  Name: ${user.name || 'N/A'}`);
        console.log(`  Email: ${user.email}`);
        console.log(`  Role: ${user.role}`);
      });

      // Filter artists
      const artists = Object.entries(users).filter(([uid, user]) => user.role === 'artist');
      console.log('\n\n🎨 Artists only:', artists.length);
      artists.forEach(([uid, user]) => {
        console.log(`\n  - ${user.name || user.email} (${user.email})`);
      });
    } else {
      console.log('❌ No users found in database');
    }

  } catch (error) {
    console.error('Error:', error);
  }
  process.exit(0);
}

checkArtists();
