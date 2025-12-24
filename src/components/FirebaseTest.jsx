// Simple Firebase Connection Test Component
// This will help diagnose the issue

import React, { useEffect, useState } from 'react';
import { database } from '../firebase';
import { ref, get } from 'firebase/database';

const FirebaseTest = () => {
    const [status, setStatus] = useState('Testing...');
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        testFirebaseConnection();
    }, []);

    const testFirebaseConnection = async () => {
        try {
            console.log('🧪 Starting Firebase connection test...');

            // Test 1: Check if database is initialized
            console.log('Test 1: Database object:', database);
            if (!database) {
                throw new Error('Database not initialized');
            }

            // Test 2: Try to read from inquiry node
            console.log('Test 2: Creating reference to inquiry node...');
            const inquiriesRef = ref(database, 'inquiry');
            console.log('Reference created:', inquiriesRef);

            // Test 3: Fetch data
            console.log('Test 3: Fetching data...');
            const snapshot = await get(inquiriesRef);
            console.log('Snapshot received:', snapshot);
            console.log('Snapshot exists:', snapshot.exists());

            if (snapshot.exists()) {
                const fetchedData = snapshot.val();
                console.log('✅ Data fetched successfully:', fetchedData);
                setData(fetchedData);
                setStatus('✅ Connected! Data loaded successfully.');
            } else {
                console.log('⚠️ No data in inquiry node');
                setStatus('⚠️ Connected but no data found in inquiry node');
            }

        } catch (err) {
            console.error('❌ Firebase test failed:', err);
            setError(err.message);
            setStatus('❌ Connection failed');
        }
    };

    return (
        <div style={{
            padding: '20px',
            margin: '20px',
            background: '#1a1a2e',
            borderRadius: '8px',
            color: '#fff'
        }}>
            <h2>🧪 Firebase Connection Test</h2>
            <p><strong>Status:</strong> {status}</p>

            {error && (
                <div style={{ color: '#ff6b6b', marginTop: '10px' }}>
                    <strong>Error:</strong> {error}
                </div>
            )}

            {data && (
                <div style={{ marginTop: '20px' }}>
                    <h3>📦 Data from Firebase:</h3>
                    <pre style={{
                        background: '#0f0f1e',
                        padding: '15px',
                        borderRadius: '4px',
                        overflow: 'auto',
                        maxHeight: '400px'
                    }}>
                        {JSON.stringify(data, null, 2)}
                    </pre>
                </div>
            )}

            <button
                onClick={testFirebaseConnection}
                style={{
                    marginTop: '20px',
                    padding: '10px 20px',
                    background: '#6c5ce7',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                }}
            >
                🔄 Retest Connection
            </button>
        </div>
    );
};

export default FirebaseTest;
