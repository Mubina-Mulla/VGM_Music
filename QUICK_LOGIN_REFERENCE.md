# 🎯 QUICK REFERENCE - ARTIST LOGIN

## 🌐 Login URL
**http://localhost:3000/**

---

## ✅ WORKING CREDENTIALS (Copy & Paste)

### Artist 1 - asim (Profile Done)
```
Email: asim@gmail.com
Password: 123456
```
**Result:** ✅ Goes directly to dashboard (no form)

### Artist 2 - pawartushar (Profile Done)
```
Email: pawartushar710@gmail.com
Password: 4040404
```
**Result:** ✅ Goes directly to dashboard (no form)

### Artist 3 - gigi (Profile Not Done)
```
Email: gigigi@gmail.com
Password: 123456
```
**Result:** 📝 Shows profile form → Complete → Never shows again

### Artist 4 - Umair (Profile Not Done)
```
Email: uborkar100@gmail.com
Password: 121212
```
**Result:** 📝 Shows profile form → Complete → Never shows again

### Artist 5 - gaga (Profile Not Done)
```
Email: ga@gmail.com
Password: 123456
```
**Result:** 📝 Shows profile form → Complete → Never shows again

### Artist 6 - Mubina (Profile Not Done)
```
Email: mubinamulla15@gmail.com
Password: 123456
```
**Result:** 📝 Shows profile form → Complete → Never shows again

---

## ⚠️ PASSWORDS UNKNOWN (Try `artist123`)

### Artist 7 - Tushar Pawar
```
Email: tushar@gmail.com
Password: Try artist123 or check Firebase
```

### Artist 8 - Nilesh
```
Email: nilesh01@gmail.com
Password: Try artist123 or check Firebase
```

### Artist 9 - dj01 (YOU TRIED THIS)
```
Email: dj01@gmail.com
Password: Try artist123 or check Firebase
```
**Error you saw:** `auth/invalid-credential` = Wrong password

### Artist 10 - Shrijeet
```
Email: chudmungeshreyas0096@gmail.com
Password: Try artist123 or check Firebase
```

### Artist 11 - Imtiyaj
```
Email: imtiyajajijpanhalkar@gmail.com
Password: Try artist123 or check Firebase
```

---

## 🎯 RECOMMENDED TEST

**Test 1:** Login with asim
- Already has profile completed
- Will go straight to dashboard
- No form appears ✅

**Test 2:** Login with gigigi
- Profile not completed
- Will see 3-step form
- Complete it once
- Logout and login again
- Form won't appear anymore! ✅

---

## ❌ ERROR MEANINGS

### `auth/invalid-credential`
- Email exists ✅
- Password is WRONG ❌
- Try different password or reset in Firebase Console

### `Login successful, but no role assigned in database`
- Firebase Authentication worked ✅
- But UID mismatch in database ❌
- (Already fixed for asim!)

### `net::ERR_CONNECTION_REFUSED`
- Dev server not running ❌
- Run: `npm run dev`
- Server is NOW RUNNING at http://localhost:3000/ ✅

---

## 🚀 QUICK START

1. **Open:** http://localhost:3000/
2. **Use:** asim@gmail.com / 123456
3. **Login** → Dashboard appears
4. **Done!** ✅

---

**Read full details:** `WORKING_CREDENTIALS.md`
