# 🔐 COMPLETE ARTIST LOGIN CREDENTIALS

## ✅ Artists with Working Passwords

### 1. asim bhagwan
- **Email:** `asim@gmail.com`
- **Password:** `123456`
- **Status:** ✅ Profile Completed
- **UID:** 07en9UhHqWN0bwy0xtKxsMY9SM12

### 2. Tushar Patil (pawartushar)
- **Email:** `pawartushar710@gmail.com`
- **Password:** `4040404`
- **Status:** ✅ Profile Completed
- **UID:** 7d94mFg7toMZCCwyiKcASOz2Gjq1

### 3. gigi
- **Email:** `gigigi@gmail.com`
- **Password:** `123456`
- **Status:** ❌ Profile Not Completed (will see form)
- **UID:** CeNaVlzopYRTgBkKjFyZhv5H0z02

### 4. Umair Borkar
- **Email:** `uborkar100@gmail.com`
- **Password:** `121212`
- **Status:** ❌ Profile Not Completed (will see form)
- **UID:** MEcB9zEKLATPVJxZuWAc1iQFeuk2

### 5. gaga
- **Email:** `ga@gmail.com`
- **Password:** `123456`
- **Status:** ❌ Profile Not Completed (will see form)
- **UID:** nf8NzufcJRYTRjrqG3HX1Ado4rH3

### 6. Mubina Mulla
- **Email:** `mubinamulla15@gmail.com`
- **Password:** `123456`
- **Status:** ❌ Profile Not Completed (will see form)
- **UID:** nkf9Ww1PTYY5DpiE3ASqGGNQCpi1

---

## ⚠️ Artists WITHOUT Passwords in Database

These artists exist but don't have passwords stored. You need to either:
1. Set their Firebase Authentication password manually
2. Use the default password: `artist123` (if it was set during creation)

### 7. Tushar Pawar
- **Email:** `tushar@gmail.com`
- **Password:** ❌ NOT IN DATABASE
- **Try:** `artist123` or reset password
- **UID:** RgVSOLyKuvbct9H1Qhe9Xhf53lD2

### 8. Nilesh Jadhav
- **Email:** `nilesh01@gmail.com`
- **Password:** ❌ NOT IN DATABASE
- **Try:** `artist123` or reset password
- **UID:** UuNxlzBMMoULb5C0xqec0n9wvBH2

### 9. Dipak Jadhav (dj01) ← YOU TRIED THIS ONE
- **Email:** `dj01@gmail.com`
- **Password:** ❌ NOT IN DATABASE
- **Try:** `artist123` or reset password
- **UID:** pz3sDPwmiYRPHFmyUOQZNUDTFmU2

### 10. Shrijeet mane
- **Email:** `chudmungeshreyas0096@gmail.com`
- **Password:** ❌ NOT IN DATABASE
- **Try:** `artist123` or reset password
- **UID:** qMbsWeZVJthyYHkIhjnq2Wtvfsv2

### 11. Imtiyaj Panhalkar
- **Email:** `imtiyajajijpanhalkar@gmail.com`
- **Password:** ❌ NOT IN DATABASE
- **Try:** `artist123` or reset password
- **UID:** y3rUL36r0hTTWsgBRjcH4mTlYU52

---

## 🎯 WORKING LOGINS - READY TO USE NOW!

### ✅ These Work Right Now:

```
1. asim@gmail.com / 123456
2. pawartushar710@gmail.com / 4040404
3. gigigi@gmail.com / 123456
4. uborkar100@gmail.com / 121212
5. ga@gmail.com / 123456
6. mubinamulla15@gmail.com / 123456
```

---

## 🚀 Quick Test

### Test with asim (Profile Already Completed):
```
1. Go to: http://localhost:3000/login
2. Email: asim@gmail.com
3. Password: 123456
4. Click Sign In
5. ✅ Goes directly to dashboard (no profile form)
```

### Test with gigi (Profile Not Completed):
```
1. Go to: http://localhost:3000/login
2. Email: gigigi@gmail.com
3. Password: 123456
4. Click Sign In
5. 📝 Profile form appears (3 steps)
6. Complete all steps
7. Goes to dashboard
8. Logout and login again
9. ✅ No form this time! Goes directly to dashboard
```

---

## 🔧 For Artists Without Passwords

For artists 7-11 (without passwords), you have 3 options:

### Option 1: Try Default Password
Try logging in with password: `artist123`

### Option 2: Check Firebase Console
1. Go to Firebase Console
2. Click Authentication
3. Find the user by email
4. See/Reset their password

### Option 3: Reset Password via Email
Firebase can send password reset emails to users

---

## ❌ Why dj01@gmail.com Shows "Invalid Credentials"

The error you're seeing:
```
FirebaseError: Firebase: Error (auth/invalid-credential)
```

This means:
- ✅ Email exists in Firebase Authentication
- ❌ Password is wrong
- ❌ Password not stored in database

**Solution:** The password for dj01@gmail.com is in Firebase Authentication but NOT in your database. You need to either remember it or reset it in Firebase Console.

---

## 📊 Summary

| Email | Password | Works? | Profile Done? |
|-------|----------|--------|---------------|
| asim@gmail.com | 123456 | ✅ | ✅ |
| pawartushar710@gmail.com | 4040404 | ✅ | ✅ |
| gigigi@gmail.com | 123456 | ✅ | ❌ |
| uborkar100@gmail.com | 121212 | ✅ | ❌ |
| ga@gmail.com | 123456 | ✅ | ❌ |
| mubinamulla15@gmail.com | 123456 | ✅ | ❌ |
| tushar@gmail.com | ❓ Unknown | ⚠️ | ❌ |
| nilesh01@gmail.com | ❓ Unknown | ⚠️ | ❌ |
| dj01@gmail.com | ❓ Unknown | ⚠️ | ❌ |
| chudmungeshreyas0096@gmail.com | ❓ Unknown | ⚠️ | ❌ |
| imtiyajajijpanhalkar@gmail.com | ❓ Unknown | ⚠️ | ❌ |

---

## 🎉 What Works Now

✅ **6 artists can login immediately** with the passwords above
✅ Profile completion system working
✅ Form shows only once
✅ After completing profile, form never shows again
✅ All data saves to Firebase

---

## 🌐 Login URL

Your app should be running at one of these:
- http://localhost:3000/login
- http://localhost:3001/login
- http://localhost:5173/login (Vite default)

Check your terminal to see which port is actually running!
