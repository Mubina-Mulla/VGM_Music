// Firebase Database Inspector for inquiryCall node
// Run with: node checkInquiryCall.js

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

async function checkInquiryCall() {
    try {
        console.log('🔍 Checking Firebase inquiryCall node...\n');

        // Check if inquiryCall node exists
        const inquiriesRef = ref(database, 'inquiryCall');
        const snapshot = await get(inquiriesRef);

        if (snapshot.exists()) {
            const data = snapshot.val();
            const count = Object.keys(data).length;
            console.log(`✅ Found ${count} inquiries in inquiryCall node:\n`);

            Object.keys(data).forEach((key, index) => {
                const inquiry = data[key];
                console.log(`Inquiry ${index + 1}:`);
                console.log(`  ID: ${key}`);
                console.log(`  Name: ${inquiry.name || 'N/A'}`);
                console.log(`  Email: ${inquiry.email || 'N/A'}`);
                console.log(`  Phone: ${inquiry.phone || 'N/A'}`);
                console.log(`  Message: ${inquiry.message || 'N/A'}`);
                console.log(`  Timestamp: ${inquiry.timestamp || inquiry.createdAt || 'N/A'}\n`);
            });

            console.log('✨ Your admin dashboard should now show these inquiries!');
        } else {
            console.log('⚠️  No inquiries found in inquiryCall node.');
            console.log('📝 Please add some inquiries through your contact form or manually in Firebase.');
        }

        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        console.error('Error message:', error.message);
        console.error('Error code:', error.code);
        process.exit(1);
    }
}

checkInquiryCall();
