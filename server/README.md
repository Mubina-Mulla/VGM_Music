# QuickEKYC Aadhar Verification Setup

## Problem Solved
The "Failed to fetch" error was occurring because browser security (CORS policy) blocks direct API calls from the frontend to external APIs like QuickEKYC.

## Solution
Created a **Node.js proxy server** that handles QuickEKYC API calls on behalf of the frontend, avoiding CORS issues.

## Architecture
```
Frontend (React) → Proxy Server (Node.js) → QuickEKYC API
```

## Setup Instructions

### 1. Start the Proxy Server
```bash
cd server
npm install  # (already done)
npm start
```

The proxy server runs on: **http://localhost:5001**

### 2. Start the Frontend
```bash
npm run dev
```

The React app runs on: **http://localhost:3000**

### 3. Both servers must be running simultaneously
- Terminal 1: `npm run dev` (React app on port 3000)
- Terminal 2: `cd server && npm start` (Proxy server on port 5001)

## API Endpoints

### Proxy Server Endpoints:
- **POST** `/api/generate-otp` - Generates OTP for Aadhar
- **POST** `/api/verify-otp` - Verifies the OTP
- **GET** `/health` - Health check

### QuickEKYC API Configuration:
- **API Key**: `1d361d1c-fc30-4240-9e68-8247980c7168`
- **Generate OTP**: `https://api.quickekyc.com/api/v1/aadhaar-v2/generate-otp`
- **Verify OTP**: `https://api.quickekyc.com/api/v1/aadhaar-v2/submit-otp`

## How It Works

### 1. Send OTP Flow:
1. User enters Aadhar number (12 digits)
2. Clicks "Send OTP" button
3. Frontend calls `http://localhost:5001/api/generate-otp`
4. Proxy server calls QuickEKYC API with Authorization header
5. OTP sent to Aadhar-registered mobile number
6. Client ID returned for verification

### 2. Verify OTP Flow:
1. User enters 6-digit OTP
2. Clicks "Verify OTP" button
3. Frontend calls `http://localhost:5001/api/verify-otp` with client_id and otp
4. Proxy server calls QuickEKYC API
5. On success, Aadhar is verified
6. Banking section unlocks

## Files Modified

### Frontend:
- `/src/pages/artist/Profile.jsx` - Profile page with OTP verification
- `/src/components/ProfileCompletionModal.jsx` - Profile completion modal

### Backend:
- `/server/quickekyc-proxy.js` - Proxy server implementation
- `/server/package.json` - Server dependencies

## Features Implemented

✅ Aadhar OTP verification using QuickEKYC API
✅ Banking details locked until verification
✅ 5-minute OTP timer (300 seconds)
✅ Session management with client_id
✅ Error handling and user-friendly messages
✅ CORS issue resolved via proxy server

## Important Notes

1. **Both servers must be running** for OTP verification to work
2. The proxy server handles the API Key securely (not exposed to browser)
3. OTP is sent to the mobile number registered with the Aadhar card
4. Users cannot access banking details or complete profile without verification

## Troubleshooting

### "Failed to fetch" error:
- Make sure the proxy server is running on port 5001
- Check if `npm start` was executed in the `/server` directory

### Port already in use:
- If port 5001 is in use, change PORT in `/server/quickekyc-proxy.js`
- Update PROXY_SERVER URL in frontend files accordingly

### OTP not received:
- Verify the Aadhar number is correct (12 digits)
- Check the mobile number linked to Aadhar card
- Check QuickEKYC API console logs in proxy server terminal

## Development Mode

For development with auto-reload:
```bash
cd server
npm run dev  # Uses nodemon
```
