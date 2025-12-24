// Firebase Database Inspector and Test Data Adder
// Run with: node checkFirebaseInquiry.js

import { initializeApp } from "firebase/app";
import { getDatabase, ref, get, set, push } from "firebase/database";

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

async function checkAndAddInquiries() {
    try {
        console.log('🔍 Checking Firebase inquiry node...\n');

        // Check if inquiry node exists
        const inquiriesRef = ref(database, 'inquiry');
        const snapshot = await get(inquiriesRef);

        if (snapshot.exists()) {
            const data = snapshot.val();
            const count = Object.keys(data).length;
            console.log(`✅ Found ${count} inquiries in database:\n`);

            Object.keys(data).forEach((key, index) => {
                const inquiry = data[key];
                console.log(`Inquiry ${index + 1}:`);
                console.log(`  ID: ${key}`);
                console.log(`  Name: ${inquiry.name || 'N/A'}`);
                console.log(`  Email: ${inquiry.email || 'N/A'}`);
                console.log(`  Phone: ${inquiry.phone || 'N/A'}`);
                console.log(`  Message: ${inquiry.message || 'N/A'}`);
                console.log(`  Timestamp: ${inquiry.timestamp || 'N/A'}\n`);
            });
        } else {
            console.log('⚠️  No inquiries found in database.');
            console.log('📝 Adding test inquiries...\n');

            // Add test inquiries
            const testInquiries = [
                {
                    name: "John Doe",
                    email: "john.doe@example.com",
                    phone: "+1234567890",
                    message: "I'm interested in becoming an artist on your platform. Please provide more information about the registration process.",
                    timestamp: new Date().toISOString()
                },
                {
                    name: "Jane Smith",
                    email: "jane.smith@example.com",
                    phone: "+9876543210",
                    message: "I have some questions about music distribution and royalties. Can we schedule a call?",
                    timestamp: new Date().toISOString()
                },
                {
                    name: "Mike Johnson",
                    email: "mike.j@musicworld.com",
                    phone: "+1122334455",
                    message: "Looking to upload my album. What are the requirements and fees?",
                    timestamp: new Date().toISOString()
                }
            ];

            for (const inquiry of testInquiries) {
                const newInquiryRef = push(inquiriesRef);
                await set(newInquiryRef, inquiry);
                console.log(`✅ Added: ${inquiry.name} (${inquiry.email})`);
            }

            console.log('\n🎉 Successfully added 3 test inquiries!');
        }

        console.log('\n✨ Done! Check your admin dashboard now.');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        console.error('Error message:', error.message);
        console.error('Error code:', error.code);
        process.exit(1);
    }
}

checkAndAddInquiries();
