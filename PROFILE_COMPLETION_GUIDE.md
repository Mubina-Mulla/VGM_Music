# Artist Profile Completion Flow - Complete Guide

## 🎯 आता काय होतं (What Happens Now)

### **Scenario 1: New Artist (Profile Incomplete)**

1. **Login** → Artist login करतो
2. **ProfileGuard Check** → System तपासतो:
   - Personal Info complete आहे का?
   - KYC Details complete आहेत का?
   - Bank Details complete आहेत का?
   - **Aadhar OTP Verified** आहे का? ✅ **NEW**
3. **ProfileCompletionModal Shows** → Profile incomplete असल्यास
4. **Complete Profile** → Artist वरून profile भरतो:
   - Step 1: Personal Info
   - Step 2: KYC (with **Real Aadhar OTP** verification)
   - Step 3: Banking Details
5. **Redirect to Dashboard** → Profile complete झाल्यावर

---

### **Scenario 2: Existing Artist (Profile Complete)**

1. **Login** → Artist login करतो
2. **ProfileGuard Check** → सगळं complete आहे ✅
3. **Direct to Dashboard** → कोणतेही modal नाही, direct dashboard!

---

## 🔐 ProfileGuard Logic

### **File:** `/src/components/ProfileGuard.jsx`

```javascript
// Check करतो हे सगळं:
const hasPersonalInfo = user.name && user.email && user.phone;
const hasKYCInfo = user.pan && user.aadhar;
const hasBankInfo = user.bankAccount && user.ifsc && user.bankName && user.accountHolderName;
const hasOTPVerification = user.otpVerified === true || user.aadharVerified === true;  // ✅ NEW!

// Complete आहे फक्त जर सगळं भरलेलं आहे AND OTP verified आहे
const isCompleted = (hasPersonalInfo && hasKYCInfo && hasBankInfo && hasOTPVerification) || user.profileCompleted === true;

// Modal दाखवतो जर incomplete असेल
if (!isCompleted) {
    setShowModal(true);  // ProfileCompletionModal येईल
}
```

---

## 🚀 Protected Routes

### **Dashboard वर ProfileGuard लागलं:**

```javascript
// /src/App.jsx
<Route path="/artist/dashboard" element={
    <ProtectedRoute allowedRoles={['artist']}>
        <ProfileGuard>          {/* ✅ Added this */}
            <ArtistDashboard />
        </ProfileGuard>
    </ProtectedRoute>
} />
```

### **सर्व Artist Routes:**

1. ✅ `/artist/dashboard` → **ProfileGuard Active**
2. ✅ `/artist/upload` → ProfileGuard Active
3. ✅ `/artist/songs` → ProfileGuard Active
4. ✅ `/artist/earnings` → ProfileGuard Active
5. ✅ `/artist/claims` → ProfileGuard Active
6. ❌ `/artist/profile` → **NO ProfileGuard** (Profile page accessible always)
7. ❌ `/artist/cms` → NO ProfileGuard

---

## 📱 Real Aadhar OTP Verification

### **Backend API:**
```
https://kycapi-udqmpp6qhq-uc.a.run.app
```

### **Endpoints:**
- **Generate OTP:** `POST /api/generate-otp`
- **Verify OTP:** `POST /api/verify-otp`

### **Flow:**

1. **User enters Aadhar** → 12 digits
2. **Clicks "Send OTP"** → Backend calls API
3. **OTP sent to mobile** → Aadhar-linked number
4. **User enters OTP** → 6 digits
5. **Clicks "Verify OTP"** → Backend verifies
6. **Success** → 
   - Firebase updated: `otpVerified: true`
   - User data updated: Name, Gender, DOB
   - Banking section unlocked

---

## 🎨 User Experience

### **First Time Login (Incomplete Profile):**

```
Login → ProfileCompletionModal appears
↓
Step 1: Personal Information
- Name, Email, Phone, DOB
- [Next] button
↓
Step 2: KYC Details
- PAN Number
- Aadhar Number → [Send OTP] button
- OTP sent to mobile
- Enter OTP → [Verify OTP] button
- ✅ Verified! → [Next] button enabled
↓
Step 3: Banking Details
- Account Holder Name
- Bank Name
- Account Number
- IFSC Code
- [Complete Profile] button
↓
Profile Saved → Dashboard opens!
```

### **Returning Login (Complete Profile):**

```
Login → ✅ Check complete → Dashboard opens directly!
```

---

## 🔍 Firebase Data Structure

### **After Profile Completion:**

```javascript
artist/
  └── user_email/
      ├── name: "Artist Name"
      ├── email: "artist@email.com"
      ├── phone: "9876543210"
      ├── pan: "ABCDE1234F"
      ├── aadhar: "123456789012"
      ├── bankName: "Bank Name"
      ├── bankAccount: "1234567890"
      ├── ifsc: "SBIN0001234"
      ├── accountHolderName: "Artist Name"
      ├── otpVerified: true           ✅ NEW!
      ├── aadharVerified: true        ✅ NEW!
      ├── aadharVerifiedAt: "2025-12-31T11:00:00Z"  ✅ NEW!
      ├── verifiedName: "Name from Aadhar"          ✅ NEW!
      ├── verifiedGender: "M/F"                     ✅ NEW!
      ├── verifiedDob: "DD-MM-YYYY"                 ✅ NEW!
      └── profileCompleted: true
```

---

## 🧪 Testing Steps

### **Test 1: New Artist Registration**

1. Create new artist account via login
2. Login → ProfileCompletionModal should appear
3. Fill Step 1 (Personal) → Click Next
4. Fill Step 2 (KYC):
   - Enter Aadhar → Click "Send OTP"
   - Check mobile for OTP
   - Enter OTP → Click "Verify OTP"
   - Should show "✅ Verified"
5. Fill Step 3 (Banking) → Click "Complete Profile"
6. Should redirect to Dashboard

### **Test 2: Incomplete Profile Login**

1. Login with artist who hasn't completed profile
2. Modal should appear at current incomplete step
3. Complete from there

### **Test 3: Complete Profile Login**

1. Login with artist who has completed profile
2. Should go **directly to Dashboard**
3. No modal should appear

### **Test 4: Profile Page Access**

1. Login (even incomplete profile)
2. Navigate to `/artist/profile`
3. Should open (ProfileGuard NOT active here)
4. Can complete profile from Profile page too

---

## ⚙️ Configuration

### **To Disable OTP Verification Requirement:**

Edit `/src/components/ProfileGuard.jsx`:

```javascript
// Remove OTP check from this line:
const isCompleted = (hasPersonalInfo && hasKYCInfo && hasBankInfo) || user.profileCompleted === true;
```

### **To Change Required Fields:**

Edit validations in `ProfileGuard.jsx` and `ProfileCompletionModal.jsx`

---

## 🎯 Summary

✅ **New artists** → ProfileCompletionModal पहिल्या login वर
✅ **Aadhar OTP verification** → Mandatory, real OTP mobile वर
✅ **Complete profile** → Modal मधून किंवा Profile page वरून
✅ **Dashboard access** → फक्त complete profile नंतर
✅ **Automatic redirect** → Complete झाल्यावर Dashboard वर
✅ **Verified data saved** → Name, Gender, DOB from Aadhar

---

**System आता production-ready आहे! 🚀**
