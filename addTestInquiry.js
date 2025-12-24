// Test script to add sample inquiry data to Firebase
// Run this with: node addTestInquiry.js

import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, push } from "firebase/database";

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

async function addTestInquiry() {
    try {
        const inquiriesRef = ref(database, 'inquiry');
        const newInquiryRef = push(inquiriesRef);

        const testInquiry = {
            name: "John Doe",
            email: "john.doe@example.com",
            phone: "+1234567890",
            message: "I'm interested in becoming an artist on your platform. Please provide more information.",
            timestamp: new Date().toISOString()
        };

        await set(newInquiryRef, testInquiry);
        console.log('✅ Test inquiry added successfully!');
        console.log('Inquiry data:', testInquiry);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error adding test inquiry:', error);
        process.exit(1);
    }
}

addTestInquiry();
