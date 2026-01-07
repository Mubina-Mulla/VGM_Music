import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Plus, Trash2, Tag, Music2, Users, Edit2 } from 'lucide-react';
import { database } from '../../firebase';
import { ref, set, remove, onValue } from 'firebase/database';

const MasterData = () => {
    const [labels, setLabels] = useState([]);
    const [artists, setArtists] = useState([]);
    const [artistLabelAssignments, setArtistLabelAssignments] = useState({});
    const [newLabel, setNewLabel] = useState('');
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState({ show: false, message: '', type: '' });
    const [isEditing, setIsEditing] = useState(false);

    // New form states for horizontal assignment form
    const [selectedArtistForAssignment, setSelectedArtistForAssignment] = useState('');
    const [selectedLabelsForAssignment, setSelectedLabelsForAssignment] = useState([]);
    const LABEL_LIMIT = 4;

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
                const usersRef = ref(database, 'artist');
                unsubscribeUsers = onValue(usersRef, (snapshot) => {
                    if (snapshot.exists()) {
                        const usersData = snapshot.val();

                        // Use Map to ensure unique artists by EMAIL (not uid)
                        const artistsMap = new Map();

                        Object.entries(usersData).forEach(([emailKey, user]) => {
                            if (!user) return;

                            const email = user.email || emailKey.replace(/_/g, '.').replace('_at_', '@');
                            const uid = user.uid || emailKey;

                            console.log(`\n🔍 Processing artist: ${user.name || emailKey}`);
                            console.log(`   emailKey: "${emailKey}"`);
                            console.log(`   user.uid from Firebase: "${user.uid}"`);
                            console.log(`   Final UID being used: "${uid}"`);
                            console.log(`   Profile Completed: ${user.profileCompleted ? 'YES ✅' : 'NO ❌'}`);
                            console.log(`   ⚠️ ${user.uid ? 'Has UID' : 'NO UID - using emailKey!'}`);

                            // Only add if email not already in map AND profile is complete
                            if (!artistsMap.has(email) && user.profileCompleted === true) {
                                artistsMap.set(email, {
                                    uid: uid,
                                    emailKey: emailKey,
                                    name: user.name || email.split('@')[0],
                                    email: email,
                                    profileCompleted: true
                                });
                            }
                        });

                        // Convert Map to Array and sort by name
                        const artistsList = Array.from(artistsMap.values())
                            .sort((a, b) => a.name.localeCompare(b.name));

                        console.log('👥 Artists loaded (with complete profiles):', artistsList.length);
                        console.log('📋 Artists details:');
                        artistsList.forEach(artist => {
                            console.log(`  - ${artist.name}: emailKey="${artist.emailKey}", email="${artist.email}", profileCompleted=${artist.profileCompleted}`);
                        });

                        setArtists(artistsList);
                    } else {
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



    const assignLabelToArtist = async (artistUid, labelsArray) => {
        console.log('💾 assignLabelToArtist called with:');
        console.log('  artistUid (emailKey):', artistUid);
        console.log('  labels:', labelsArray);

        try {
            const updatedAssignments = {
                ...artistLabelAssignments,
                [artistUid]: labelsArray
            };

            console.log('📊 Updated assignments object:', updatedAssignments);
            console.log('🔥 Saving to Firebase: masterData/artistLabelAssignments');

            await set(ref(database, 'masterData/artistLabelAssignments'), updatedAssignments);
            setArtistLabelAssignments(updatedAssignments);

            console.log('✅ Successfully saved to Firebase!');
            showNotification('✅ Labels assigned successfully', 'success');
        } catch (error) {
            console.error('❌ Error assigning labels:', error);
            showNotification('Error assigning labels', 'error');
        }
    };

    const handleAssignLabel = async () => {
        console.log('🔍 Assign Label clicked!');
        console.log('Selected Artist (emailKey):', selectedArtistForAssignment);
        console.log('Selected Labels:', selectedLabelsForAssignment);

        if (!selectedArtistForAssignment) {
            showNotification('Please select an artist', 'error');
            return;
        }
        if (selectedLabelsForAssignment.length === 0) {
            showNotification('Please select at least one label', 'error');
            return;
        }
        if (selectedLabelsForAssignment.length > LABEL_LIMIT) {
            showNotification(`You can assign maximum ${LABEL_LIMIT} labels`, 'error');
            return;
        }

        console.log('✅ Calling assignLabelToArtist...');
        await assignLabelToArtist(selectedArtistForAssignment, selectedLabelsForAssignment);

        // Reset form
        setSelectedArtistForAssignment('');
        setSelectedLabelsForAssignment([]);
        setIsEditing(false);
    };

    const handleEditAssignment = (artistUid) => {
        const assignedLabels = artistLabelAssignments[artistUid];
        const labelsArray = Array.isArray(assignedLabels) ? assignedLabels : [assignedLabels];

        setSelectedArtistForAssignment(artistUid);
        setSelectedLabelsForAssignment(labelsArray);
        setIsEditing(true);

        // Scroll to form
        const formElement = document.querySelector('.assignment-form-horizontal');
        if (formElement) {
            formElement.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const toggleLabelSelection = (label) => {
        setSelectedLabelsForAssignment(prev => {
            if (prev.includes(label)) {
                return prev.filter(l => l !== label);
            } else {
                if (prev.length >= LABEL_LIMIT) {
                    showNotification(`Maximum ${LABEL_LIMIT} labels allowed`, 'error');
                    return prev;
                }
                return [...prev, label];
            }
        });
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

                            <div className="assignment-form-horizontal">
                                <div className="form-group-horizontal" style={{ flex: 2 }}>
                                    <label className="form-label-horizontal">Label Name</label>
                                    <input
                                        type="text"
                                        className="form-select-horizontal"
                                        placeholder="Enter new label name..."
                                        value={newLabel}
                                        onChange={(e) => setNewLabel(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && addLabel()}
                                    />
                                </div>
                                <button className="btn-assign-horizontal" onClick={addLabel}>
                                    <Plus size={18} />
                                    Add Label
                                </button>
                            </div>

                            <div className="labels-grid-section">
                                {labels.length === 0 ? (
                                    <div className="empty-state">No labels added yet</div>
                                ) : (
                                    <div className="labels-grid">
                                        {labels.map((label, index) => (
                                            <div key={index} className="label-card">
                                                <div className="label-card-content">
                                                    <Tag size={16} className="label-card-icon" />
                                                    <span className="label-card-name">{label}</span>
                                                </div>
                                                <button
                                                    className="btn-remove-assignment"
                                                    onClick={() => removeLabel(label)}
                                                    title="Remove label"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>



                        {/* Artist Label Assignments Section */}
                        <div className="master-data-card glass-card-elevated" style={{ gridColumn: '1 / -1' }}>
                            <div className="card-header">
                                <div className="header-content">
                                    <Users size={24} className="header-icon" />
                                    <div>
                                        <h2>Assign Labels to Artists</h2>
                                        <p>Set default labels for artist song uploads</p>
                                    </div>
                                </div>
                            </div>

                            {/* Horizontal Assignment Form */}
                            <div className="assignment-form-horizontal" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-end' }}>
                                    <div className="form-group-horizontal" style={{ flex: 1 }}>
                                        <label className="form-label-horizontal">1. Select Artist</label>
                                        <select
                                            className="form-select-horizontal"
                                            value={selectedArtistForAssignment}
                                            onChange={(e) => setSelectedArtistForAssignment(e.target.value)}
                                        >
                                            <option value="">Choose an artist...</option>
                                            {artists.map((artist) => (
                                                <option key={artist.uid} value={artist.uid}>
                                                    {artist.name} ({artist.email})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <button
                                        className="btn-assign-horizontal"
                                        onClick={handleAssignLabel}
                                        disabled={!selectedArtistForAssignment || selectedLabelsForAssignment.length === 0}
                                        style={isEditing ? { background: 'rgba(34, 197, 94, 0.2)', borderColor: 'rgba(34, 197, 94, 0.4)', color: '#22C55E' } : {}}
                                    >
                                        {isEditing ? <Edit2 size={18} /> : <Tag size={18} />}
                                        {isEditing ? 'Update Labels' : `Assign ${selectedLabelsForAssignment.length > 0 ? `${selectedLabelsForAssignment.length} Labels` : 'Labels'}`}
                                    </button>

                                    {isEditing && (
                                        <button
                                            className="btn-assign-horizontal"
                                            onClick={() => {
                                                setIsEditing(false);
                                                setSelectedArtistForAssignment('');
                                                setSelectedLabelsForAssignment([]);
                                            }}
                                            style={{ background: 'rgba(255, 255, 255, 0.05)', borderColor: 'rgba(255, 255, 255, 0.1)', color: 'white' }}
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>

                                <div className="form-group-horizontal" style={{ marginTop: '1.5rem' }}>
                                    <label className="form-label-horizontal">2. Select Labels (Max {LABEL_LIMIT})</label>
                                    <div className="multi-select-labels">
                                        {labels.map((label) => (
                                            <div
                                                key={label}
                                                className={`label-option ${selectedLabelsForAssignment.includes(label) ? 'selected' : ''}`}
                                                onClick={() => toggleLabelSelection(label)}
                                            >
                                                <div className="checkbox">
                                                    {selectedLabelsForAssignment.includes(label) && <div className="check-inner" />}
                                                </div>
                                                <span>{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                    {selectedLabelsForAssignment.length > 0 && (
                                        <div className="selected-labels-summary">
                                            Selected: {selectedLabelsForAssignment.join(', ')}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Assignments List */}
                            <div className="assignments-list-section">
                                <div className="assignments-header">
                                    <h3>Current Assignments</h3>
                                    <span className="assignments-count">
                                        {Object.keys(artistLabelAssignments).length} artists assigned
                                    </span>
                                </div>

                                <div className="assignments-grid">
                                    {artists.length === 0 ? (
                                        <div className="empty-state">
                                            <p style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>No artists found</p>
                                            <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)' }}>
                                                Artists will appear here once they register
                                            </p>
                                        </div>
                                    ) : Object.keys(artistLabelAssignments).length === 0 ? (
                                        <div className="empty-state">
                                            <p style={{ fontSize: '1.125rem', marginBottom: '1rem' }}>No labels assigned yet</p>
                                            <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)' }}>
                                                Use the form above to assign labels to artists
                                            </p>
                                        </div>
                                    ) : (
                                        artists
                                            .filter(artist => {
                                                const assignedLabels = artistLabelAssignments[artist.uid];
                                                return assignedLabels && (Array.isArray(assignedLabels) ? assignedLabels.length > 0 : true);
                                            })
                                            .map((artist) => {
                                                const assignedLabels = artistLabelAssignments[artist.uid];
                                                const labelsList = Array.isArray(assignedLabels) ? assignedLabels : (assignedLabels ? [assignedLabels] : []);

                                                return (
                                                    <div key={artist.uid} className="assignment-card" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                                                            <div className="assignment-artist-info">
                                                                <Users size={16} className="assignment-icon" />
                                                                <div>
                                                                    <div className="assignment-artist-name">{artist.name}</div>
                                                                    <div className="assignment-artist-email">{artist.email}</div>
                                                                </div>
                                                            </div>
                                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                                <button
                                                                    className="btn-remove-assignment"
                                                                    onClick={() => handleEditAssignment(artist.uid)}
                                                                    title="Edit labels"
                                                                    style={{ background: 'rgba(168, 85, 247, 0.1)', borderColor: 'rgba(168, 85, 247, 0.3)', color: '#A855F7' }}
                                                                >
                                                                    <Edit2 size={14} />
                                                                </button>
                                                                <button
                                                                    className="btn-remove-assignment"
                                                                    onClick={() => assignLabelToArtist(artist.uid, [])}
                                                                    title="Remove all assignments"
                                                                >
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                        <div className="assigned-labels-container">
                                                            {labelsList.map((label, idx) => (
                                                                <div key={idx} className="assignment-label-badge">
                                                                    <Tag size={12} />
                                                                    {label}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                );
                                            })
                                    )}
                                </div>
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
                        top: 1.5rem;
                        left: 50%;
                        transform: translateX(-50%);
                        padding: 0.875rem 1.25rem;
                        border-radius: 10px;
                        font-weight: 600;
                        font-size: 0.9375rem;
                        z-index: 10000;
                        animation: slideInTop 0.3s ease-out;
                        max-width: 450px;
                        min-width: 300px;
                        width: auto;
                        height: auto;
                        max-height: 100px;
                        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
                        text-align: center;
                        line-height: 1.4;
                    }

                    .notification.success {
                        background: rgba(34, 197, 94, 0.95);
                        border: 1px solid rgba(34, 197, 94, 1);
                        color: #ffffff;
                        backdrop-filter: blur(10px);
                    }

                    .notification.error {
                        background: rgba(239, 68, 68, 0.95);
                        border: 1px solid rgba(239, 68, 68, 1);
                        color: #ffffff;
                        backdrop-filter: blur(10px);
                    }

                    @keyframes slideInTop {
                        from {
                            transform: translateX(-50%) translateY(-100%);
                            opacity: 0;
                        }
                        to {
                            transform: translateX(-50%) translateY(0);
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

                    /* NEW HORIZONTAL FORM STYLES */
                    .assignment-form-horizontal {
                        padding: 2rem;
                        background: rgba(255, 255, 255, 0.02);
                        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                        display: flex;
                        gap: 1.5rem;
                        align-items: flex-end;
                    }

                    .form-group-horizontal {
                        flex: 1;
                        display: flex;
                        flex-direction: column;
                        gap: 0.5rem;
                    }

                    .form-label-horizontal {
                        font-size: 0.875rem;
                        font-weight: 600;
                        color: rgba(255, 255, 255, 0.7);
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                    }

                    .form-select-horizontal {
                        padding: 0.875rem 1.25rem;
                        background: rgba(255, 255, 255, 0.05);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 8px;
                        color: white;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: all 0.2s;
                    }

                    .form-select-horizontal:focus {
                        outline: none;
                        border-color: var(--color-primary);
                        background: rgba(255, 255, 255, 0.08);
                    }

                    .form-select-horizontal option {
                        background: #1a1a2e;
                        color: white;
                    }

                    .btn-assign-horizontal {
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        padding: 0.875rem 2rem;
                        background: linear-gradient(135deg, rgba(168, 85, 247, 0.2), rgba(139, 92, 246, 0.2));
                        border: 1px solid rgba(168, 85, 247, 0.4);
                        color: #A855F7;
                        border-radius: 8px;
                        font-weight: 600;
                        font-size: 1rem;
                        cursor: pointer;
                        transition: all 0.3s;
                        white-space: nowrap;
                    }

                    .btn-assign-horizontal:hover:not(:disabled) {
                        background: linear-gradient(135deg, rgba(168, 85, 247, 0.3), rgba(139, 92, 246, 0.3));
                        transform: translateY(-2px);
                        box-shadow: 0 8px 20px rgba(168, 85, 247, 0.3);
                    }

                    .btn-assign-horizontal:disabled {
                        opacity: 0.4;
                        cursor: not-allowed;
                    }

                    .assignments-list-section {
                        padding: 2rem;
                    }

                    .assignments-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 1.5rem;
                        padding-bottom: 1rem;
                        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                    }

                    .assignments-header h3 {
                        margin: 0;
                        font-size: 1.125rem;
                        color: white;
                    }

                    .assignments-count {
                        padding: 0.375rem 0.875rem;
                        background: rgba(168, 85, 247, 0.15);
                        border: 1px solid rgba(168, 85, 247, 0.3);
                        color: #A855F7;
                        border-radius: 20px;
                        font-size: 0.8125rem;
                        font-weight: 600;
                    }

                    .assignments-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                        gap: 1rem;
                    }

                    .assignment-card {
                        display: flex;
                        align-items: center;
                        gap: 1rem;
                        padding: 1.25rem;
                        background: rgba(255, 255, 255, 0.03);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 12px;
                        transition: all 0.2s;
                    }

                    .assignment-card:hover {
                        background: rgba(255, 255, 255, 0.05);
                        border-color: rgba(168, 85, 247, 0.3);
                        transform: translateY(-2px);
                    }

                    .assignment-artist-info {
                        flex: 1;
                        display: flex;
                        align-items: center;
                        gap: 0.75rem;
                    }

                    .assignment-icon {
                        color: rgba(168, 85, 247, 0.7);
                    }

                    .assignment-artist-name {
                        font-size: 0.9375rem;
                        font-weight: 600;
                        color: white;
                        margin-bottom: 0.25rem;
                    }

                    .assignment-artist-email {
                        font-size: 0.8125rem;
                        color: rgba(255, 255, 255, 0.5);
                    }

                    .assignment-label-badge {
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        padding: 0.5rem 1rem;
                        background: rgba(34, 197, 94, 0.15);
                        border: 1px solid rgba(34, 197, 94, 0.3);
                        color: #22C55E;
                        border-radius: 8px;
                        font-size: 0.8125rem;
                        font-weight: 600;
                        white-space: nowrap;
                    }

                    .btn-remove-assignment {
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

                    .btn-remove-assignment:hover {
                        background: rgba(239, 68, 68, 0.2);
                        transform: scale(1.1);
                    }

                    /* Labels Grid Styles */
                    .labels-grid-section {
                        padding: 2rem;
                    }

                    .labels-grid {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                        gap: 1rem;
                    }

                    .label-card {
                        display: flex;
                        align-items: center;
                        justify-content: space-between;
                        padding: 1rem 1.25rem;
                        background: rgba(255, 255, 255, 0.03);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 12px;
                        transition: all 0.2s;
                    }

                    .label-card:hover {
                        background: rgba(255, 255, 255, 0.05);
                        border-color: rgba(168, 85, 247, 0.3);
                        transform: translateY(-2px);
                    }

                    .label-card-content {
                        display: flex;
                        align-items: center;
                        gap: 0.75rem;
                        flex: 1;
                    }

                    .label-card-icon {
                        color: rgba(168, 85, 247, 0.7);
                        flex-shrink: 0;
                    }

                    .label-card-name {
                        font-size: 0.9375rem;
                        font-weight: 600;
                        color: white;
                        word-break: break-word;
                    }

                    /* ===== MOBILE RESPONSIVE STYLES ===== */
                    @media (max-width: 768px) {
                        /* Force proper width containment */
                        .dashboard-main {
                            margin-left: 0 !important;
                            padding: var(--space-md) !important;
                            padding-top: 5rem !important;
                            width: 100% !important;
                            max-width: 100vw !important;
                            overflow-x: hidden !important;
                            box-sizing: border-box !important;
                        }

                        /* Dashboard header - proper sizing */
                        .dashboard-header {
                            margin-bottom: var(--space-lg) !important;
                        }

                        .dashboard-header h1 {
                            font-size: 1.5rem !important;
                            line-height: 1.3 !important;
                            word-break: break-word !important;
                        }

                        /* Master data grid - single column */
                        .master-data-grid {
                            grid-template-columns: 1fr !important;
                            gap: var(--space-md) !important;
                            margin-top: var(--space-lg) !important;
                        }

                        /* Cards - proper mobile sizing */
                        .master-data-card {
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }

                        /* Card header - stack on mobile */
                        .card-header {
                            padding: var(--space-lg) !important;
                            flex-direction: column !important;
                            align-items: flex-start !important;
                            gap: var(--space-sm) !important;
                        }

                        .card-header h2 {
                            font-size: 1.25rem !important;
                        }

                        .card-header p {
                            font-size: 0.8125rem !important;
                        }

                        /* Horizontal assignment form - stack on mobile */
                        .assignment-form-horizontal {
                            flex-direction: column !important;
                            padding: var(--space-md) !important;
                            gap: var(--space-md) !important;
                            align-items: stretch !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }

                        .assignment-form-horizontal > div {
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                            flex-direction: column !important;
                        }

                        .form-group-horizontal {
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }

                        .form-label-horizontal {
                            font-size: 0.75rem !important;
                        }

                        .form-select-horizontal {
                            width: 100% !important;
                            max-width: 100% !important;
                            font-size: 16px !important; /* Prevent iOS zoom */
                            padding: 0.875rem 1rem !important;
                            box-sizing: border-box !important;
                        }

                        /* Buttons - full width on mobile */
                        .btn-assign-horizontal,
                        .btn-primary {
                            width: 100% !important;
                            max-width: 100% !important;
                            justify-content: center !important;
                            padding: 0.875rem 1.5rem !important;
                            font-size: 0.9375rem !important;
                            box-sizing: border-box !important;
                        }

                        /* Multi-select labels - responsive grid */
                        .multi-select-labels {
                            grid-template-columns: 1fr !important;
                            gap: 0.5rem !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }

                        .label-option {
                            width: 100% !important;
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }

                        /* Labels grid - single column on small screens */
                        .labels-grid-section {
                            padding: var(--space-md) !important;
                        }

                        .labels-grid {
                            grid-template-columns: 1fr !important;
                            gap: var(--space-sm) !important;
                        }

                        /* Label cards - full width */
                        .label-card {
                            padding: var(--space-md) !important;
                            width: 100% !important;
                            box-sizing: border-box !important;
                        }

                        .label-card-name {
                            font-size: 0.875rem !important;
                            overflow: hidden !important;
                            text-overflow: ellipsis !important;
                        }

                        /* Remove buttons - touch friendly */
                        .btn-remove-assignment,
                        .btn-remove {
                            min-width: 40px !important;
                            min-height: 40px !important;
                            padding: 0.625rem !important;
                        }

                        /* Assignments list section */
                        .assignments-list-section {
                            padding: var(--space-md) !important;
                        }

                        .assignments-header {
                            flex-direction: column !important;
                            align-items: flex-start !important;
                            gap: var(--space-sm) !important;
                        }

                        .assignments-header h3 {
                            font-size: 1rem !important;
                        }

                        .assignments-count {
                            font-size: 0.75rem !important;
                            padding: 0.375rem 0.75rem !important;
                        }

                        /* Assignments grid - single column */
                        .assignments-grid {
                            grid-template-columns: 1fr !important;
                            gap: var(--space-sm) !important;
                        }

                        /* Assignment cards - stack elements */
                        .assignment-card {
                            flex-direction: column !important;
                            align-items: flex-start !important;
                            padding: var(--space-md) !important;
                            gap: var(--space-sm) !important;
                        }

                        .assignment-artist-info {
                            width: 100% !important;
                        }

                        .assignment-artist-name {
                            font-size: 0.875rem !important;
                        }

                        .assignment-artist-email {
                            font-size: 0.75rem !important;
                            overflow: hidden !important;
                            text-overflow: ellipsis !important;
                            white-space: nowrap !important;
                            max-width: 100% !important;
                        }

                        .assignment-label-badge {
                            font-size: 0.75rem !important;
                            padding: 0.5rem 0.875rem !important;
                        }

                        /* Notification - compact toast at top center */
                        .notification {
                            position: fixed !important;
                            top: 1.5rem !important;
                            left: 50% !important;
                            right: auto !important;
                            bottom: auto !important;
                            transform: translateX(-50%) !important;
                            width: auto !important;
                            max-width: 90vw !important;
                            min-width: 260px !important;
                            max-height: 80px !important;
                            height: auto !important;
                            font-size: 0.875rem !important;
                            line-height: 1.4 !important;
                            padding: 0.875rem 1.125rem !important;
                            margin: 0 !important;
                            box-sizing: border-box !important;
                            z-index: 99999 !important;
                            text-align: center !important;
                            word-wrap: break-word !important;
                            overflow-wrap: break-word !important;
                            border-radius: 10px !important;
                            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5) !important;
                            display: inline-block !important;
                            white-space: normal !important;
                        }

                        .notification.success {
                            background: rgba(34, 197, 94, 0.95) !important;
                            border: 1px solid rgba(34, 197, 94, 1) !important;
                            color: #ffffff !important;
                        }

                        .notification.error {
                            background: rgba(239, 68, 68, 0.95) !important;
                            border: 1px solid rgba(239, 68, 68, 1) !important;
                            color: #ffffff !important;
                        }

                        @keyframes slideIn {
                            from {
                                transform: translateX(-50%) translateY(-100%);
                                opacity: 0;
                            }
                            to {
                                transform: translateX(-50%) translateY(0);
                                opacity: 1;
                            }
                        }

                        /* Loading container */
                        .loading-container {
                            padding: 2rem !important;
                        }

                        /* Empty state */
                        .empty-state {
                            padding: 2rem 1rem !important;
                            font-size: 0.875rem !important;
                        }

                        /* Universal width fix */
                        * {
                            max-width: 100% !important;
                        }
                    }

                    /* Extra small devices */
                    @media (max-width: 480px) {
                        .dashboard-header h1 {
                            font-size: 1.25rem !important;
                        }

                        .card-header {
                            padding: var(--space-md) !important;
                        }

                        .card-header h2 {
                            font-size: 1.125rem !important;
                        }

                        .assignment-form-horizontal {
                            padding: var(--space-sm) !important;
                        }

                        .labels-grid-section,
                        .assignments-list-section {
                            padding: var(--space-sm) !important;
                        }

                        .label-card,
                        .assignment-card {
                            padding: var(--space-sm) !important;
                        }
                    }

                    .multi-select-labels {
                        display: grid;
                        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
                        gap: 0.75rem;
                        max-height: 200px;
                        overflow-y: auto;
                        padding: 0.5rem;
                        background: rgba(0, 0, 0, 0.2);
                        border-radius: 8px;
                        border: 1px solid rgba(255, 255, 255, 0.05);
                    }

                    .label-option {
                        display: flex;
                        align-items: center;
                        gap: 0.75rem;
                        padding: 0.75rem 1rem;
                        background: rgba(255, 255, 255, 0.03);
                        border: 1px solid rgba(255, 255, 255, 0.1);
                        border-radius: 8px;
                        cursor: pointer;
                        transition: all 0.2s;
                        user-select: none;
                    }

                    .label-option:hover {
                        background: rgba(255, 255, 255, 0.06);
                        border-color: rgba(168, 85, 247, 0.3);
                    }

                    .label-option.selected {
                        background: rgba(168, 85, 247, 0.1);
                        border-color: #A855F7;
                    }

                    .checkbox {
                        width: 18px;
                        height: 18px;
                        border: 2px solid rgba(255, 255, 255, 0.3);
                        border-radius: 4px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        transition: all 0.2s;
                    }

                    .label-option.selected .checkbox {
                        border-color: #A855F7;
                        background: #A855F7;
                    }

                    .check-inner {
                        width: 8px;
                        height: 8px;
                        background: white;
                        border-radius: 1px;
                    }

                    .selected-labels-summary {
                        margin-top: 1rem;
                        font-size: 0.875rem;
                        color: #A855F7;
                        font-weight: 600;
                    }

                    .assigned-labels-container {
                        display: flex;
                        flex-wrap: wrap;
                        gap: 0.5rem;
                    }

                    .assignment-label-badge {
                        display: flex;
                        align-items: center;
                        gap: 0.4rem;
                        padding: 0.4rem 0.75rem;
                        background: rgba(34, 197, 94, 0.15);
                        border: 1px solid rgba(34, 197, 94, 0.3);
                        color: #22C55E;
                        border-radius: 6px;
                        font-size: 0.75rem;
                        font-weight: 600;
                    }
                `}</style>
            </main>
        </div>
    );
};

export default MasterData;
