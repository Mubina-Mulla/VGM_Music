const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = 5001;

// Middleware
app.use(cors());
app.use(express.json());

// QuickEKYC Configuration
const API_KEY = "1d361d1c-fc30-4240-9e68-8247980c7168";
const OTP_GENERATE_URL = "https://api.quickekyc.com/api/v1/aadhaar-v2/generate-otp";
const OTP_SUBMIT_URL = "https://api.quickekyc.com/api/v1/aadhaar-v2/submit-otp";

// Development mode - set to true to use mock OTP (for testing when API key is invalid)
// Set to FALSE for production - real OTP will be sent to Aadhar-linked mobile
const DEV_MODE = false;
const MOCK_OTP = "123456";

// Store mock sessions
const mockSessions = new Map();

// Generate OTP endpoint
app.post('/api/generate-otp', async (req, res) => {
    try {
        const { aadhaar_number } = req.body;

        if (!aadhaar_number || aadhaar_number.length !== 12) {
            return res.status(400).json({
                success: false,
                message: 'Invalid Aadhar number'
            });
        }

        console.log('=== OTP GENERATION REQUEST ===');
        console.log('Aadhar number:', aadhaar_number);
        console.log('API Key:', API_KEY);
        console.log('Endpoint:', OTP_GENERATE_URL);

        const requestBody = { aadhaar_number };

        // Try multiple header combinations
        const headerCombinations = [
            {
                name: 'x-api-key only',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': API_KEY
                }
            },
            {
                name: 'Authorization Bearer',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${API_KEY}`
                }
            },
            {
                name: 'key header',
                headers: {
                    'Content-Type': 'application/json',
                    'key': API_KEY
                }
            },
            {
                name: 'Both x-api-key and Authorization',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': API_KEY,
                    'Authorization': `Bearer ${API_KEY}`
                }
            }
        ];

        let successResponse = null;

        // Try each combination
        for (const combo of headerCombinations) {
            console.log(`\n--- Trying: ${combo.name} ---`);
            console.log('Headers:', JSON.stringify(combo.headers, null, 2));

            try {
                const response = await fetch(OTP_GENERATE_URL, {
                    method: 'POST',
                    headers: combo.headers,
                    body: JSON.stringify(requestBody)
                });

                console.log('Response status:', response.status);
                const data = await response.json();
                console.log('Response:', JSON.stringify(data, null, 2));

                if (data.success || response.status === 200) {
                    console.log('✅ SUCCESS with:', combo.name);
                    successResponse = data;
                    break;
                } else if (data.status_code !== 401) {
                    // Not unauthorized, might be other error
                    console.log('⚠️  Different error (not 401)');
                    successResponse = data;
                    break;
                } else {
                    console.log('❌ Failed with 401');
                }
            } catch (error) {
                console.log('❌ Error:', error.message);
            }
        }

        const data = successResponse;

        if (!data) {
            console.log('\n🔴 ALL ATTEMPTS FAILED');
            console.log('API Key is definitely invalid/expired');
            console.log('Please get a new API key from QuickEKYC dashboard');
        }

        // Check for specific error cases
        if (data.status_code === 401 || data.message === 'Unauthorized Access') {
            console.log('⚠️  API Key Unauthorized - Using Development Mode');

            if (DEV_MODE) {
                // Generate mock client_id for development
                const mockClientId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                mockSessions.set(mockClientId, {
                    aadhaar_number,
                    otp: MOCK_OTP,
                    createdAt: Date.now()
                });

                console.log(`📱 DEV MODE: Mock OTP is ${MOCK_OTP}`);

                return res.json({
                    success: true,
                    message: `DEV MODE: OTP is ${MOCK_OTP}`,
                    data: {
                        client_id: mockClientId,
                        if_number: true,
                        message: `Development mode: Use OTP ${MOCK_OTP}`
                    }
                });
            } else {
                return res.status(401).json({
                    success: false,
                    message: 'API authentication failed. Please verify the API key.',
                    error: data.message
                });
            }
        }

        if (!data.success && data.message) {
            return res.status(400).json({
                success: false,
                message: data.message,
                error: data
            });
        }

        res.json(data);
    } catch (error) {
        console.error('Error generating OTP:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate OTP',
            error: error.message
        });
    }
});

// Verify OTP endpoint
app.post('/api/verify-otp', async (req, res) => {
    try {
        const { client_id, otp } = req.body;

        if (!client_id || !otp) {
            return res.status(400).json({
                success: false,
                message: 'client_id and otp are required'
            });
        }

        console.log('Verifying OTP for client_id:', client_id);

        // Check if this is a mock session (DEV MODE)
        if (DEV_MODE && client_id.startsWith('mock_')) {
            const session = mockSessions.get(client_id);

            if (!session) {
                return res.status(400).json({
                    success: false,
                    message: 'Session expired or invalid. Please request a new OTP.'
                });
            }

            if (session.otp === otp) {
                console.log('✅ DEV MODE: OTP verified successfully');

                // Clean up session
                mockSessions.delete(client_id);

                return res.json({
                    success: true,
                    message: 'OTP verified successfully (Development Mode)',
                    data: {
                        aadhaar_number: session.aadhaar_number,
                        full_name: 'Test User (Dev Mode)',
                        message: 'Development mode verification successful'
                    }
                });
            } else {
                return res.status(400).json({
                    success: false,
                    message: `Invalid OTP. Expected: ${MOCK_OTP}`
                });
            }
        }

        // Real API verification
        const response = await fetch(OTP_SUBMIT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY  // QuickEKYC uses x-api-key header
            },
            body: JSON.stringify({ client_id, otp })
        });

        const data = await response.json();
        console.log('QuickEKYC Verify Response:', data);

        res.json(data);
    } catch (error) {
        console.error('Error verifying OTP:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify OTP',
            error: error.message
        });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'QuickEKYC Proxy Server is running' });
});

app.listen(PORT, () => {
    console.log(`🚀 QuickEKYC Proxy Server running on http://localhost:${PORT}`);
});
