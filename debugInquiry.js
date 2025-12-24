// Debug script to check inquiry and artist data
import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyDHTtPR9P0k65DkpCTih-RnXGqP_K57Azc",
  authDomain: "vgmmusicproject2.firebaseapp.com",
  databaseURL: "https://vgmmusicproject2-default-rtdb.firebaseio.com",
  projectId: "vgmmusicproject2",
  storageBucket: "vgmmusicproject2.firebasestorage.app",
  messagingSenderId: "1064099084684",
  appId: "1:1064099084684:web:fa2b5f6e6c3c0fa4d41d2e"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

async function debugInquiry() {
  console.log('🔍 Fetching all inquiries...');
  
  // Get all inquiries
  const inquiriesRef = ref(database, 'inquiryCall');
  const inquiriesSnap = await get(inquiriesRef);
  
  if (inquiriesSnap.exists()) {
    const inquiries = inquiriesSnap.val();
    console.log('📋 All inquiries:', inquiries);
    
    // Find all completed inquiries and check their passwords
    for (const [key, inquiry] of Object.entries(inquiries)) {
      if (inquiry.status === 'completed') {
        console.log('\n🎯 Found completed inquiry:', inquiry.email);
        console.log('Key:', key);
        console.log('Full Name:', inquiry.fullName);
        console.log('Status:', inquiry.status);
        console.log('Assigned Password in Inquiry:', inquiry.assignedPassword || 'NOT SET');
        console.log('Artist UID:', inquiry.artistUid || 'NOT SET');
        
        // If artistUid exists, fetch artist data
        if (inquiry.artistUid) {
          console.log('\n👤 Fetching artist data for UID:', inquiry.artistUid);
          const artistRef = ref(database, `artist/${inquiry.artistUid}`);
          const artistSnap = await get(artistRef);
          
          if (artistSnap.exists()) {
            const artistData = artistSnap.val();
            console.log('✅ Artist data found:');
            console.log('Name:', artistData.name);
            console.log('Email:', artistData.email);
            console.log('🔑 Password in artist node:', artistData.password || 'NOT SET');
          } else {
            console.log('❌ No artist data found for this UID');
          }
        } else {
          console.log('⚠️ No artistUid stored in inquiry');
        }
        console.log('\n' + '='.repeat(60));
      }
    }
  } else {
    console.log('❌ No inquiries found');
  }
}

debugInquiry().then(() => {
  console.log('\n✅ Debug complete');
  process.exit(0);
}).catch(error => {
  console.error('❌ Error:', error);
  process.exit(1);
});
