/**
 * Quick Setup Script for Firebase Realtime Database
 * 
 * HOW TO USE:
 * 1. Open your browser console (F12)
 * 2. Navigate to your Loksetu Music app
 * 3. Run: window.setupFirebase()
 * 4. Check console for success messages
 * 5. Visit Firebase Console to verify data:
 *    https://console.firebase.google.com/project/vgmmusicproject2/database
 */

import { initializeFirebaseDatabase } from './utils/initializeFirebase';

// Make function available globally
window.setupFirebase = async () => {
  console.clear();
  console.log('%c🔥 Loksetu Music - Firebase Setup', 'font-size: 20px; font-weight: bold; color: #ff6b6b;');
  console.log('%c═══════════════════════════════════════════════════════', 'color: #666;');

  const result = await initializeFirebaseDatabase();

  if (result.success) {
    console.log('\n%c✅ Setup Complete!', 'font-size: 16px; font-weight: bold; color: #51cf66;');
    console.log('\n%c🔗 View Database:', 'font-size: 14px; font-weight: bold;');
    console.log('https://console.firebase.google.com/project/vgmmusicproject2/database\n');
  } else {
    console.log('\n%c❌ Setup Failed!', 'font-size: 16px; font-weight: bold; color: #ff6b6b;');
    console.log('Error:', result.error);
  }
};

// Auto-run on import (comment out after first run)
console.log('\n%c💡 TIP: Run window.setupFirebase() in console to initialize database', 'color: #228be6; font-style: italic;');
