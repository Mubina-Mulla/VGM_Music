# Profile Completion - Testing Guide

## Current Situation ✅

**Pawartushar (Tushar Patil)** has completed the profile!
- ✅ `profileCompleted: true` 
- ✅ Basic info saved (name, email, phone)
- ❌ But detailed profile data (KYC, Banking) is missing

**Why?** The profile was completed before the new detailed profile structure was added.

## Solution Options

### Option 1: Reset and Re-Complete (Recommended for Testing) 🔄

This lets pawartushar see the form again and complete it with all details.

**Steps:**

1. **Reset the profile flag:**
   ```bash
   node resetArtistProfile.js 7d94mFg7toMZCCwyiKcASOz2Gjq1
   ```

2. **Logout from the app:**
   - Go to http://localhost:3001/
   - Click logout

3. **Login again with pawartushar credentials:**
   - Email: pawartushar710@gmail.com
   - Password: [your password]

4. **Complete the 3-step form:**
   - Step 1: Personal Info (name, email, phone)
   - Step 2: KYC Details (PAN, Aadhar)
   - Step 3: Banking (account details, IFSC)

5. **Submit and verify:**
   ```bash
   node viewArtistProfile.js 7d94mFg7toMZCCwyiKcASOz2Gjq1
   ```

### Option 2: Manually Add Profile Data 📝

If you want to keep the current status and just add the missing data:

```bash
node addProfileData.js 7d94mFg7toMZCCwyiKcASOz2Gjq1
```

This will prompt you to enter all the details and save them to Firebase.

## For Other Artists (New Users) 👥

For artists like:
- gigigi@gmail.com (gigi)
- uborkar100@gmail.com (Umair Borkar)
- tushar@gmail.com (Tushar Pawar)
- etc.

**They will see the profile form automatically because:**
- `profileCompleted: false` for all of them
- When they login, ProfileGuard will show the modal
- After completion, they won't see it again

### Testing with New Artist:

1. **Login with any artist that has `profileCompleted: false`:**
   ```
   Example: tushar@gmail.com
   ```

2. **You'll automatically see the 3-step profile form**

3. **Complete all steps:**
   - Personal Information
   - KYC Details  
   - Bank Account Details

4. **Click "Complete Profile"**

5. **Verify the data was saved:**
   ```bash
   # First, get all artists and find the UID
   node checkArtistProfile.js
   
   # Then view specific artist profile
   node viewArtistProfile.js <UID>
   ```

6. **Test persistence:**
   - Logout
   - Login again
   - ✅ Form should NOT appear
   - ✅ Goes directly to dashboard

## Complete Firebase Structure 🔥

After profile completion, each artist will have:

```
artist/
  └── 7d94mFg7toMZCCwyiKcASOz2Gjq1/  (pawartushar)
      ├── email: "pawartushar710@gmail.com"
      ├── name: "Tushar Patil"
      ├── phone: "9623561301"
      ├── profileCompleted: true
      ├── profileCompletedDate: "2025-12-11T13:30:56.000Z"
      ├── role: "artist"
      └── profile/
          ├── personal/
          │   ├── name: "Tushar Patil"
          │   ├── email: "pawartushar710@gmail.com"
          │   ├── phone: "9623561301"
          │   └── profilePhoto: null or base64
          ├── kyc/
          │   ├── pan: "XXXXX1234X"
          │   └── aadhar: "123456789012"
          └── banking/
              ├── accountHolderName: "Tushar Patil"
              ├── bankName: "State Bank of India"
              ├── bankAccount: "1234567890"
              ├── ifsc: "SBIN0001234"
              └── updatedAt: "2025-12-11T..."
```

## Helpful Commands 🛠️

### Check All Artists:
```bash
node checkArtistProfile.js
```
Shows: All artists, their UIDs, and profile completion status

### View Specific Artist:
```bash
node viewArtistProfile.js <UID>
```
Shows: Complete profile details including KYC and banking

### Reset Profile (for re-testing):
```bash
node resetArtistProfile.js <UID>
```
Resets `profileCompleted` to `false` so form shows again

### Add Profile Data Manually:
```bash
node addProfileData.js <UID>
```
Interactive prompt to add all profile data

## All 11 Artists in Your Database 📊

1. **pawartushar710@gmail.com** - Profile Completed ✅ (but needs detailed data)
2. **gigigi@gmail.com** - Not Completed ❌
3. **uborkar100@gmail.com** - Not Completed ❌
4. **tushar@gmail.com** - Not Completed ❌
5. **nilesh01@gmail.com** - Not Completed ❌
6. **asim@gmail.com** - Not Completed ❌
7. **ga@gmail.com** - Not Completed ❌
8. **mubinamulla15@gmail.com** - Not Completed ❌
9. **dj01@gmail.com** - Not Completed ❌
10. **chudmungeshreyas0096@gmail.com** - Not Completed ❌
11. **imtiyajajijpanhalkar@gmail.com** - Not Completed ❌

## Expected Behavior ✨

### First Time Login (Profile Not Completed):
1. Artist logs in
2. **Profile modal appears** (3 steps)
3. Artist completes all steps
4. Data saves to Firebase
5. `profileCompleted: true` is set
6. Artist redirected to dashboard

### Subsequent Logins (Profile Completed):
1. Artist logs in
2. System checks Firebase: `profileCompleted === true`
3. **No modal appears** ✅
4. Artist goes directly to dashboard
5. All profile data available in Firebase

### Multiple Artists:
- Each artist has their own `artist/{uid}` node
- Data is completely isolated
- Firebase won't get congested because data is organized by UID
- Easy to query and check any artist's data

## Quick Test Checklist ✅

- [ ] Reset pawartushar's profile: `node resetArtistProfile.js 7d94mFg7toMZCCwyiKcASOz2Gjq1`
- [ ] Logout from app
- [ ] Login as pawartushar
- [ ] Complete all 3 steps of profile form
- [ ] Verify data saved: `node viewArtistProfile.js 7d94mFg7toMZCCwyiKcASOz2Gjq1`
- [ ] Logout again
- [ ] Login again - verify form doesn't appear
- [ ] Test with another artist (e.g., tushar@gmail.com)
- [ ] Complete their profile
- [ ] Verify both artists have separate data in Firebase

## Need Help? 🆘

If profile form keeps appearing even after completion:
- Check browser console for errors
- Verify Firebase connection
- Check `profileCompleted` flag in Firebase Console
- Clear browser localStorage and try again

If data not saving:
- Check browser console for Firebase errors
- Verify Firebase permissions
- Check internet connection
- Look for error messages in the modal
