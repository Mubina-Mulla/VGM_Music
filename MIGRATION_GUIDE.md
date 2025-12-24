# Database Migration Guide

## ⚠️ **IMPORTANT: Read Before Proceeding**

This migration will restructure your entire Firebase Realtime Database. **DO NOT PROCEED without creating a backup first!**

---

## 📋 **What Will Change?**

### **Current Structure → New Structure**

#### **1. Admin**
```
OLD: admin/{uid}
NEW: admin/{emailKey}
```

#### **2. Artists**
```
OLD: artist/{emailKey}
     ├── uid, email, name, phone, role
     ├── pan, aadhar, bankAccount, ifsc
     └── profile data (all mixed)

NEW: artists/{emailKey}
     ├── uid, email, name, phone, role
     ├── profileCompleted, createdFromInquiry
     └── createdAt

     artistProfiles/{emailKey}
     ├── pan, aadhar
     ├── bank/
     │   ├── accountNumber
     │   ├── ifsc
     │   ├── bankName
     │   └── holderName
     └── address, updatedAt
```

#### **3. Songs**
```
OLD: songs/{songId}
     ├── title, artistEmail, status
     └── audioUrl, coverImageURL

NEW: songs/{emailKey}/{songName}
     ├── songId, title, status
     ├── songUrl, coverImage
     └── uploadedAt
```

#### **4. Payments**
```
OLD: paymentRequests/{emailKey}/{songKey}
     paymentHistory/{paymentId}

NEW: payments/
     ├── paymentRequests/{emailKey}/{requestId}
     ├── paymentHistory/{emailKey}/{paymentId}
     └── adminPayments/{emailKey}/{songName}/{paymentId}
```

#### **5. Inquiries**
```
OLD: inquiryCall/{id}

NEW: inquiryCall/{emailKey}
```

---

## 🚀 **Migration Steps:**

### **Step 1: Access Migration Page**

Browser में जाएं:
```
http://localhost:5173/database-migration
```

### **Step 2: Create Backup** ✅

1. Click **"Create Backup First"** button
2. Wait for backup to complete
3. Note the backup timestamp
4. **Verify** backup in Firebase Console:
   - Go to: `Database > _backups/backup_{timestamp}`
   - Confirm all data is there

### **Step 3: Run Migration** 🚀

1. Click **"Start Migration"** button
2. Wait for migration to complete
3. Watch the migration log for any errors
4. **DO NOT** close the browser during migration

### **Step 4: Verify New Structure** ✔️

Check Firebase Console:
```
✅ admin/{emailKey} exists
✅ artists/{emailKey} exists
✅ artistProfiles/{emailKey} exists
✅ songs/{emailKey}/{songName} exists
✅ payments/paymentRequests/{emailKey} exists
✅ payments/paymentHistory/{emailKey} exists
✅ payments/adminPayments/{emailKey} exists
✅ inquiryCall/{emailKey} exists
```

### **Step 5: Test Application** 🧪

1. **Login as Artist**
   - Check profile loads correctly
   - Check songs display properly
   - Check payments history shows

2. **Login as Admin**
   - Check dashboard loads
   - Check inquiry calls work
   - Check payments section works

3. **Test All Features**
   - Upload song
   - Request payment
   - Admin approve song
   - Admin make payment

---

## 🆘 **If Something Goes Wrong:**

### **Rollback Procedure:**

1. Go to Firebase Console
2. Navigate to: `Database > _backups/backup_{timestamp}`
3. Copy all data
4. **Manually restore** each collection:
   - Delete corrupted collection
   - Paste backup data

### **Or Use Firebase Import/Export:**

```bash
# Export backup (if configured)
firebase database:get /_backups/backup_{timestamp} > backup.json

# Import backup
firebase database:set / backup.json
```

---

## 📝 **After Migration:**

### **Old Data Cleanup (Optional)**

After verifying everything works:

1. Delete old collections:
   - `artist/` (keep `artists/`)
   - `songs/{songId}` (keep `songs/{emailKey}/`)
   - `paymentRequests/` (keep `payments/paymentRequests/`)
   - `paymentHistory/` (keep `payments/paymentHistory/`)

2. **Keep backups** for at least 30 days

---

## ⚙️ **Technical Details:**

### **Email Key Format:**
```javascript
// Example
email: "artist@demo.com"
emailKey: "artist_demo_com"

// Conversion
email.replace(/\./g, '_').replace(/@/g, '_at_')
```

### **Migration Functions:**
- `migrateArtists()` - Splits artist data into artists + artistProfiles
- `migrateSongs()` - Reorganizes songs by email and song name
- `migratePayments()` - Creates new payment structure
- `migrateInquiries()` - Uses email as key

---

## 📞 **Support:**

अगर कोई problem आए:

1. **Stop immediately**
2. **Don't delete anything**
3. **Check backup exists**
4. **Contact developer**
5. **Share error logs**

---

## ✅ **Checklist:**

Before migration:
- [ ] Backup created
- [ ] Backup verified in Firebase
- [ ] All users logged out
- [ ] No active operations running

After migration:
- [ ] New structure verified
- [ ] Artist login works
- [ ] Admin login works
- [ ] All features tested
- [ ] Old data backed up
- [ ] No errors in console

---

**🎯 Migration को carefully करें। एक बार migrate हो गया तो वापस automated तरीके से नहीं हो सकता।**
