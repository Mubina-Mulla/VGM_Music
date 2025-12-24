/**
 * Firebase Database Initialization Script
 * 
 * This script initializes the Firebase Realtime Database with demo data
 * Run this ONCE to set up the initial database structure
 * 
 * DATABASE STRUCTURE CREATED:
 * https://vgmmusicproject2-default-rtdb.firebaseio.com/
 * ├── users/
 * │   └── artist_at_demo_com/
 * │       ├── email: "artist@demo.com"
 * │       ├── password: "artist123"
 * │       ├── name: "Rahul Sharma"
 * │       ├── role: "artist"
 * │       └── ... (profile, KYC, bank info)
 * └── admin/
 *     └── admin_at_demo_com/
 *         ├── email: "admin@demo.com"
 *         ├── password: "admin123"
 *         ├── name: "Admin User"
 *         ├── role: "admin"
 *         └── ... (permissions, department)
 * 
 * HOW TO RUN:
 * 1. Import this file in your main.jsx or App.jsx
 * 2. Call initializeFirebaseDatabase() once on app startup
 * 3. Remove the call after first run to avoid duplicate data
 */

import { registerUser, registerAdmin } from '../firebase';

export const initializeFirebaseDatabase = async () => {
  console.log('\n🔥 Initializing Firebase Realtime Database...\n');
  console.log('Database URL: https://vgmmusicproject2-default-rtdb.firebaseio.com/\n');

  try {
    // ============================================
    // CREATE DEMO ARTIST USER
    // ============================================
    console.log('📝 Creating demo artist user...');
    const artistData = {
      email: "artist@demo.com",
      password: "artist123",
      name: "Rahul Sharma",
      phone: "+91 9876543210",
      // Personal Information
      personalInfo: {
        fullName: "Rahul Sharma",
        artistName: "DJ Rahul",
        dateOfBirth: "1995-05-15",
        gender: "Male",
        nationality: "Indian"
      },
      // Address Information
      address: {
        street: "123 MG Road",
        city: "Mumbai",
        state: "Maharashtra",
        country: "India",
        postalCode: "400001"
      },
      // KYC Information
      kycInfo: {
        panCard: "ABCDE1234F",
        aadharCard: "1234 5678 9012",
        verified: false
      },
      // Banking Information
      bankInfo: {
        accountHolderName: "Rahul Sharma",
        accountNumber: "1234567890",
        ifscCode: "SBIN0001234",
        bankName: "State Bank of India",
        branchName: "Mumbai Main Branch"
      }
    };
    
    const artistResult = await registerUser(artistData);
    
    if (artistResult.success) {
      console.log('✅ Artist user created successfully!');
      console.log('   Path: /users/artist_at_demo_com/');
      console.log('   Email: artist@demo.com');
      console.log('   Password: artist123\n');
    } else {
      console.log('⚠️  Artist user already exists or error occurred');
      console.log('   Error:', artistResult.error, '\n');
    }

    // ============================================
    // CREATE DEMO ADMIN USER
    // ============================================
    console.log('📝 Creating demo admin user...');
    const adminData = {
      email: "admin@demo.com",
      password: "admin123",
      name: "Admin User",
      phone: "+91 9999999999",
      department: "Music Management",
      permissions: [
        "approve_songs",
        "reject_songs",
        "manage_users",
        "view_analytics",
        "manage_revenue",
        "manage_content"
      ],
      // Additional admin metadata
      adminLevel: "super_admin",
      lastLogin: new Date().toISOString()
    };
    
    const adminResult = await registerAdmin(adminData);
    
    if (adminResult.success) {
      console.log('✅ Admin user created successfully!');
      console.log('   Path: /admin/admin_at_demo_com/');
      console.log('   Email: admin@demo.com');
      console.log('   Password: admin123\n');
    } else {
      console.log('⚠️  Admin user already exists or error occurred');
      console.log('   Error:', adminResult.error, '\n');
    }

    // ============================================
    // INITIALIZATION COMPLETE
    // ============================================
    console.log('🎉 Firebase Database Initialization Complete!\n');
    console.log('═══════════════════════════════════════════════');
    console.log('Database Structure Created:');
    console.log('═══════════════════════════════════════════════');
    console.log('https://vgmmusicproject2-default-rtdb.firebaseio.com/');
    console.log('├── users/');
    console.log('│   └── artist_at_demo_com/');
    console.log('│       ├── email: "artist@demo.com"');
    console.log('│       ├── name: "Rahul Sharma"');
    console.log('│       ├── role: "artist"');
    console.log('│       ├── personalInfo: {...}');
    console.log('│       ├── address: {...}');
    console.log('│       ├── kycInfo: {...}');
    console.log('│       └── bankInfo: {...}');
    console.log('└── admin/');
    console.log('    └── admin_at_demo_com/');
    console.log('        ├── email: "admin@demo.com"');
    console.log('        ├── name: "Admin User"');
    console.log('        ├── role: "admin"');
    console.log('        ├── department: "Music Management"');
    console.log('        └── permissions: [...]');
    console.log('═══════════════════════════════════════════════\n');
    
    console.log('🔐 Login Credentials:');
    console.log('═══════════════════════════════════════════════');
    console.log('Artist Login:');
    console.log('  Email: artist@demo.com');
    console.log('  Password: artist123');
    console.log('\nAdmin Login:');
    console.log('  Email: admin@demo.com');
    console.log('  Password: admin123');
    console.log('═══════════════════════════════════════════════\n');
    
    return { 
      success: true, 
      message: 'Database initialized successfully',
      users: {
        artist: 'artist@demo.com',
        admin: 'admin@demo.com'
      }
    };
    
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/**
 * Usage in your app:
 * 
 * In main.jsx or App.jsx:
 * 
 * import { initializeFirebaseDatabase } from './utils/initializeFirebase';
 * 
 * // Run once on app startup (comment out after first run)
 * initializeFirebaseDatabase();
 * 
 */
