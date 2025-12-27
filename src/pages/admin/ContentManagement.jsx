import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Trash2, Ban, Music, User, AlertTriangle, Plus, X, Search, CheckCircle } from 'lucide-react';
import { database } from '../../firebase';
import { ref, onValue } from 'firebase/database';

const ContentManagement = () => {
    const [songs, setSongs] = useState([
        { id: 1, title: 'Inappropriate Song', artist: 'Bad Actor', artistId: 1, reason: 'Contains copyrighted material', status: 'flagged' },
        { id: 2, title: 'Spam Content', artist: 'Spammer User', artistId: 2, reason: 'Low quality spam', status: 'flagged' },
    ]);

    const [artists, setArtists] = useState([
        { id: 1, name: 'Bad Actor', email: 'bad@example.com', violations: 3, status: 'active' },
        { id: 2, name: 'Spammer User', email: 'spam@example.com', violations: 5, status: 'active' },
    ]);

    const [users, setUsers] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);

    // Fetch all users from Firebase
    useEffect(() => {
        const usersRef = ref(database, 'artist'); // Fetch from 'artist' node
        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                console.log('Fetched artists data from "artist" node:', data);

                const usersList = Object.keys(data)
                    .map(key => ({
                        id: key,
                        ...data[key]
                    }))
                    .filter(user => {
                        // Filter to show only users with displayName or name
                        const hasName = user.displayName || user.name;
                        console.log(`Artist ${user.id}:`, user, 'hasName:', hasName);
                        return hasName;
                    });

                // Remove duplicates based on email
                const uniqueUsers = [];
                const seenEmails = new Set();

                usersList.forEach(user => {
                    if (user.email && !seenEmails.has(user.email)) {
                        seenEmails.add(user.email);
                        uniqueUsers.push(user);
                    } else if (!user.email) {
                        // If no email, use ID as unique identifier
                        uniqueUsers.push(user);
                    }
                });

                console.log('Processed artists list (with duplicates):', usersList.length);
                console.log('Unique artists list:', uniqueUsers);
                console.log('Total unique artists found:', uniqueUsers.length);
                setUsers(uniqueUsers);
            } else {
                console.log('No artists found in Firebase "artist" node');
                setUsers([]);
            }
            setLoadingUsers(false);
        });

        return () => unsubscribe();
    }, []);

    const handleRemoveSong = (songId) => {
        if (confirm('Are you sure you want to remove this song?')) {
            setSongs(songs.filter(s => s.id !== songId));
            alert('Song removed successfully');
        }
    };

    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('all');

    const handleBanArtist = (artistId) => {
        const artist = artists.find(a => a.id === artistId);
        const action = artist.status === 'banned' ? 'unban' : 'ban';

        if (confirm(`Are you sure you want to ${action} this artist?`)) {
            setArtists(artists.map(a =>
                a.id === artistId ? { ...a, status: action === 'ban' ? 'banned' : 'active' } : a
            ));
            alert(`Artist ${action}ned successfully`);
        }
    };

    const filteredSongs = songs.filter(song =>
        song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredArtists = artists.filter(artist =>
        artist.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        artist.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState('song');
    const [newItem, setNewItem] = useState({ title: '', artist: '', artistEmail: '', reason: '', name: '', email: '', violations: 1 });

    const handleAddItem = (e) => {
        e.preventDefault();
        if (modalType === 'song') {
            const newSong = {
                id: songs.length + 1,
                title: newItem.title,
                artist: newItem.artist,
                artistId: Date.now(),
                reason: newItem.reason,
                status: 'flagged'
            };
            setSongs([...songs, newSong]);
        } else {
            const newArtist = {
                id: artists.length + 1,
                name: newItem.name,
                email: newItem.email,
                violations: parseInt(newItem.violations),
                status: 'active'
            };
            setArtists([...artists, newArtist]);
        }
        setIsModalOpen(false);
        setNewItem({ title: '', artist: '', artistEmail: '', reason: '', name: '', email: '', violations: 1 });
        alert(`${modalType === 'song' ? 'Song' : 'Artist'} added successfully`);
    };

    return (
        <div className="dashboard-layout">
            <Sidebar role="admin" />

            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <h1>Content Management</h1>
                        <p className="text-secondary">Moderate content and manage user violations</p>
                    </div>
                </div>

                {/* Search and Action Bar */}
                <div className="glass-card" style={{ padding: '1rem', marginBottom: '2rem', display: 'flex', gap: '2rem', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: '500px' }}>
                        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="form-input"
                            style={{ paddingLeft: '3rem', width: '100%' }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="form-input"
                            style={{ width: 'auto', cursor: 'pointer' }}
                        >
                            <option value="all" style={{ color: 'black' }}>All Content</option>
                            <option value="songs" style={{ color: 'black' }}>Flagged Songs</option>
                            <option value="artists" style={{ color: 'black' }}>Violating Artists</option>
                        </select>
                        <button className="btn-primary" onClick={() => setIsModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 28px', fontSize: '1.1rem', fontWeight: 'bold' }}>
                            <Plus size={24} />
                            Add Content
                        </button>
                    </div>
                </div>

                {/* Flagged Songs */}
                {(filterType === 'all' || filterType === 'songs') && (
                    <div className="content-section glass-card-elevated">
                        <h2 className="section-title">
                            <Music size={24} />
                            Flagged Songs
                        </h2>

                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Song Title</th>
                                        <th>Artist</th>
                                        <th>Reason</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredSongs.map(song => (
                                        <tr key={song.id}>
                                            <td>{song.title}</td>
                                            <td>{song.artist}</td>
                                            <td>{song.reason}</td>
                                            <td>
                                                <span className="badge badge-warning">{song.status}</span>
                                            </td>
                                            <td>
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleRemoveSong(song.id)}
                                                    title="Remove Song"
                                                >
                                                    <Trash2 size={16} />
                                                    Remove
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleBanArtist(song.artistId)}
                                                    style={{ marginLeft: '0.5rem' }}
                                                    title="Ban Artist"
                                                >
                                                    <Ban size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Problem Artists */}
                {(filterType === 'all' || filterType === 'artists') && (
                    <div className="content-section glass-card-elevated">
                        <h2 className="section-title">
                            <AlertTriangle size={24} />
                            Artists with Violations
                        </h2>

                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Artist Name</th>
                                        <th>Email</th>
                                        <th>Violations</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredArtists.map(artist => (
                                        <tr key={artist.id}>
                                            <td>{artist.name}</td>
                                            <td>{artist.email}</td>
                                            <td>
                                                <span className="badge badge-danger">{artist.violations}</span>
                                            </td>
                                            <td>
                                                <span className={`badge ${artist.status === 'banned' ? 'badge-danger' : 'badge-success'}`}>
                                                    {artist.status}
                                                </span>
                                            </td>
                                            <td>
                                                {artist.status === 'active' ? (
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleBanArtist(artist.id)}
                                                        title="Ban Artist"
                                                    >
                                                        <Ban size={16} />
                                                    </button>
                                                ) : (
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => handleBanArtist(artist.id)}
                                                        title="Unban Artist"
                                                    >
                                                        <CheckCircle size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>

            {isModalOpen && (
                <div className="modal-overlay" style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    animation: 'fadeIn 0.2s ease-out'
                }} onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false) }}>
                    <div className="glass-card-elevated" style={{
                        width: '500px',
                        maxWidth: '95%',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        padding: '2rem',
                        borderRadius: '20px',
                        animation: 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                        background: 'rgba(255, 255, 255, 0.05)',
                        backdropFilter: 'blur(10px)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h2 style={{ margin: 0 }}>Add New Content</h2>
                            <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: '4px', display: 'flex' }}>
                                <X size={24} />
                            </button>
                        </div>

                        <div style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', background: 'rgba(255,255,255,0.05)', padding: '4px', borderRadius: '12px' }}>
                            <button
                                className={`btn`}
                                onClick={() => setModalType('song')}
                                style={{
                                    flex: 1,
                                    background: modalType === 'song' ? 'var(--color-primary)' : 'transparent',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '8px 16px',
                                    fontWeight: modalType === 'song' ? '600' : 'normal'
                                }}
                            >
                                Flagged Song
                            </button>
                            <button
                                className={`btn`}
                                onClick={() => setModalType('artist')}
                                style={{
                                    flex: 1,
                                    background: modalType === 'artist' ? 'var(--color-primary)' : 'transparent',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    padding: '8px 16px',
                                    fontWeight: modalType === 'artist' ? '600' : 'normal'
                                }}
                            >
                                Violating Artist
                            </button>
                        </div>

                        <form onSubmit={handleAddItem} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {modalType === 'song' ? (
                                <>
                                    <div className="form-group">
                                        <label>Song Title</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            required
                                            value={newItem.title}
                                            onChange={e => setNewItem({ ...newItem, title: e.target.value })}
                                            placeholder="Enter song title"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Select Artist *</label>
                                        <select
                                            className="form-input"
                                            required
                                            value={newItem.artistEmail}
                                            onChange={e => {
                                                const selectedUser = users.find(u => u.email === e.target.value);
                                                setNewItem({
                                                    ...newItem,
                                                    artistEmail: e.target.value,
                                                    artist: selectedUser ? (selectedUser.displayName || selectedUser.name) : ''
                                                });
                                            }}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <option value="" style={{ color: 'black' }}>
                                                {loadingUsers ? 'Loading artists...' : 'Select an artist'}
                                            </option>
                                            {users.map(user => (
                                                <option
                                                    key={user.id}
                                                    value={user.email}
                                                    style={{ color: 'black' }}
                                                >
                                                    {user.displayName || user.name || user.email}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Flag Reason</label>
                                        <textarea
                                            className="form-input"
                                            required
                                            value={newItem.reason}
                                            onChange={e => setNewItem({ ...newItem, reason: e.target.value })}
                                            placeholder="Why is it flagged?"
                                            rows="4"
                                            style={{ resize: 'none' }}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="form-group">
                                        <label>Artist Name</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            required
                                            value={newItem.name}
                                            onChange={e => setNewItem({ ...newItem, name: e.target.value })}
                                            placeholder="Enter artist name"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email Address</label>
                                        <input
                                            type="email"
                                            className="form-input"
                                            required
                                            value={newItem.email}
                                            onChange={e => setNewItem({ ...newItem, email: e.target.value })}
                                            placeholder="Enter email"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Violation Count</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            required
                                            min="1"
                                            value={newItem.violations}
                                            onChange={e => setNewItem({ ...newItem, violations: e.target.value })}
                                        />
                                    </div>
                                </>
                            )}
                            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: 'auto', padding: '14px' }}>
                                Add {modalType === 'song' ? 'Song' : 'Artist'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            <style jsx>{`
        .content-section {
          padding: var(--space-xl);
          margin-bottom: var(--space-xl);
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.5rem;
          margin-bottom: var(--space-lg);
        }
      `}</style>
        </div>
    );
};

export default ContentManagement;
