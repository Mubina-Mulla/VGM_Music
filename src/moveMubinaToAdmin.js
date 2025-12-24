/**
 * Move mubina@gmail.com from users to admin
 * Run this once to fix the role
 */

import { ref, get, set, remove } from "firebase/database";
import { database } from './firebase';

export const moveMubinaToAdmin = async () => {
  console.log('🔄 Moving mubina@gmail.com to admin...');
  
  try {
    const userId = 'lIAA72Is4eci3YmKfXT4S9nCjLs2'; // Her UID from screenshot
    
    // Get data from users node
    const userRef = ref(database, `users/${userId}`);
    const userSnapshot = await get(userRef);
    
    if (userSnapshot.exists()) {
      const userData = userSnapshot.val();
      
      // Create admin entry
      const adminRef = ref(database, `admin/${userId}`);
      const adminData = {
        ...userData,
        role: 'admin',
        updatedAt: new Date().toISOString(),
        permissions: ['approve_songs', 'reject_songs', 'manage_users', 'view_analytics', 'manage_revenue']
      };
      
      await set(adminRef, adminData);
      console.log('✅ Admin entry created');
      
      // Remove from users node
      await remove(userRef);
      console.log('✅ Removed from users node');
      
      console.log('🎉 mubina@gmail.com is now an admin!');
    } else {
      console.log('⚠️ User not found in users node');
    }
  } catch (error) {
    console.error('❌ Error:', error);
  }
};

// Run it
moveMubinaToAdmin();
