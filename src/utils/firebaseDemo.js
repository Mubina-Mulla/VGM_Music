/**
 * Firebase Realtime Database Demo
 * 
 * This file demonstrates how to use Firebase functions to:
 * 1. Register users and admins
 * 2. Login users/admins
 * 3. Fetch user/admin data
 * 4. Update user/admin data
 * 
 * DATABASE STRUCTURE:
 * https://vgmmusicproject2-default-rtdb.firebaseio.com/
 * ├── users/
 * │   ├── artist_demo_com/
 * │   │   ├── email: "artist@demo.com"
 * │   │   ├── password: "password123"
 * │   │   ├── name: "Rahul Sharma"
 * │   │   ├── role: "artist"
 * │   │   ├── createdAt: "2025-12-05T..."
 * │   │   └── updatedAt: "2025-12-05T..."
 * │   └── ...
 * └── admin/
 *     ├── admin_demo_com/
 *     │   ├── email: "admin@demo.com"
 *     │   ├── password: "admin123"
 *     │   ├── name: "Admin User"
 *     │   ├── role: "admin"
 *     │   ├── createdAt: "2025-12-05T..."
 *     │   └── updatedAt: "2025-12-05T..."
 *     └── ...
 */

import {
  registerUser,
  registerAdmin,
  loginUser,
  getUserByEmail,
  getAdminByEmail,
  updateUserData,
  updateAdminData,
  getAllUsers,
  getAllAdmins
} from '../firebase';

// ============================================
// EXAMPLE USAGE
// ============================================

/**
 * Example 1: Register a new user (artist)
 */
export const exampleRegisterUser = async () => {
  const userData = {
    email: "artist@demo.com",
    password: "password123",
    name: "Rahul Sharma",
    phone: "+91 9876543210",
    // Optional profile data
    personalInfo: {
      fullName: "Rahul Sharma",
      artistName: "DJ Rahul",
      dateOfBirth: "1995-05-15",
      gender: "Male",
      nationality: "Indian"
    },
    address: {
      street: "123 MG Road",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      postalCode: "400001"
    }
  };
  
  const result = await registerUser(userData);
  console.log('Register User Result:', result);
  return result;
};

/**
 * Example 2: Register a new admin
 */
export const exampleRegisterAdmin = async () => {
  const adminData = {
    email: "admin@demo.com",
    password: "admin123",
    name: "Admin User",
    phone: "+91 9999999999",
    department: "Music Management",
    permissions: ["approve_songs", "manage_users", "view_analytics"]
  };
  
  const result = await registerAdmin(adminData);
  console.log('Register Admin Result:', result);
  return result;
};

/**
 * Example 3: Login user (checks both users and admin)
 */
export const exampleLogin = async () => {
  // Login as artist
  const artistLogin = await loginUser("artist@demo.com", "password123");
  console.log('Artist Login:', artistLogin);
  
  // Login as admin
  const adminLogin = await loginUser("admin@demo.com", "admin123");
  console.log('Admin Login:', adminLogin);
  
  // Failed login
  const failedLogin = await loginUser("wrong@email.com", "wrongpass");
  console.log('Failed Login:', failedLogin);
  
  return { artistLogin, adminLogin, failedLogin };
};

/**
 * Example 4: Fetch user data
 */
export const exampleFetchUser = async () => {
  const result = await getUserByEmail("artist@demo.com");
  console.log('Fetch User Result:', result);
  return result;
};

/**
 * Example 5: Fetch admin data
 */
export const exampleFetchAdmin = async () => {
  const result = await getAdminByEmail("admin@demo.com");
  console.log('Fetch Admin Result:', result);
  return result;
};

/**
 * Example 6: Update user profile
 */
export const exampleUpdateUser = async () => {
  const updates = {
    profileCompleted: true,
    personalInfo: {
      fullName: "Rahul Sharma",
      artistName: "DJ Rahul Pro",
      dateOfBirth: "1995-05-15",
      gender: "Male",
      nationality: "Indian"
    },
    kycInfo: {
      panCard: "ABCDE1234F",
      aadharCard: "1234 5678 9012",
      verified: true
    },
    bankInfo: {
      accountHolderName: "Rahul Sharma",
      accountNumber: "1234567890",
      ifscCode: "SBIN0001234",
      bankName: "State Bank of India"
    }
  };
  
  const result = await updateUserData("artist@demo.com", updates);
  console.log('Update User Result:', result);
  return result;
};

/**
 * Example 7: Update admin data
 */
export const exampleUpdateAdmin = async () => {
  const updates = {
    department: "Content Management",
    permissions: ["approve_songs", "manage_users", "view_analytics", "manage_revenue"],
    lastLogin: new Date().toISOString()
  };
  
  const result = await updateAdminData("admin@demo.com", updates);
  console.log('Update Admin Result:', result);
  return result;
};

/**
 * Example 8: Get all users
 */
export const exampleGetAllUsers = async () => {
  const result = await getAllUsers();
  console.log('All Users:', result);
  return result;
};

/**
 * Example 9: Get all admins
 */
export const exampleGetAllAdmins = async () => {
  const result = await getAllAdmins();
  console.log('All Admins:', result);
  return result;
};

/**
 * Run all examples
 */
export const runAllExamples = async () => {
  console.log('=== Firebase Realtime Database Examples ===\n');
  
  console.log('1. Registering User...');
  await exampleRegisterUser();
  
  console.log('\n2. Registering Admin...');
  await exampleRegisterAdmin();
  
  console.log('\n3. Testing Login...');
  await exampleLogin();
  
  console.log('\n4. Fetching User Data...');
  await exampleFetchUser();
  
  console.log('\n5. Fetching Admin Data...');
  await exampleFetchAdmin();
  
  console.log('\n6. Updating User...');
  await exampleUpdateUser();
  
  console.log('\n7. Updating Admin...');
  await exampleUpdateAdmin();
  
  console.log('\n8. Getting All Users...');
  await exampleGetAllUsers();
  
  console.log('\n9. Getting All Admins...');
  await exampleGetAllAdmins();
  
  console.log('\n=== All Examples Completed ===');
};

// Usage in your app:
// import { runAllExamples } from './utils/firebaseDemo';
// runAllExamples();
