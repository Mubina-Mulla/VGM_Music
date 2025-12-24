# Song Approval Workflow Documentation

## Overview
Complete workflow for song submission, approval/rejection, and display across artist and admin dashboards.

## Workflow Steps

### 1. Artist Submits Song
**Location:** `/artist/upload` (UploadSong.jsx)

**Process:**
- Artist fills out song form with all details
- Clicks "Submit" button
- Song is saved to Firebase Realtime Database under `songs/` node
- Song data includes:
  ```javascript
  {
    // Song Details
    title, label, genre, primaryArtist, etc.
    
    // Artist Information
    artistId: user.uid,
    artistName: user.name,
    artistEmail: user.email,
    
    // Status & Metadata
    status: 'pending',  // or 'draft'
    submittedAt: timestamp,
    plays: 0,
    isDraft: false
  }
  ```

### 2. Admin Sees Pending Approvals
**Location:** `/admin/dashboard` (AdminDashboard.jsx)

**Display:**
- **Pending Approvals Card** shows count of songs with `status: 'pending'`
- **Pending Approvals Table** lists all pending songs with:
  - Title
  - Artist Name
  - Artist Email
  - Submitted Date
  - Label
  - Genre
  - Actions (View/Approve/Reject buttons)

### 3. Admin Reviews Song
**Action:** Click on a song in Pending Approvals

**Modal/Detail View Shows:**
1. **Artist Information Section:**
   - Artist Name
   - Artist Email
   - Artist ID

2. **Song Details Section:**
   - All song metadata (title, genre, label, etc.)
   - Audio file name
   - Cover image name
   - Submission date

3. **Action Buttons:**
   - **Approve** - Changes status to 'approved'
   - **Reject** - Changes status to 'rejected'
   - **Cancel** - Close modal

### 4. Admin Approves/Rejects
**Process:**
- Admin clicks Approve or Reject
- Firebase updates song status:
  ```javascript
  {
    status: 'approved' | 'rejected',
    reviewedAt: timestamp,
    reviewedBy: adminId
  }
  ```
- Song moves from Pending to Approved/Rejected list

### 5. Dashboard Updates

#### Admin Dashboard (`/admin/dashboard`)
**Cards:**
- **Pending Approvals:** Count of `status: 'pending'`
- **Accepted Songs:** Count of `status: 'approved'`
- **Rejected Songs:** Count of `status: 'rejected'`

**Tables:**
- **Pending Approvals:** Shows all pending songs
- **Accepted Songs:** Shows all approved songs
- **Rejected Songs:** Shows all rejected songs

#### Artist Dashboard (`/artist/dashboard`)
**Cards:**
- **Total Songs:** All songs by this artist
- **Pending:** Songs with `status: 'pending'`
- **Approved:** Songs with `status: 'approved'`
- **Rejected:** Songs with `status: 'rejected'`

**My Songs Page (`/artist/songs`):**
- Filter tabs: All, Approved, Pending, Rejected
- Shows songs with color-coded status badges
- Each song shows:
  - Title, Genre, Status
  - Plays count
  - Upload date
  - Actions (View/Edit/Delete)

## Firebase Database Structure

```
vgmmusicproject2/
├── songs/
│   ├── {songId1}/
│   │   ├── title: "Song Title"
│   │   ├── artistId: "uid123"
│   │   ├── artistName: "Artist Name"
│   │   ├── artistEmail: "artist@email.com"
│   │   ├── status: "pending" | "approved" | "rejected" | "draft"
│   │   ├── genre: "Pop"
│   │   ├── label: "Sony Music"
│   │   ├── submittedAt: "2025-01-15T10:30:00Z"
│   │   ├── reviewedAt: "2025-01-16T14:20:00Z"
│   │   ├── reviewedBy: "adminUid"
│   │   ├── plays: 0
│   │   └── ... (other song metadata)
│   └── {songId2}/
│       └── ...
```

## Status Flow

```
[Artist Uploads] 
    ↓
[status: 'pending']
    ↓
[Admin Reviews]
    ↓
    ├─→ [Approve] → [status: 'approved'] → Shows in Approved lists
    └─→ [Reject]  → [status: 'rejected'] → Shows in Rejected lists
```

## Implementation Checklist

### ✅ Completed:
1. Song submission to Firebase with artist info
2. Status field ('pending', 'approved', 'rejected', 'draft')

### 🔄 Next Steps:
1. Update AdminDashboard to fetch pending songs
2. Create song detail modal for admin review
3. Implement approve/reject functions
4. Update dashboard cards with real counts
5. Update ArtistDashboard to show status counts
6. Update MySongs page to filter by status
7. Add real-time listeners for live updates

## Usage Example

### Artist Workflow:
1. Go to Upload Song
2. Fill form
3. Click "Submit"
4. See "Song submitted for approval!" message
5. Go to My Songs → See song with "PENDING" badge
6. Wait for admin approval

### Admin Workflow:
1. Go to Admin Dashboard
2. See "Pending Approvals" card with count
3. Click on a pending song
4. Review artist info and song details
5. Click "Approve" or "Reject"
6. Song moves to appropriate list
7. Artist sees updated status in their dashboard

## Files Modified/To Modify

### Modified:
- `src/pages/artist/UploadSong.jsx` - Added Firebase save

### To Modify:
- `src/pages/admin/AdminDashboard.jsx` - Fetch & display pending songs
- `src/pages/admin/SongApprovals.jsx` - Song review modal
- `src/pages/artist/ArtistDashboard.jsx` - Show status counts
- `src/pages/artist/MySongs.jsx` - Filter by status

## Notes
- All timestamps use ISO 8601 format
- Status changes are logged with timestamp and admin ID
- Real-time updates using Firebase listeners
- Optimistic UI updates for better UX
