/**
 * Sync Admin Users from Firebase Authentication to Realtime Database
 * 
 * This script adds admin user data to the Realtime Database
 * Run this once to sync your admin users
 */

import { database } from '../firebase';
import { ref, set } from 'firebase/database';

export const syncAdminUsers = async () => {
  console.log('\n🔄 Syncing admin users to Realtime Database...\n');

  const adminUsers = [
    {
      uid: 'YwGUagZ34kNPSSUDsEhFY',
      email: 'rami@gmail.com',
      name: 'Rami',
      role: 'admin',
      department: 'Music Management',
      permissions: [
        'approve_songs',
        'reject_songs',
        'manage_users',
        'view_analytics',
        'manage_revenue',
        'manage_content'
      ],
      adminLevel: 'super_admin',
      createdAt: new Date().toISOString(),
      status: 'active'
    },
    {
      uid: 'GNEUZxP2BbsL9lDaa4grnH',
      email: 'azim@gmail.com',
      name: 'Azim',
      role: 'admin',
      department: 'Music Management',
      permissions: [
        'approve_songs',
        'reject_songs',
        'manage_users',
        'view_analytics',
        'manage_revenue',
        'manage_content'
      ],
      adminLevel: 'super_admin',
      createdAt: new Date().toISOString(),
      status: 'active'
    },
    {
      uid: 'lIAA7Zii4co3YmvlXTe9nCJLa2',
      email: 'mubina@gmail.com',
      name: 'Mubina',
      role: 'admin',
      department: 'Music Management',
      permissions: [
        'approve_songs',
        'reject_songs',
        'manage_users',
        'view_analytics',
        'manage_revenue',
        'manage_content'
      ],
      adminLevel: 'super_admin',
      createdAt: new Date().toISOString(),
      status: 'active'
    }
  ];

  try {
    for (const admin of adminUsers) {
      const adminRef = ref(database, `admin/${admin.uid}`);
      await set(adminRef, admin);
      console.log(`✅ Synced admin: ${admin.email}`);
    }

    console.log('\n🎉 All admin users synced successfully!\n');
    console.log('═══════════════════════════════════════════════');
    console.log('Admin users added to:');
    console.log('https://vgmmusicproject2-default-rtdb.firebaseio.com/admin/');
    console.log('═══════════════════════════════════════════════\n');

    return { success: true };
  } catch (error) {
    console.error('❌ Error syncing admin users:', error);
    return { success: false, error: error.message };
  }
};
