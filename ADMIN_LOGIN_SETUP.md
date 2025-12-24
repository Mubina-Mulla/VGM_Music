# Admin Login Setup Guide

## What Was Fixed

Your admin users were created in Firebase Authentication but not in the Realtime Database. The login system checks both Authentication AND the Database for user roles.

## Changes Made

### 1. Fixed LoginPage.jsx
- Made `handleSubmit` async to properly await the login function
- Fixed role-based navigation to check for 'admin' role first

### 2. Created syncAdminUsers.js
- Utility script to sync your Firebase Authentication admin users to Realtime Database
- Adds admin data under `/admin/{uid}` path in the database

### 3. Updated main.jsx
- Added automatic sync on app startup

## How to Use

### Step 1: Run the App Once
```bash
npm run dev
```

This will automatically sync your admin users to the Realtime Database.

### Step 2: Check Console
You should see:
```
🔄 Syncing admin users to Realtime Database...
✅ Synced admin: rami@gmail.com
✅ Synced admin: azim@gmail.com
✅ Synced admin: mubina@gmail.com
🎉 All admin users synced successfully!
```

### Step 3: Comment Out the Sync (Important!)
After the first run, open `src/main.jsx` and comment out the sync:

```javascript
// Sync admin users to Realtime Database - run once
// import { syncAdminUsers } from './utils/syncAdminUsers.js'
// syncAdminUsers();
```

This prevents the sync from running every time you refresh the page.

### Step 4: Test Admin Login
1. Go to the login page
2. Use any of these credentials:
   - Email: `rami@gmail.com` / Password: (your password)
   - Email: `azim@gmail.com` / Password: (your password)
   - Email: `mubina@gmail.com` / Password: (your password)
3. You should be redirected to `/admin/dashboard`

## Verify in Firebase Console

Go to your Firebase Console → Realtime Database and you should see:

```
admin/
  ├── YwGUagZ34kNPSSUDsEhFY/
  │   ├── email: "rami@gmail.com"
  │   ├── name: "Rami"
  │   ├── role: "admin"
  │   └── ...
  ├── GNEUZxP2BbsL9lDaa4grnH/
  │   ├── email: "azim@gmail.com"
  │   └── ...
  └── lIAA7Zii4co3YmvlXTe9nCJLa2/
      ├── email: "mubina@gmail.com"
      └── ...
```

## How It Works

1. User enters email/password on login page
2. Firebase Authentication verifies credentials
3. System checks Realtime Database for user role:
   - Checks `/admin/{uid}` for admin role
   - Checks `/users/{uid}` for artist role
4. User is redirected based on their role:
   - Admin → `/admin/dashboard`
   - Artist → `/artist/dashboard`

## Troubleshooting

### "No role assigned in database" error
- Make sure you ran the app at least once to sync admin users
- Check Firebase Console to verify admin data exists

### Still redirected to wrong dashboard
- Clear browser cache and localStorage
- Log out and log in again

### Admin data not showing in database
- Check Firebase Realtime Database rules
- Make sure you have write permissions
