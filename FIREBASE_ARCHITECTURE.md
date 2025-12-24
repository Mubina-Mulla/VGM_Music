# Firebase Realtime Database - Node.js Implementation Guide

## 🏗️ Database Architecture

```
Firebase Realtime Database
URL: https://vgmmusicproject2-default-rtdb.firebaseio.com/

Root
 │
 ├── users/                                    [Node for all artists]
 │    │
 │    ├── artist_at_demo_com/                  [User ID: email sanitized]
 │    │    ├── email: "artist@demo.com"
 │    │    ├── password: "artist123"
 │    │    ├── name: "Rahul Sharma"
 │    │    ├── phone: "+91 9876543210"
 │    │    ├── role: "artist"
 │    │    ├── status: "active"
 │    │    ├── profileCompleted: false
 │    │    ├── createdAt: "2025-12-05T10:30:00.000Z"
 │    │    ├── updatedAt: "2025-12-05T10:30:00.000Z"
 │    │    ├── personalInfo/
 │    │    │    ├── fullName: "Rahul Sharma"
 │    │    │    ├── artistName: "DJ Rahul"
 │    │    │    ├── dateOfBirth: "1995-05-15"
 │    │    │    ├── gender: "Male"
 │    │    │    └── nationality: "Indian"
 │    │    ├── address/
 │    │    │    ├── street: "123 MG Road"
 │    │    │    ├── city: "Mumbai"
 │    │    │    ├── state: "Maharashtra"
 │    │    │    ├── country: "India"
 │    │    │    └── postalCode: "400001"
 │    │    ├── kycInfo/
 │    │    │    ├── panCard: "ABCDE1234F"
 │    │    │    ├── aadharCard: "1234 5678 9012"
 │    │    │    └── verified: false
 │    │    └── bankInfo/
 │    │         ├── accountHolderName: "Rahul Sharma"
 │    │         ├── accountNumber: "1234567890"
 │    │         ├── ifscCode: "SBIN0001234"
 │    │         └── bankName: "State Bank of India"
 │    │
 │    └── [other_user_emails...]
 │
 └── admin/                                     [Node for all admins]
      │
      ├── admin_at_demo_com/                    [Admin ID: email sanitized]
      │    ├── email: "admin@demo.com"
      │    ├── password: "admin123"
      │    ├── name: "Admin User"
      │    ├── phone: "+91 9999999999"
      │    ├── role: "admin"
      │    ├── status: "active"
      │    ├── createdAt: "2025-12-05T10:30:00.000Z"
      │    ├── updatedAt: "2025-12-05T10:30:00.000Z"
      │    ├── department: "Music Management"
      │    ├── adminLevel: "super_admin"
      │    ├── lastLogin: "2025-12-05T10:30:00.000Z"
      │    └── permissions/
      │         ├── 0: "approve_songs"
      │         ├── 1: "reject_songs"
      │         ├── 2: "manage_users"
      │         ├── 3: "view_analytics"
      │         ├── 4: "manage_revenue"
      │         └── 5: "manage_content"
      │
      └── [other_admin_emails...]
```

## 📦 Complete Node.js/React Implementation

### 1. Firebase Configuration (`src/firebase.js`)

```javascript
import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, get, update } from "firebase/database";

// Firebase Configuration
const firebaseConfig = {
  databaseURL: "https://vgmmusicproject2-default-rtdb.firebaseio.com",
  // ... other config
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Helper: Sanitize email for Firebase key
const sanitizeEmail = (email) => {
  return email.replace(/\./g, '_').replace(/@/g, '_at_');
};

// ============================================
// REGISTER USER (creates under /users/)
// ============================================
export const registerUser = async (userData) => {
  const userId = sanitizeEmail(userData.email);
  const userRef = ref(database, `users/${userId}`);
  
  const newUser = {
    ...userData,
    role: 'artist',
    status: 'active',
    profileCompleted: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  await set(userRef, newUser);
  return { success: true, user: newUser };
};

// ============================================
// REGISTER ADMIN (creates under /admin/)
// ============================================
export const registerAdmin = async (adminData) => {
  const adminId = sanitizeEmail(adminData.email);
  const adminRef = ref(database, `admin/${adminId}`);
  
  const newAdmin = {
    ...adminData,
    role: 'admin',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  await set(adminRef, newAdmin);
  return { success: true, admin: newAdmin };
};

// ============================================
// LOGIN (checks both /users/ and /admin/)
// ============================================
export const loginUser = async (email, password) => {
  const userId = sanitizeEmail(email);
  
  // Check users node
  const userRef = ref(database, `users/${userId}`);
  const userSnapshot = await get(userRef);
  
  if (userSnapshot.exists()) {
    const userData = userSnapshot.val();
    if (userData.password === password) {
      return { success: true, user: userData, role: 'artist' };
    }
  }
  
  // Check admin node
  const adminRef = ref(database, `admin/${userId}`);
  const adminSnapshot = await get(adminRef);
  
  if (adminSnapshot.exists()) {
    const adminData = adminSnapshot.val();
    if (adminData.password === password) {
      return { success: true, user: adminData, role: 'admin' };
    }
  }
  
  return { success: false, error: 'Invalid credentials' };
};

// ============================================
// FETCH USER (from /users/)
// ============================================
export const getUserByEmail = async (email) => {
  const userId = sanitizeEmail(email);
  const userRef = ref(database, `users/${userId}`);
  const snapshot = await get(userRef);
  
  if (snapshot.exists()) {
    return { success: true, user: snapshot.val() };
  }
  return { success: false, error: 'User not found' };
};

// ============================================
// FETCH ADMIN (from /admin/)
// ============================================
export const getAdminByEmail = async (email) => {
  const adminId = sanitizeEmail(email);
  const adminRef = ref(database, `admin/${adminId}`);
  const snapshot = await get(adminRef);
  
  if (snapshot.exists()) {
    return { success: true, admin: snapshot.val() };
  }
  return { success: false, error: 'Admin not found' };
};

// ============================================
// UPDATE USER (in /users/)
// ============================================
export const updateUserData = async (email, updates) => {
  const userId = sanitizeEmail(email);
  const userRef = ref(database, `users/${userId}`);
  
  const updateData = {
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  await update(userRef, updateData);
  return { success: true };
};

// ============================================
// UPDATE ADMIN (in /admin/)
// ============================================
export const updateAdminData = async (email, updates) => {
  const adminId = sanitizeEmail(email);
  const adminRef = ref(database, `admin/${adminId}`);
  
  const updateData = {
    ...updates,
    updatedAt: new Date().toISOString()
  };
  
  await update(adminRef, updateData);
  return { success: true };
};

export { database };
```

### 2. Authentication Context (`src/context/AuthContext.jsx`)

```javascript
import { createContext, useContext, useState } from 'react';
import { loginUser, registerUser, updateUserData } from '../firebase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // LOGIN
  const login = async (email, password) => {
    const result = await loginUser(email, password);
    
    if (result.success) {
      const { password: _, ...userWithoutPassword } = result.user;
      setUser(userWithoutPassword);
      setIsAuthenticated(true);
      return { success: true, user: userWithoutPassword };
    }
    
    return { success: false, message: result.error };
  };

  // REGISTER
  const register = async (userData) => {
    const result = await registerUser(userData);
    
    if (result.success) {
      const { password: _, ...userWithoutPassword } = result.user;
      setUser(userWithoutPassword);
      setIsAuthenticated(true);
      return { success: true, user: userWithoutPassword };
    }
    
    return { success: false, message: result.error };
  };

  // UPDATE PROFILE
  const updateProfile = async (updates) => {
    const result = await updateUserData(user.email, updates);
    
    if (result.success) {
      setUser({ ...user, ...updates });
    }
    
    return result;
  };

  // LOGOUT
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      login, 
      register, 
      logout, 
      updateProfile 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

## 🚀 Usage Examples

### Register New User
```javascript
const result = await registerUser({
  email: "newuser@example.com",
  password: "password123",
  name: "John Doe",
  phone: "+91 9876543210"
});

// Creates: /users/newuser_at_example_com/
```

### Login User/Admin
```javascript
const result = await loginUser("artist@demo.com", "artist123");

if (result.success) {
  console.log(result.user);  // User data
  console.log(result.role);  // 'artist' or 'admin'
}
```

### Fetch User
```javascript
const result = await getUserByEmail("artist@demo.com");

if (result.success) {
  console.log(result.user);  // Full user data
}
```

### Update User Profile
```javascript
const result = await updateUserData("artist@demo.com", {
  profileCompleted: true,
  personalInfo: {
    fullName: "Rahul Sharma",
    artistName: "DJ Rahul Pro"
  }
});
```

## 🔑 Demo Credentials

**Artist:**
- Email: `artist@demo.com`
- Password: `artist123`
- Path: `/users/artist_at_demo_com/`

**Admin:**
- Email: `admin@demo.com`
- Password: `admin123`
- Path: `/admin/admin_at_demo_com/`

## 📊 View Database

Firebase Console:
https://console.firebase.google.com/project/vgmmusicproject2/database/vgmmusicproject2-default-rtdb/data

## ✅ Implementation Checklist

- [x] Firebase initialization
- [x] Email sanitization (dots → underscores, @ → _at_)
- [x] `/users/` node for artists
- [x] `/admin/` node for admins
- [x] Register function (creates user/admin)
- [x] Login function (checks both nodes)
- [x] Fetch function (get user/admin data)
- [x] Update function (modify user/admin data)
- [x] Timestamps (createdAt, updatedAt)
- [x] AuthContext integration
- [x] Demo data initialization

## 🎯 Next Steps

1. Run initialization script (see FIREBASE_GUIDE.md)
2. Test login with demo credentials
3. Verify data in Firebase Console
4. Add Firebase Security Rules (production)
5. Implement Firebase Authentication (recommended)
