# 🏗️ Loksetu Music Platform - Architecture Diagrams

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER LAYER                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐              ┌──────────────┐               │
│  │   Artists    │              │   Admins     │               │
│  │  (11 users)  │              │  (N users)   │               │
│  └──────┬───────┘              └──────┬───────┘               │
│         │                              │                        │
└─────────┼──────────────────────────────┼────────────────────────┘
          │                              │
          │         Browser              │
          │                              │
┌─────────┼──────────────────────────────┼────────────────────────┐
│         │      FRONTEND LAYER          │                        │
├─────────┼──────────────────────────────┼────────────────────────┤
│         │                              │                        │
│         ▼                              ▼                        │
│  ┌─────────────────┐          ┌─────────────────┐             │
│  │ Artist Pages    │          │  Admin Pages    │             │
│  ├─────────────────┤          ├─────────────────┤             │
│  │ • Dashboard     │          │ • Dashboard     │             │
│  │ • Upload Song   │          │ • Approvals     │             │
│  │ • My Songs      │          │ • User Mgmt     │             │
│  │ • Earnings      │          │ • Revenue       │             │
│  │ • Claims        │          │ • Content       │             │
│  │ • Profile       │          │ • Claims        │             │
│  │ • CMS Channels  │          └─────────────────┘             │
│  └─────────────────┘                                           │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              Shared Components                          │  │
│  ├─────────────────────────────────────────────────────────┤  │
│  │ • Sidebar  • ProfileGuard  • ProfileCompletionModal    │  │
│  │ • LoadingSpinner  • ErrorBoundary  • Notifications     │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              React Router (Navigation)                  │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │              AuthContext (State Management)             │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ Firebase SDK
                              │
┌─────────────────────────────┼───────────────────────────────────┐
│         BACKEND LAYER        │                                   │
├─────────────────────────────┼───────────────────────────────────┤
│                             │                                   │
│  ┌──────────────────────────▼──────────────────────────┐       │
│  │         Firebase Authentication                     │       │
│  ├─────────────────────────────────────────────────────┤       │
│  │ • Email/Password Auth                               │       │
│  │ • User Management                                   │       │
│  │ • Session Handling                                  │       │
│  └─────────────────────────────────────────────────────┘       │
│                             │                                   │
│  ┌──────────────────────────▼──────────────────────────┐       │
│  │         Firebase Realtime Database                  │       │
│  ├─────────────────────────────────────────────────────┤       │
│  │                                                     │       │
│  │  artist/                                            │       │
│  │  ├── {uid}/                                         │       │
│  │  │   ├── email, name, phone                        │       │
│  │  │   ├── profileCompleted                          │       │
│  │  │   └── profile/                                  │       │
│  │  │       ├── personal/                             │       │
│  │  │       ├── kyc/                                  │       │
│  │  │       └── banking/                              │       │
│  │                                                     │       │
│  │  admin/                                             │       │
│  │  └── {uid}/                                         │       │
│  │      ├── email, name, role                         │       │
│  │      └── permissions[]                             │       │
│  │                                                     │       │
│  │  songs/                                             │       │
│  │  └── {songId}/                                      │       │
│  │      ├── title, artist, genre                      │       │
│  │      ├── status (pending/approved/rejected)        │       │
│  │      └── uploadDate                                │       │
│  │                                                     │       │
│  │  inquiries/                                         │       │
│  │  └── {inquiryId}/                                   │       │
│  │      ├── name, email, message                      │       │
│  │      └── status                                    │       │
│  │                                                     │       │
│  └─────────────────────────────────────────────────────┘       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Authentication Flow

```
┌──────────────┐
│   User       │
│  (Browser)   │
└──────┬───────┘
       │
       │ 1. Enter email/password
       ▼
┌──────────────────────────────────────┐
│   LoginPage.jsx                      │
│   • Validate input                   │
│   • Call AuthContext.login()         │
└──────┬───────────────────────────────┘
       │
       │ 2. Login request
       ▼
┌──────────────────────────────────────┐
│   AuthContext.jsx                    │
│   • signInWithEmailAndPassword()     │
└──────┬───────────────────────────────┘
       │
       │ 3. Authenticate
       ▼
┌──────────────────────────────────────┐
│   Firebase Authentication            │
│   • Verify credentials               │
│   • Return user object               │
└──────┬───────────────────────────────┘
       │
       │ 4. Get UID
       ▼
┌──────────────────────────────────────┐
│   Firebase Realtime Database         │
│   • Check admin/{uid}                │
│   • Check artist/{uid}               │
│   • Check users/{uid} (fallback)     │
└──────┬───────────────────────────────┘
       │
       │ 5. Return user data + role
       ▼
┌──────────────────────────────────────┐
│   AuthContext.jsx                    │
│   • Set user state                   │
│   • Save to localStorage             │
└──────┬───────────────────────────────┘
       │
       │ 6. Redirect based on role
       ▼
┌──────────────────────────────────────┐
│   App.jsx (Router)                   │
│   • Artist → /artist/dashboard       │
│   • Admin  → /admin/dashboard        │
└──────┬───────────────────────────────┘
       │
       │ 7. Check profile completion
       ▼
┌──────────────────────────────────────┐
│   ProfileGuard.jsx                   │
│   • If profileCompleted = false      │
│   •   → Show ProfileCompletionModal  │
│   • Else                             │
│   •   → Show Dashboard               │
└──────────────────────────────────────┘
```

---

## Profile Completion Flow

```
┌──────────────────────────────────────────────────────────┐
│  Artist Logs In (First Time)                             │
└──────┬───────────────────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────────────────────────┐
│  ProfileGuard.jsx                                         │
│  • Check: user.profileCompleted?                         │
└──────┬───────────────────────────────────────────────────┘
       │
       ├─── YES ──────────────────────────┐
       │                                  │
       │                                  ▼
       │                          ┌────────────────┐
       │                          │ Show Dashboard │
       │                          └────────────────┘
       │
       └─── NO ───────────────────────────┐
                                          │
                                          ▼
                          ┌───────────────────────────────┐
                          │ ProfileCompletionModal.jsx    │
                          │                               │
                          │ Step 1: Personal Info         │
                          │  • Name, Email, Phone, Photo  │
                          │         ↓                     │
                          │ Step 2: KYC Details           │
                          │  • PAN Card, Aadhar Card      │
                          │         ↓                     │
                          │ Step 3: Banking Info          │
                          │  • Account, IFSC, Bank Name   │
                          │         ↓                     │
                          │ Click "Complete Profile"      │
                          └───────────────┬───────────────┘
                                          │
                                          ▼
                          ┌───────────────────────────────┐
                          │ Save to Firebase              │
                          │                               │
                          │ artist/{uid}/                 │
                          │  ├── profileCompleted: true   │
                          │  ├── profileCompletedDate     │
                          │  └── profile/                 │
                          │      ├── personal/            │
                          │      ├── kyc/                 │
                          │      └── banking/             │
                          └───────────────┬───────────────┘
                                          │
                                          ▼
                          ┌───────────────────────────────┐
                          │ Update AuthContext            │
                          │  • user.profileCompleted=true │
                          │  • Save to localStorage       │
                          └───────────────┬───────────────┘
                                          │
                                          ▼
                          ┌───────────────────────────────┐
                          │ Close Modal                   │
                          │ Show Dashboard                │
                          └───────────────────────────────┘
                                          │
                                          ▼
                          ┌───────────────────────────────┐
                          │ Next Login                    │
                          │  • profileCompleted = true    │
                          │  • Modal won't show           │
                          │  • Direct to Dashboard ✅     │
                          └───────────────────────────────┘
```

---

## Song Upload & Approval Flow

```
┌──────────────┐
│   Artist     │
└──────┬───────┘
       │
       │ 1. Navigate to Upload Song
       ▼
┌──────────────────────────────────────┐
│   UploadSong.jsx                     │
│   • Fill metadata (title, genre...)  │
│   • Upload audio file                │
│   • Upload cover art                 │
│   • Submit                           │
└──────┬───────────────────────────────┘
       │
       │ 2. Save to Firebase
       ▼
┌──────────────────────────────────────┐
│   Firebase Database                  │
│   songs/{songId}/                    │
│    ├── title: "My Song"              │
│    ├── artist: "Artist Name"         │
│    ├── genre: "Pop"                  │
│    ├── status: "pending"             │
│    └── uploadDate: timestamp         │
└──────┬───────────────────────────────┘
       │
       │ 3. Song appears in admin queue
       ▼
┌──────────────────────────────────────┐
│   Admin Dashboard                    │
│   • View pending songs               │
│   • Click to review                  │
└──────┬───────────────────────────────┘
       │
       │ 4. Admin decision
       ├─── APPROVE ──────┬─── REJECT ───┐
       │                  │               │
       ▼                  ▼               ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│ Update DB   │  │ Update DB   │  │ Update DB   │
│ status:     │  │ status:     │  │ status:     │
│ "approved"  │  │ "approved"  │  │ "rejected"  │
└─────┬───────┘  └─────┬───────┘  └─────┬───────┘
      │                │                │
      │                │                │
      └────────────────┴────────────────┘
                       │
                       ▼
┌──────────────────────────────────────┐
│   Artist Dashboard                   │
│   • See updated status               │
│   • View in "My Songs"               │
└──────────────────────────────────────┘
```

---

## Component Hierarchy

```
App.jsx
├── AuthProvider (Context)
│   └── Router
│       ├── Public Routes
│       │   ├── LandingPage
│       │   └── LoginPage
│       │
│       ├── Artist Routes (Protected)
│       │   └── ProfileGuard
│       │       ├── ArtistDashboard
│       │       │   └── Sidebar
│       │       ├── UploadSong
│       │       │   └── Sidebar
│       │       ├── MySongs
│       │       │   └── Sidebar
│       │       ├── Earnings
│       │       │   └── Sidebar
│       │       ├── Claims
│       │       │   └── Sidebar
│       │       └── CMSChannels
│       │           └── Sidebar
│       │
│       └── Admin Routes (Protected)
│           ├── AdminDashboard
│           │   └── Sidebar
│           ├── UserApprovals
│           │   └── Sidebar
│           ├── SongApprovals
│           │   └── Sidebar
│           ├── ClaimsManagement
│           │   └── Sidebar
│           ├── RevenueManagement
│           │   └── Sidebar
│           └── ContentManagement
│               └── Sidebar
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INTERACTION                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  REACT COMPONENT                            │
│  • User clicks button                                       │
│  • Form submission                                          │
│  • Page navigation                                          │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  EVENT HANDLER                              │
│  • handleSubmit()                                           │
│  • handleClick()                                            │
│  • handleChange()                                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  CONTEXT / HOOK                             │
│  • AuthContext.login()                                      │
│  • AuthContext.updateProfile()                              │
│  • Custom hooks                                             │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  FIREBASE SDK                               │
│  • signInWithEmailAndPassword()                             │
│  • get(), set(), update()                                   │
│  • ref(), onValue()                                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  FIREBASE BACKEND                           │
│  • Authentication                                           │
│  • Realtime Database                                        │
│  • Storage (future)                                         │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  RESPONSE                                   │
│  • Success / Error                                          │
│  • Data payload                                             │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  STATE UPDATE                               │
│  • setState()                                               │
│  • Context update                                           │
│  • localStorage update                                      │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                  RE-RENDER                                  │
│  • Component updates                                        │
│  • UI reflects new state                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## File Size Distribution

```
Component Size Analysis:

AdminDashboard.jsx     ████████████████████ 90KB  (LARGEST!)
UploadSong.jsx         ██████ 26KB
ProfileCompletionModal ██████ 24KB
ArtistDashboard.jsx    █████ 22KB
index.css              ████ 18KB
LandingPage.jsx        ████ 16KB
Profile.jsx            ████ 16KB
UserApprovals.jsx      ███ 13KB
CMSChannels.jsx        ███ 13KB
RegisterPage.jsx       ███ 12KB
Claims.jsx             ██ 11KB
Earnings.jsx           ██ 11KB
MySongs.jsx            ██ 10KB
RevenueManagement.jsx  ██ 9KB
SongApprovals.jsx      ██ 9KB
LoginPage.jsx          █ 7KB
Sidebar.jsx            █ 6KB
ContentManagement.jsx  █ 6KB
ClaimsManagement.jsx   █ 5KB
firebase.js            █ 4KB
FirebaseTest.jsx       █ 3KB
ProfileGuard.jsx       █ 1.6KB

Total: ~350KB of React code
```

---

## Technology Stack Visualization

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    React     │  │  React       │  │   Lucide     │     │
│  │    18.2.0    │  │  Router 6.20 │  │   React      │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Custom CSS (Glassmorphism)              │  │
│  │  • Design tokens  • Animations  • Components        │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      BUILD TOOLS                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Vite      │  │   @vitejs/   │  │     npm      │     │
│  │    5.0.8     │  │   plugin-    │  │   package    │     │
│  │              │  │   react      │  │   manager    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                       BACKEND                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Firebase SDK 12.6.0                     │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │  • Authentication  • Realtime Database  • Analytics  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    INFRASTRUCTURE                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Firebase Cloud Platform                 │  │
│  ├──────────────────────────────────────────────────────┤  │
│  │  • Hosting  • Database  • Auth  • Storage (future)   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Security Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                          │
└─────────────────────────────────────────────────────────────┘

Layer 1: Client-Side Protection
┌─────────────────────────────────────────────────────────────┐
│  • ProtectedRoute component                                 │
│  • Role-based rendering                                     │
│  • Input validation                                         │
│  • XSS prevention (React default)                           │
└─────────────────────────────────────────────────────────────┘

Layer 2: Firebase Authentication
┌─────────────────────────────────────────────────────────────┐
│  • Email/Password authentication                            │
│  • Session management                                       │
│  • Token-based auth                                         │
│  • Automatic token refresh                                  │
└─────────────────────────────────────────────────────────────┘

Layer 3: Database Security Rules (TODO)
┌─────────────────────────────────────────────────────────────┐
│  • Read/Write permissions                                   │
│  • Role-based access control                                │
│  • Data validation rules                                    │
│  • Rate limiting                                            │
└─────────────────────────────────────────────────────────────┘

Layer 4: Environment Security (TODO)
┌─────────────────────────────────────────────────────────────┐
│  • Environment variables                                    │
│  • API key protection                                       │
│  • HTTPS enforcement                                        │
│  • CORS configuration                                       │
└─────────────────────────────────────────────────────────────┘
```

---

**Last Updated:** December 11, 2025  
**Diagrams:** ASCII Art for universal compatibility
