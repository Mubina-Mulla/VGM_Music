# 🚀 Quick Start - Firebase Setup

## Step 1: Initialize Database

Run this **ONCE** to create demo users in Firebase:

```javascript
// In src/main.jsx, add this line temporarily:
import { initializeFirebaseDatabase } from './utils/initializeFirebase';
initializeFirebaseDatabase(); // Run once, then comment out
```

## Step 2: Verify in Firebase Console

Visit: https://console.firebase.google.com/project/vgmmusicproject2/database

You should see:
```
vgmmusicproject2-default-rtdb
├── users/
│   └── artist_at_demo_com/
└── admin/
    └── admin_at_demo_com/
```

## Step 3: Test Login

Use these credentials:

**Artist Login:**
```
Email: artist@demo.com
Password: artist123
```

**Admin Login:**
```
Email: admin@demo.com
Password: admin123
```

## Step 4: Code Examples

### Register New User
```javascript
import { registerUser } from './firebase';

const newUser = {
  email: "myemail@example.com",
  password: "mypassword",
  name: "My Name",
  phone: "+91 1234567890"
};

const result = await registerUser(newUser);
console.log(result); // { success: true, user: {...} }
```

### Login
```javascript
import { loginUser } from './firebase';

const result = await loginUser("artist@demo.com", "artist123");

if (result.success) {
  console.log('Logged in as:', result.user.name);
  console.log('Role:', result.role); // 'artist' or 'admin'
}
```

### Update Profile
```javascript
import { updateUserData } from './firebase';

const updates = {
  profileCompleted: true,
  personalInfo: {
    fullName: "Rahul Sharma",
    artistName: "DJ Rahul"
  }
};

await updateUserData("artist@demo.com", updates);
```

## 📂 File Structure

```
src/
├── firebase.js                    ← All Firebase functions
├── context/
│   └── AuthContext.jsx            ← Uses Firebase for auth
└── utils/
    ├── initializeFirebase.js      ← Run once to seed data
    └── firebaseDemo.js            ← Examples of all functions
```

## 🔑 Key Functions

| Function | Purpose | Returns |
|----------|---------|---------|
| `registerUser(data)` | Create new artist | `{success, user}` |
| `registerAdmin(data)` | Create new admin | `{success, admin}` |
| `loginUser(email, pw)` | Login user/admin | `{success, user, role}` |
| `getUserByEmail(email)` | Get user data | `{success, user}` |
| `getAdminByEmail(email)` | Get admin data | `{success, admin}` |
| `updateUserData(email, data)` | Update user | `{success}` |
| `updateAdminData(email, data)` | Update admin | `{success}` |

## 🌐 Database URL

```
https://vgmmusicproject2-default-rtdb.firebaseio.com/
```

## 📖 Full Documentation

- **FIREBASE_GUIDE.md** - Complete usage guide
- **FIREBASE_ARCHITECTURE.md** - Database structure & Node.js code
- **src/utils/firebaseDemo.js** - Working examples

## ✅ Checklist

- [ ] Run `initializeFirebaseDatabase()` once
- [ ] Verify data in Firebase Console
- [ ] Test login with demo credentials
- [ ] Remove initialization call after first run
- [ ] Read FIREBASE_GUIDE.md for details

## 🆘 Troubleshooting

**Issue: Login not working**
- Check Firebase Console for user data
- Verify email/password match
- Check browser console for errors

**Issue: Data not saving**
- Check Firebase Console permissions
- Verify database URL is correct
- Look for error messages in console

**Issue: Functions not found**
- Verify import path: `import { ... } from './firebase'`
- Check firebase.js exports

## 🎯 What's Next?

1. ✅ Database initialized
2. ✅ Users can register/login
3. ⬜ Add Firebase Security Rules
4. ⬜ Migrate song data to Firebase
5. ⬜ Add real-time listeners

---

**Need Help?** Check FIREBASE_GUIDE.md for detailed documentation.
