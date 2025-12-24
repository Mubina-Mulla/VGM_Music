import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Plus, Trash2, Tag, Music2, Users } from 'lucide-react';
import { database } from '../../firebase';
import { ref, set, remove, onValue } from 'firebase/database';

const MasterData = () => {
    const [labels, setLabels] = useState([]);
    const [artists, setArtists] = useState([]);
    const [artistLabelAssignments, setArtistLabelAssignments] = useState({});
    const [newLabel, setNewLabel] = useState('');
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState({ show: false, message: '', type: '' });

    useEffect(() => {
        let unsubscribeLabels;
        let unsubscribeUsers;
        let unsubscribeAssignments;

        const setupRealtimeListeners = async () => {
            try {
                setLoading(true);

                // Real-time listener for labels
                const labelsRef = ref(database, 'masterData/labels');
                unsubscribeLabels = onValue(labelsRef, async (snapshot) => {
                    if (snapshot.exists()) {
                        const labelsData = snapshot.val();
                        setLabels(Array.isArray(labelsData) ? labelsData : Object.values(labelsData));
                    } else {
                        // Set default labels if none exist
                        const defaultLabels = ['Sony Music', 'T-Series', 'Universal Music', 'Warner Music', 'Independent', 'Vj Music'];
                        await set(labelsRef, defaultLabels);
                        setLabels(defaultLabels);
                    }
                });

                // Real-time listener for users (artists)
                const usersRef = ref(database, 'users');
                unsubscribeUsers = onValue(usersRef, (snapshot) => {
                    console.log('👥 Fetching users from database...');
                    console.log('🔍 Database path: users/');
                    
                    if (snapshot.exists()) {
                        const usersData = snapshot.val();
                        console.log('📊 Raw users data:', usersData);
                        console.log('📊 Total users in database:', Object.keys(usersData).length);
                        
                        // List all users first
                        console.log('\n=== ALL USERS IN DATABASE ===');
                        Object.entries(usersData).forEach(([emailKey, user]) => {
                            console.log(`Key: ${emailKey}`);
                            console.log(`  Email: ${user?.email || 'NO EMAIL'}`);
                            console.log(`  Name: ${user?.name || 'NO NAME'}`);
                            console.log(`  Role: ${user?.role || 'NO ROLE'}`);
                            console.log(`  UID: ${user?.uid || 'NO UID'}`);
                            console.log('---');
                        });
                        
                        const artistsList = Object.entries(usersData)
                            .filter(([emailKey, user]) => {
                                if (!user) {
                                    console.warn(`⚠️ Null user found at key: ${emailKey}`);
                                    return false;
                                }
                                const isArtist = user.role === 'artist';
                                console.log(`Checking ${user.email || emailKey}: role="${user.role}" -> ${isArtist ? '✅ IS ARTIST' : '❌ NOT ARTIST'}`);
                                return isArtist;
                            })
                            .map(([emailKey, user]) => ({
                                uid: user.uid || emailKey,
                                emailKey: emailKey,
                                name: user.name || user.email?.split('@')[0] || emailKey.replace(/_/g, '.').replace('_at_', '@').split('@')[0],
                                email: user.email || emailKey.replace(/_/g, '.').replace('_at_', '@')
                            }));
                        
                        console.log('\n✅ FILTERED ARTISTS:', artistsList.length);
                        console.log('👥 Artists details:', JSON.stringify(artistsList, null, 2));
                        setArtists(artistsList);
                    } else {
                        console.log('❌ No users node found in database!');
                        console.log('🔍 Make sure users are registered in: /users/ path');
                        setArtists([]);
                    }
                    setLoading(false);
                });

                // Real-time listener for artist-label assignments
                const assignmentsRef = ref(database, 'masterData/artistLabelAssignments');
                unsubscribeAssignments = onValue(assignmentsRef, (snapshot) => {
                    if (snapshot.exists()) {
                        setArtistLabelAssignments(snapshot.val());
                    } else {
                        setArtistLabelAssignments({});
                    }
                });

            } catch (error) {
                console.error('Error setting up listeners:', error);
                showNotification('Error loading data', 'error');
                setLoading(false);
            }
        };

        setupRealtimeListeners();

        // Cleanup listeners on unmount
        return () => {
            if (unsubscribeLabels) unsubscribeLabels();
            if (unsubscribeUsers) unsubscribeUsers();
            if (unsubscribeAssignments) unsubscribeAssignments();
        };
    }, []);

    const showNotification = (message, type = 'success') => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: '', type: '' });
        }, 3000);
    };

    const addLabel = async () => {
        if (!newLabel.trim()) {
            showNotification('Please enter a label name', 'error');
            return;
        }

        if (labels.includes(newLabel.trim())) {
            showNotification('Label already exists', 'error');
            return;
        }

        try {
            const updatedLabels = [...labels, newLabel.trim()];
            await set(ref(database, 'masterData/labels'), updatedLabels);
            setLabels(updatedLabels);
            setNewLabel('');
            showNotification('✅ Label added successfully', 'success');
        } catch (error) {
            console.error('Error adding label:', error);
            showNotification('Error adding label', 'error');
        }
    };

    const removeLabel = async (label) => {
        if (!confirm(`Are you sure you want to remove "${label}"?`)) return;

        try {
            const updatedLabels = labels.filter(l => l !== label);
            await set(ref(database, 'masterData/labels'), updatedLabels);
            setLabels(updatedLabels);
            showNotification('✅ Label removed successfully', 'success');
        } catch (error) {
            console.error('Error removing label:', error);
            showNotification('Error removing label', 'error');
        }
    };



    const assignLabelToArtist = async (artistUid, label) => {
        try {
            const updatedAssignments = {
                ...artistLabelAssignments,
                [artistUid]: label
            };
            await set(ref(database, 'masterData/artistLabelAssignments'), updatedAssignments);
            setArtistLabelAssignments(updatedAssignments);
            showNotification('✅ Label assigned successfully', 'success');
        } catch (error) {
            console.error('Error assigning label:', error);
            showNotification('Error assigning label', 'error');
        }
    };

    return (
        <div className="dashboard-container">
            <Sidebar role="admin" />
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <h1>Manage labels and genres for song uploads</h1>
                </div>

                {notification.show && (
                    <div className={`notification ${notification.type}`}>
                        {notification.message}
                    </div>
                )}

                {loading ? (
                    <div className="loading-container">
                        <div className="spinner"></div>
                        <p>Loading master data...</p>
                    </div>
                ) : (
                    <div className="master-data-grid">
                        {/* Labels Section */}
                        <div className="master-data-card glass-card-elevated">
                            <div className="card-header">
                                <div className="header-content">
                                    <Tag size={24} className="header-icon" />
                                    <div>
                                        <h2>Music Labels</h2>
                                        <p>{labels.length} labels available</p>
                                    </div>
                                </div>
                            </div>

                            <div className="add-item-form">
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="Enter new label name..."
                                    value={newLabel}
                                    onChange={(e) => setNewLabel(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && addLabel()}
                                />
                                <button className="btn btn-primary" onClick={addLabel}>
                                    <Plus size={18} />
                                    Add Label
                                </button>
                            </div>

                            <div className="items-list">
                                {labels.length === 0 ? (
                                    <div className="empty-state">No labels added yet</div>
                                ) : (
                                    labels.map((label, index) => (
                                        <div key={index} className="item-row">
                                            <span className="item-name">{label}</span>
                                            <button
                                                className="btn-remove"
                                                onClick={() => removeLabel(label)}
                                                title="Remove label"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>



                        {/* Artist Label Assignments Section */}
                        <div className="master-data-card glass-card-elevated" style={{ gridColumn: '1 / -1' }}>
                            <div className="card-header">
                                <div className="header-content">
                                    <Users size={24} className="header-icon" />
                                    <div>
                                        <h2>Artist Label Assignments</h2>
                                        <p>Assign fixed labels to artists for their song uploads</p>
                                    </div>
                                </div>
                                <button 
                                    className="btn btn-primary"
                                    onClick={() => window.location.reload()}
                                    style={{ marginLeft: 'auto' }}
                                >
                                    🔄 Refresh Data
                                </button>
                            </div>

                            <div className="items-list">
                                {/* Enhanced Debug Info */}
                                <div style={{ 
                                    padding: '1.5rem 2rem', 
                                    background: 'rgba(59, 130, 246, 0.15)', 
                                    borderBottom: '1px solid rgba(59, 130, 246, 0.3)',
                                    fontSize: '0.875rem',
                                    color: '#60A5FA'
                                }}>
                                    <div style={{ marginBottom: '0.5rem' }}>
                                        <strong>🔍 Debug Info:</strong>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                                        <div>📊 Total Artists: <strong style={{ color: '#3B82F6' }}>{artists.length}</strong></div>
                                        <div>🏷️ Total Labels: <strong style={{ color: '#3B82F6' }}>{labels.length}</strong></div>
                                        <div>✅ Assignments: <strong style={{ color: '#3B82F6' }}>{Object.keys(artistLabelAssignments).length}</strong></div>
                                    </div>
                                    <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', fontSize: '0.8125rem' }}>
                                        <div><strong>Database Status:</strong></div>
                                        <div>Loading: {loading ? '⏳ Yes' : '✅ Complete'}</div>
                                        <div style={{ marginTop: '0.5rem', color: '#9CA3AF' }}>
                                            {artists.length === 0 ? '⚠️ Check browser console (F12) for detailed logs' : `✅ Found ${artists.length} artist(s) successfully`}
                                        </div>
                                    </div>
                                </div>

                                {artists.length === 0 ? (
                                    <div className="empty-state">
                                        <p style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>No artists found in database</p>
                                        <div style={{ 
                                            background: 'rgba(239, 68, 68, 0.1)', 
                                            padding: '1rem', 
                                            borderRadius: '8px',
                                            fontSize: '0.875rem',
                                            textAlign: 'left',
                                            maxWidth: '500px',
                                            margin: '0 auto'
                                        }}>
                                            <div style={{ marginBottom: '0.5rem' }}><strong>🔍 Troubleshooting:</strong></div>
                                            <div>1. Open browser console (F12) to see detailed logs</div>
                                            <div>2. Check if users exist in Firebase Database at path: <code>/users/</code></div>
                                            <div>3. Verify users have <code>role: "artist"</code></div>
                                            <div>4. Try registering a new artist account</div>
                                        </div>
                                    </div>
                                ) : (
                                    artists.map((artist) => (
                                        <div key={artist.uid} className="item-row artist-assignment-row">
                                            <div className="artist-info">
                                                <span className="item-name">{artist.name}</span>
                                                <span className="artist-email">{artist.email}</span>
                                            </div>
                                            <div className="label-assignment">
                                                <select
                                                    className="form-select-small"
                                                    value={artistLabelAssignments[artist.uid] || ''}
                                                    onChange={(e) => assignLabelToArtist(artist.uid, e.target.value)}
                                                >
                                                    <option value="">Select Label</option>
                                                    {labels.map(label => (
                                                        <option key={label} value={label}>{label}</option>
                                                    ))}
                                                </select>
                                                {artistLabelAssignments[artist.uid] && (
                                                    <span className="assigned-badge">
                                                        Assigned: {artistLabelAssignments[artist.uid]}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <style>{`
                    .master-data-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
                        gap: 2rem;
                        margin-top: 2rem;
                    }

                    .master-data-card {
                        padding: 0;
                        overflow: hidden;
                    }

                    .card-header {
                        padding: 2rem;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                    }

                    .header-content {
                        display: flex;
                        align-items: center;
                        gap: 1rem;
                    }

                    .header-icon {
                        color: var(--color-primary);
                    }

                    .card-header h2 {
                        margin: 0;
                        font-size: 1.5rem;
                        color: white;
                    }

                    .card-header p {
                        margin: 0.25rem 0 0 0;
                        font-size: 0.875rem;
                        color: rgba(255, 255, 255, 0.6);
                    }

                    .add-item-form {
                        padding: 1.5rem 2rem;
                        background: rgba(255, 255, 255, 0.02);
                        display: flex;
                        gap: 1rem;
                    }

                    .add-item-form .form-input {
                        flex: 1;
                        padding: 0.75rem 1rem;
                        background: rgba(255, 255, 255, 0.05);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 8px;
                        color: white;
                        font-size: 1rem;
                    }

                    .add-item-form .form-input:focus {
                        outline: none;
                        border-color: var(--color-primary);
                        background: rgba(255, 255, 255, 0.08);
                    }

                    .btn-primary {
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        padding: 0.75rem 1.5rem;
                        background: rgba(168, 85, 247, 0.2);
                        border: 1px solid rgba(168, 85, 247, 0.4);
                        color: #A855F7;
                        border-radius: 8px;
                        font-weight: 600;
                        cursor: pointer;
                        transition: all 0.2s;
                        white-space: nowrap;
                    }

                    .btn-primary:hover {
                        background: rgba(168, 85, 247, 0.3);
                        transform: translateY(-1px);
                    }

                    .items-list {
                        max-height: 400px;
                        overflow-y: auto;
                        padding: 1rem 0;
                    }

                    .item-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 1rem 2rem;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
                        transition: background 0.2s;
                    }

                    .item-row:hover {
                        background: rgba(255, 255, 255, 0.03);
                    }

                    .item-name {
                        color: white;
                        font-size: 1rem;
                    }

                    .btn-remove {
                        padding: 0.5rem;
                        background: rgba(239, 68, 68, 0.1);
                        border: 1px solid rgba(239, 68, 68, 0.3);
                        color: #EF4444;
                        border-radius: 6px;
                        cursor: pointer;
                        transition: all 0.2s;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }

                    .btn-remove:hover {
                        background: rgba(239, 68, 68, 0.2);
                        transform: scale(1.05);
                    }

                    .empty-state {
                        padding: 3rem 2rem;
                        text-align: center;
                        color: rgba(255, 255, 255, 0.4);
                        font-style: italic;
                    }

                    .notification {
                        position: fixed;
                        top: 2rem;
                        right: 2rem;
                        padding: 1rem 1.5rem;
                        border-radius: 8px;
                        font-weight: 600;
                        z-index: 10000;
                        animation: slideIn 0.3s ease-out;
                    }

                    .notification.success {
                        background: rgba(34, 197, 94, 0.2);
                        border: 1px solid rgba(34, 197, 94, 0.4);
                        color: #22C55E;
                    }

                    .notification.error {
                        background: rgba(239, 68, 68, 0.2);
                        border: 1px solid rgba(239, 68, 68, 0.4);
                        color: #EF4444;
                    }

                    @keyframes slideIn {
                        from {
                            transform: translateX(100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(0);
                            opacity: 1;
                        }
                    }

                    .loading-container {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        padding: 4rem;
                        gap: 1rem;
                    }

                    .spinner {
                        width: 40px;
                        height: 40px;
                        border: 4px solid rgba(168, 85, 247, 0.2);
                        border-top-color: #A855F7;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                    }

                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }

                    .artist-assignment-row {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        padding: 1.25rem 2rem;
                    }

                    .artist-info {
                        display: flex;
                        flex-direction: column;
                        gap: 0.25rem;
                    }

                    .artist-email {
                        font-size: 0.875rem;
                        color: rgba(255, 255, 255, 0.5);
                    }

                    .label-assignment {
                        display: flex;
                        align-items: center;
                        gap: 1rem;
                    }

                    .form-select-small {
                        padding: 0.5rem 1rem;
                        background: rgba(255, 255, 255, 0.05);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 6px;
                        color: white;
                        font-size: 0.875rem;
                        cursor: pointer;
                        transition: all 0.2s;
                        min-width: 200px;
                    }

                    .form-select-small:focus {
                        outline: none;
                        border-color: var(--color-primary);
                        background: rgba(255, 255, 255, 0.08);
                    }

                    .form-select-small option {
                        background: #1a1a2e;
                        color: white;
                    }

                    .assigned-badge {
                        padding: 0.375rem 0.75rem;
                        background: rgba(168, 85, 247, 0.15);
                        border: 1px solid rgba(168, 85, 247, 0.3);
                        color: #A855F7;
                        border-radius: 6px;
                        font-size: 0.75rem;
                        font-weight: 600;
                        white-space: nowrap;
                    }
                `}</style>
            </main>
        </div>
    );
};

export default MasterData;
