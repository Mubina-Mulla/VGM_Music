# Artist Profile Completion System

## 📋 Overview

This document explains the complete artist profile system that ensures:
- ✅ Profile data is saved to Firebase permanently
- ✅ Profile form only shows once per artist
- ✅ All data is stored in organized Firebase nodes
- ✅ Profile status persists across login sessions

## 🔥 Firebase Data Structure

### Artist Node Structure
```
firebase
└── artist
    └── {uid}
        ├── email: "artist@example.com"
        ├── name: "Artist Name"
        ├── phone: "+91 9876543210"
        ├── profilePhoto: "base64 or URL"
        ├── profileCompleted: true
        ├── profileCompletedDate: "2025-12-11T..."
        ├── role: "artist"
        └── profile
            ├── personal
            │   ├── name: "Artist Name"
            │   ├── email: "artist@example.com"
            │   ├── phone: "+91 9876543210"
            │   └── profilePhoto: "base64 or URL"
            ├── kyc
            │   ├── pan: "ABCDE1234F"
            │   └── aadhar: "123456789012"
            ├── banking
            │   ├── accountHolderName: "Artist Name"
            │   ├── bankName: "State Bank of India"
            │   ├── bankAccount: "1234567890"
            │   └── ifsc: "SBIN0001234"
            └── updatedAt: "2025-12-11T..."
```

### Why This Structure?

1. **Top-level artist data** - Quick access to essential info (name, email, profileCompleted)
2. **Nested profile node** - Organized detailed data (personal, KYC, banking)
3. **Separation of concerns** - Sensitive data in separate sub-nodes
4. **Easy querying** - Check `profileCompleted` without loading all profile data

## 🔄 How It Works

### 1. Artist Logs In
```javascript
// AuthContext.jsx - login function
const artistRef = ref(database, "artist/" + fbUser.uid);
const artistSnap = await get(artistRef);

const finalUser = {
    ...artistData,
    uid: fbUser.uid,
    email: fbUser.email,
    role: "artist",
    profileCompleted: artistData.profileCompleted || false // ⭐ Key check
};
```

### 2. ProfileGuard Checks Status
```javascript
// ProfileGuard.jsx
useEffect(() => {
    if (user && user.role === 'artist') {
        if (user.profileCompleted !== true) {
            setShowModal(true); // Show form if not completed
        } else {
            setShowModal(false); // Don't show if already completed
        }
    }
}, [user]);
```

### 3. Artist Completes Profile
```javascript
// ProfileCompletionModal.jsx
const handleSubmit = async () => {
    // Save to Firebase
    const artistRef = ref(database, `artist/${user.uid}`);
    
    // Update main artist node
    await update(artistRef, {
        profileCompleted: true, // ⭐ Mark as completed
        profileCompletedDate: new Date().toISOString(),
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        profilePhoto: photoPreview
    });

    // Create detailed profile sub-node
    const profileRef = ref(database, `artist/${user.uid}/profile`);
    await update(profileRef, {
        personal: { name, email, phone, profilePhoto },
        kyc: { pan, aadhar },
        banking: { accountHolderName, bankName, bankAccount, ifsc },
        updatedAt: new Date().toISOString()
    });
};
```

### 4. On Next Login
- Login fetches `profileCompleted: true` from Firebase
- ProfileGuard sees `profileCompleted === true`
- Modal is NOT shown ✅
- Artist goes directly to dashboard

## 🎯 Key Features

### 1. Persistent Storage
- All data saved to Firebase Realtime Database
- Survives browser refresh, logout, and re-login
- No dependency on localStorage alone

### 2. Multiple Artists Support
Each artist has unique UID-based node:
```
artist/
  ├── abc123/ (pawartushar)
  │   ├── profileCompleted: true
  │   └── profile/...
  ├── def456/ (another artist)
  │   ├── profileCompleted: false
  │   └── profile/...
  └── ghi789/ (yet another)
      ├── profileCompleted: true
      └── profile/...
```

### 3. Data Organization
**Public data** (top-level):
- name, email, phone
- profileCompleted flag
- profilePhoto

**Sensitive data** (profile sub-node):
- KYC: PAN, Aadhar
- Banking: Account details, IFSC

## 🧪 Testing

### Check Artist Profile Status
```bash
node checkArtistProfile.js
```

This script shows:
- All artists in Firebase
- Their profile completion status
- Whether they have profile data

### Manual Testing Steps

1. **First Login (New Artist)**
   - Login with artist credentials
   - Should see profile completion modal
   - Complete all 3 steps (Personal, KYC, Banking)
   - Submit form
   - Should go to dashboard

2. **Logout and Re-login**
   - Logout from dashboard
   - Login again with same credentials
   - Should NOT see profile modal
   - Should go directly to dashboard ✅

3. **Check Firebase Console**
   - Go to Firebase Console
   - Navigate to Realtime Database
   - Look for `artist/{uid}`
   - Verify `profileCompleted: true`
   - Check `profile` sub-node has all data

## 🛠️ Modified Files

### 1. ProfileCompletionModal.jsx
- Added Firebase imports
- Made `handleSubmit` async
- Saves to `artist/{uid}` main node
- Saves to `artist/{uid}/profile` sub-node
- Shows error if Firebase save fails

### 2. ProfileGuard.jsx
- Improved condition check
- Made `handleProfileComplete` async
- Explicitly checks `profileCompleted !== true`

### 3. AuthContext.jsx
- Loads `profileCompleted` flag during login
- Updates both localStorage and Firebase
- Adds `updatedAt` timestamp on updates

## 📊 Data Flow Diagram

```
Login
  ↓
Fetch from Firebase (artist/{uid})
  ↓
Check profileCompleted flag
  ↓
┌─────────────────┬─────────────────┐
│ true            │ false           │
│ (completed)     │ (not completed) │
├─────────────────┼─────────────────┤
│ Go to Dashboard │ Show Modal      │
│                 │       ↓         │
│                 │ Complete Form   │
│                 │       ↓         │
│                 │ Save to Firebase│
│                 │       ↓         │
│                 │ Set flag = true │
│                 │       ↓         │
│                 │ Go to Dashboard │
└─────────────────┴─────────────────┘
```

## 🔐 Security Considerations

1. **Sensitive Data**
   - KYC and banking details in separate node
   - Can add Firebase security rules

2. **Validation**
   - Client-side validation for PAN, Aadhar, IFSC
   - Can add server-side validation

3. **Access Control**
   - Each artist can only access their own UID
   - Admin can view all artists

## 🚀 Usage for Different Artists

### For pawartushar
```javascript
// Login: pawartushar@example.com
// UID: xyz123
// Firebase path: artist/xyz123
// After profile completion: profileCompleted = true
```

### For Any New Artist
1. Register new artist account
2. Login with credentials
3. Complete profile form (one-time)
4. All future logins skip the form

## 📝 Notes

- Profile can be updated later from Profile page
- Dashboard shows profile completion status
- Admin can view all artist profiles
- Data is backed up in Firebase (not just browser)

## 🐛 Troubleshooting

**Profile modal shows again after completing:**
- Check Firebase Console for `profileCompleted` flag
- Verify it's set to `true` (boolean, not string)
- Check browser console for any errors

**Data not saving:**
- Check Firebase permissions
- Verify internet connection
- Look for errors in browser console

**Profile data missing:**
- Run `node checkArtistProfile.js`
- Check if data exists in Firebase
- Verify correct UID is being used
