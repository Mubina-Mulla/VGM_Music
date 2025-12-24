# Firebase Realtime Database Integration

## 📁 Database Structure

Your Firebase Realtime Database is structured as follows:

```
https://vgmmusicproject2-default-rtdb.firebaseio.com/
│
├── users/                          # All artist users stored here
│   ├── artist_at_demo_com/         # Email with dots/@ replaced by underscores
│   │   ├── email: "artist@demo.com"
│   │   ├── password: "artist123"
│   │   ├── name: "Rahul Sharma"
│   │   ├── phone: "+91 9876543210"
│   │   ├── role: "artist"
│   │   ├── status: "active"
│   │   ├── profileCompleted: false
│   │   ├── createdAt: "2025-12-05T..."
│   │   ├── updatedAt: "2025-12-05T..."
│   │   ├── personalInfo: {
│   │   │   fullName: "Rahul Sharma",
│   │   │   artistName: "DJ Rahul",
│   │   │   dateOfBirth: "1995-05-15",
│   │   │   gender: "Male",
│   │   │   nationality: "Indian"
│   │   │ }
│   │   ├── address: {
│   │   │   street: "123 MG Road",
│   │   │   city: "Mumbai",
│   │   │   state: "Maharashtra",
│   │   │   country: "India",
│   │   │   postalCode: "400001"
│   │   │ }
│   │   ├── kycInfo: {
│   │   │   panCard: "ABCDE1234F",
│   │   │   aadharCard: "1234 5678 9012",
│   │   │   verified: false
│   │   │ }
│   │   └── bankInfo: {
│   │       accountHolderName: "Rahul Sharma",
│   │       accountNumber: "1234567890",
│   │       ifscCode: "SBIN0001234",
│   │       bankName: "State Bank of India"
│   │     }
│   └── [other users...]
│
└── admin/                          # All admin users stored here
    ├── admin_at_demo_com/          # Email with dots/@ replaced by underscores
    │   ├── email: "admin@demo.com"
    │   ├── password: "admin123"
    │   ├── name: "Admin User"
    │   ├── phone: "+91 9999999999"
    │   ├── role: "admin"
    │   ├── status: "active"
    │   ├── createdAt: "2025-12-05T..."
    │   ├── updatedAt: "2025-12-05T..."
    │   ├── department: "Music Management"
    │   └── permissions: [
    │       "approve_songs",
    │       "reject_songs",
    │       "manage_users",
    │       "view_analytics"
    │     ]
    └── [other admins...]
```

## 🚀 Quick Start

### 1. Initialize Firebase Database (Run Once)

```javascript
// In src/main.jsx or src/App.jsx
import { initializeFirebaseDatabase } from './utils/initializeFirebase';

// Run this ONCE when you first set up the app
// Comment it out after the first successful run
initializeFirebaseDatabase();
```

This will create the initial demo users:
- **Artist**: `artist@demo.com` / `artist123`
- **Admin**: `admin@demo.com` / `admin123`

### 2. Available Functions

All Firebase functions are exported from `src/firebase.js`:

```javascript
import {
  registerUser,      // Register new artist user
  registerAdmin,     // Register new admin user
  loginUser,         // Login (checks both users and admin)
  getUserByEmail,    // Fetch user data
  getAdminByEmail,   // Fetch admin data
  updateUserData,    // Update user data
  updateAdminData,   // Update admin data
  getAllUsers,       // Get all users
  getAllAdmins       // Get all admins
} from './firebase';
```

## 📝 Usage Examples

### Register a New User (Artist)

```javascript
import { registerUser } from './firebase';

const handleRegister = async () => {
  const userData = {
    email: "newartist@example.com",
    password: "securepassword",
    name: "John Doe",
    phone: "+91 9876543210"
  };
  
  const result = await registerUser(userData);
  
  if (result.success) {
    console.log('User registered:', result.user);
  } else {
    console.error('Registration failed:', result.error);
  }
};
```

### Login User/Admin

```javascript
import { loginUser } from './firebase';

const handleLogin = async () => {
  const result = await loginUser("artist@demo.com", "artist123");
  
  if (result.success) {
    console.log('Login successful!');
    console.log('User:', result.user);
    console.log('Role:', result.role); // 'artist' or 'admin'
  } else {
    console.error('Login failed:', result.error);
  }
};
```

### Fetch User Data

```javascript
import { getUserByEmail } from './firebase';

const fetchUser = async () => {
  const result = await getUserByEmail("artist@demo.com");
  
  if (result.success) {
    console.log('User data:', result.user);
  } else {
    console.error('User not found:', result.error);
  }
};
```

### Update User Profile

```javascript
import { updateUserData } from './firebase';

const updateProfile = async () => {
  const updates = {
    profileCompleted: true,
    personalInfo: {
      fullName: "Rahul Sharma",
      artistName: "DJ Rahul Pro",
      dateOfBirth: "1995-05-15"
    },
    kycInfo: {
      panCard: "ABCDE1234F",
      aadharCard: "1234 5678 9012",
      verified: true
    }
  };
  
  const result = await updateUserData("artist@demo.com", updates);
  
  if (result.success) {
    console.log('Profile updated successfully');
  } else {
    console.error('Update failed:', result.error);
  }
};
```

## 🔐 Authentication Flow

### Current Implementation (AuthContext.jsx)

The `AuthContext` now uses Firebase for authentication:

```javascript
// src/context/AuthContext.jsx

import { loginUser, registerUser, updateUserData } from '../firebase';

// Login - checks Firebase database
const login = async (email, password) => {
  const result = await loginUser(email, password);
  if (result.success) {
    setUser(result.user);
    setIsAuthenticated(true);
    return { success: true, user: result.user };
  }
  return { success: false, message: result.error };
};

// Register - creates user in Firebase
const register = async (userData) => {
  const result = await registerUser(userData);
  if (result.success) {
    setUser(result.user);
    setIsAuthenticated(true);
    return { success: true, user: result.user };
  }
  return { success: false, message: result.error };
};

// Update Profile - saves to Firebase
const updateProfile = async (updates) => {
  const result = await updateUserData(user.email, updates);
  if (result.success) {
    setUser({ ...user, ...updates });
  }
  return result;
};
```

## 📂 File Structure

```
src/
├── firebase.js                      # Firebase config & all functions
├── context/
│   └── AuthContext.jsx              # Authentication using Firebase
└── utils/
    ├── initializeFirebase.js        # Initialize database with demo data
    └── firebaseDemo.js              # Example usage of all functions
```

## 🔑 Key Concepts

### Email Sanitization

Firebase Realtime Database keys cannot contain `.` or `@` symbols, so emails are sanitized:

```javascript
// Email: artist@demo.com
// Firebase Key: artist_at_demo_com

const sanitizeEmail = (email) => {
  return email.replace(/\./g, '_').replace(/@/g, '_at_');
};
```

### Data Structure

- **Users** are stored under `/users/{sanitized_email}/`
- **Admins** are stored under `/admin/{sanitized_email}/`
- Each record includes `createdAt` and `updatedAt` timestamps
- Passwords are stored (in production, use Firebase Authentication for hashing)

## 🧪 Testing

Run the demo examples to test all functions:

```javascript
import { runAllExamples } from './utils/firebaseDemo';

// Run all Firebase function examples
runAllExamples();
```

This will:
1. Register a user
2. Register an admin
3. Test login
4. Fetch user/admin data
5. Update user/admin data
6. Get all users/admins

## 🔒 Security Notes

### Current Implementation
- Passwords are stored in plain text (for demo purposes only)
- No authentication tokens or sessions

### Production Recommendations
1. **Use Firebase Authentication** instead of storing passwords
2. **Add Firebase Security Rules** to restrict database access
3. **Use environment variables** for Firebase config
4. **Implement proper session management**
5. **Add input validation and sanitization**

### Example Security Rules

```json
{
  "rules": {
    "users": {
      "$userId": {
        ".read": "auth != null && (auth.uid == $userId || root.child('admin/' + auth.uid).exists())",
        ".write": "auth != null && auth.uid == $userId"
      }
    },
    "admin": {
      "$adminId": {
        ".read": "auth != null && root.child('admin/' + auth.uid).exists()",
        ".write": "auth != null && auth.uid == $adminId"
      }
    }
  }
}
```

## 📊 Database Console

View and manage your data at:
https://console.firebase.google.com/project/vgmmusicproject2/database/vgmmusicproject2-default-rtdb/data

## 🛠️ Troubleshooting

### Issue: Data not saving
- Check Firebase console for errors
- Verify database URL is correct
- Ensure Firebase SDK is properly initialized

### Issue: Login not working
- Verify user exists in Firebase console
- Check email/password match
- Look for console errors

### Issue: Email sanitization errors
- Ensure email format is valid
- Check sanitization logic in firebase.js

## 🎯 Next Steps

1. ✅ Initialize database with demo data
2. ✅ Test login with demo credentials
3. ⬜ Add Firebase Authentication (optional but recommended)
4. ⬜ Implement security rules
5. ⬜ Add real-time listeners for live updates
6. ⬜ Migrate localStorage song data to Firebase

## 📞 Support

For Firebase-related issues:
- Firebase Documentation: https://firebase.google.com/docs/database
- Firebase Console: https://console.firebase.google.com

## Demo Credentials

**Artist Login:**
- Email: `artist@demo.com`
- Password: `artist123`

**Admin Login:**
- Email: `admin@demo.com`
- Password: `admin123`
