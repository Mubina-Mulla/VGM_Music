# Firebase Authentication Error - Diagnosis and Fix

## 🔍 **Problem Identified**

You're getting the error: `Firebase: Error (auth/invalid-credential)`

### **Root Cause:**
The user you're trying to login with **does not exist** in Firebase Authentication. 

Firebase Authentication is separate from the Firebase Realtime Database:
- **Firebase Auth**: Manages user authentication (email/password credentials)
- **Firebase Database**: Stores user profile data

Your login code checks Firebase Auth FIRST, then looks up the user profile in the database.

---

## ✅ **Solution**

I've created a **Test User Setup** page to help you create test accounts properly.

### **How to Use:**

1. **Navigate to the setup page:**
   ```
   http://localhost:5173/test-users
   ```

2. **Create Test Admin:**
   - Default email: `admin@test.com`
   - Default password: `admin123`
   - Click "Create Admin"

3. **Create Test Artist:**
   - Default email: `artist@test.com`
   - Default password: `artist123`
   - Click "Create Artist"

4. **Login:**
   - Go back to `/login`
   - Use the credentials you just created

---

## 📋 **What the Setup Page Does:**

When you click "Create Admin" or "Create Artist", it:

1. **Creates the user in Firebase Authentication**
   - Uses `createUserWithEmailAndPassword()`
   - This gives the user a Firebase UID

2. **Stores profile data in the database**
   - Admin: stored at `admin/{uid}`
   - Artist: stored at `artist/{sanitizedEmail}`

3. **Confirms success**
   - Shows success/error messages
   - Logs details to browser console

---

## 🔧 **Technical Details**

### **Database Structure:**

```
vgmmusicproject2/
├── admin/
│   └── {uid}/
│       ├── email
│       ├── name
│       ├── role: "admin"
│       └── ...
│
├── artist/
│   └── {sanitizedEmail}/  (e.g., "test_artist@gmail_com")
│       ├── uid
│       ├── email
│       ├── name
│       ├── role: "artist"
│       ├── profileCompleted
│       └── ...
│
└── users/  (fallback for old data)
    └── {uid}/
        └── ...
```

### **Login Flow:**

```
1. User enters email/password
         ↓
2. Firebase Auth validates credentials
         ↓
3. If valid, get user UID
         ↓
4. Check database for user role:
   - Check admin/{uid}
   - Check artist/{sanitizedEmail}
   - Check users/{uid} (fallback)
         ↓
5. If found, login succeeds
6. If not found, show error
```

---

## 🚨 **Common Issues:**

### **Issue 1: Email already in use**
**Error:** `auth/email-already-in-use`  
**Solution:** User already exists. Try logging in with those credentials.

### **Issue 2: Weak password**
**Error:** `auth/weak-password`  
**Solution:** Password must be at least 6 characters long.

### **Issue 3: Invalid email format**
**Error:** `auth/invalid-email`  
**Solution:** Check the email format (must contain @ and domain).

---

## 🎯 **Next Steps:**

1. Visit `/test-users` to create test accounts
2. Try logging in with those credentials
3. Check browser console for detailed logs
4. If errors persist, check Firebase Console:
   - Go to: https://console.firebase.google.com/
   - Select project: vgmmusicproject2
   - Navigate to: Authentication → Users
   - Verify users were created

---

## 🛠️ **Files Created/Modified:**

- ✅ `/src/utils/testAuth.js` - Helper functions to create test users
- ✅ `/src/pages/TestUserSetup.jsx` - UI page to create test users
- ✅ `/src/App.jsx` - Added route for `/test-users`

---

## 📞 **Still Having Issues?**

Check these things:

1. **Firebase Console**: Verify users exist in Authentication
2. **Database Rules**: Make sure you have read/write permissions
3. **Browser Console**: Look for detailed error logs
4. **Network Tab**: Check if API calls are succeeding

---

**Happy Testing! 🚀**
