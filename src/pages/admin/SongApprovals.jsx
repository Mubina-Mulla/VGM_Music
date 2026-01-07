import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Music, CheckCircle, XCircle, Download, Play, FileDown, MoreVertical } from 'lucide-react';
import { database, storage } from '../../firebase';
import { ref, onValue, update, get, set } from 'firebase/database';
import { ref as storageRef, listAll, getDownloadURL } from 'firebase/storage';
// CSV export utility - no external libraries needed

const SongApprovals = () => {
    const [songs, setSongs] = useState([]);
    const [approvedSongs, setApprovedSongs] = useState([]);
    const [selectedSong, setSelectedSong] = useState(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [showActionMenu, setShowActionMenu] = useState(null);
    const [artistStats, setArtistStats] = useState({});

    // Load songs from Firebase
    useEffect(() => {
        const songsRef = ref(database, 'songs');

        const unsubscribe = onValue(songsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const songsArray = Object.entries(data).map(([id, song]) => ({
                    id,
                    ...song
                }));

                // Filter pending and approved songs
                const pending = songsArray.filter(song => song.status === 'pending' || !song.status);
                const approved = songsArray.filter(song => song.status === 'approved');

                setSongs(pending);
                setApprovedSongs(approved);

                // Calculate artist stats
                calculateArtistStats(approved);
            } else {
                setSongs([]);
                setApprovedSongs([]);
            }
        });

        return () => unsubscribe();
    }, []);

    const calculateArtistStats = (approvedSongsList) => {
        const stats = {};
        approvedSongsList.forEach(song => {
            const artistName = song.primaryArtist || song.artistName || 'Unknown';
            const artistEmail = song.artistEmail || song.uploadedBy;

            if (!stats[artistEmail]) {
                stats[artistEmail] = {
                    name: artistName,
                    email: artistEmail,
                    totalSongs: 0,
                    totalDownloads: 0,
                    songs: []
                };
            }

            stats[artistEmail].totalSongs += 1;
            stats[artistEmail].totalDownloads += (song.downloads || 0);
            stats[artistEmail].songs.push(song);
        });

        setArtistStats(stats);
    };

    const handleApprove = async (song) => {
        try {
            const songRef = ref(database, `songs/${song.id}`);
            await update(songRef, {
                status: 'approved',
                approvedDate: new Date().toISOString(),
                downloads: 0
            });

            alert('Song approved successfully!');
        } catch (error) {
            console.error('Error approving song:', error);
            alert('Failed to approve song');
        }
    };

    const handleReject = async (song) => {
        if (!rejectionReason.trim()) {
            alert('Please provide a rejection reason');
            return;
        }

        try {
            const songRef = ref(database, `songs/${song.id}`);
            await update(songRef, {
                status: 'rejected',
                rejectionReason: rejectionReason,
                rejectedDate: new Date().toISOString()
            });

            setSelectedSong(null);
            setRejectionReason('');
            alert('Song rejected successfully!');
        } catch (error) {
            console.error('Error rejecting song:', error);
            alert('Failed to reject song');
        }
    };

    const incrementDownload = async (songId) => {
        try {
            const song = approvedSongs.find(s => s.id === songId);
            const currentDownloads = song?.downloads || 0;

            const songRef = ref(database, `songs/${songId}`);
            await update(songRef, {
                downloads: currentDownloads + 1,
                lastDownloaded: new Date().toISOString()
            });

            console.log('Download count incremented');
        } catch (error) {
            console.error('Error incrementing download:', error);
        }
    };

    // Helper function to find audio file in Firebase Storage or artist-specific database
    const findAudioInStorage = async (song) => {
        try {
            console.log('🔍 Searching for audio file for song:', song.title);
            console.log('📋 Song details:', { id: song.id, artistUID: song.artistUID, uploadedBy: song.uploadedBy });

            // OPTION 1: Check artist-specific database path by song ID
            if ((song.artistUID || song.uploadedBy) && song.id) {
                const artistUID = song.artistUID || song.uploadedBy;
                const songId = song.id;
                console.log('📍 Checking artist-specific path:', `/artist/${artistUID}/songs/${songId}`);

                try {
                    const artistSongRef = ref(database, `/artist/${artistUID}/songs/${songId}`);
                    const snapshot = await get(artistSongRef);

                    if (snapshot.exists()) {
                        const songData = snapshot.val();
                        console.log('📂 Found artist song data:', songData);

                        if (songData.audioUrl) {
                            console.log('✅ Found audioUrl in artist database:', songData.audioUrl);
                            return {
                                url: songData.audioUrl,
                                fileName: songData.audioFileName || `${song.title}.mp3`
                            };
                        }
                    } else {
                        console.log('⚠️ Song not found in artist-specific path');
                    }
                } catch (dbError) {
                    console.log('⚠️ Error reading artist database path:', dbError.message);
                }
            }

            // OPTION 2: Search all artist songs if we have artistUID but no song ID match
            if (song.artistUID || song.uploadedBy) {
                const artistUID = song.artistUID || song.uploadedBy;
                console.log('📍 Searching all songs for artist:', artistUID);

                try {
                    const artistSongsRef = ref(database, `/artist/${artistUID}/songs`);
                    const snapshot = await get(artistSongsRef);

                    if (snapshot.exists()) {
                        const artistSongs = snapshot.val();
                        console.log('📂 Found artist songs:', Object.keys(artistSongs).length);

                        // Search for matching song by title
                        for (const [songId, songData] of Object.entries(artistSongs)) {
                            if (songData.audioUrl &&
                                (songData.songName === song.title ||
                                    songData.title === song.title)) {
                                console.log('✅ Found matching song in artist database:', songData.audioUrl);
                                return {
                                    url: songData.audioUrl,
                                    fileName: songData.audioFileName || `${song.title}.mp3`
                                };
                            }
                        }
                    }
                } catch (dbError) {
                    console.log('⚠️ Artist database search failed, trying Storage...');
                }
            }

            // OPTION 3: Search Firebase Storage as fallback
            console.log('🔍 Searching Firebase Storage...');
            const audioRef = storageRef(storage, 'songs/audio');
            const result = await listAll(audioRef);

            console.log('📂 Found folders:', result.prefixes.length);

            // Search through all user/artist folders
            for (const folderRef of result.prefixes) {
                const filesResult = await listAll(folderRef);
                console.log(`📁 Checking folder: ${folderRef.name}, Files: ${filesResult.items.length}`);

                // Search for files that might match this song
                for (const fileRef of filesResult.items) {
                    const fileName = fileRef.name;
                    console.log(`📄 Checking file: ${fileName}`);

                    // Check if filename contains song title
                    const songTitle = song.title.toLowerCase().replace(/[^a-z0-9]/g, '');
                    const fileNameClean = fileName.toLowerCase().replace(/[^a-z0-9]/g, '');

                    if (fileNameClean.includes(songTitle) || fileName.includes(song.title)) {
                        console.log('✅ Found matching audio file:', fileName);
                        const url = await getDownloadURL(fileRef);

                        // Save this URL to artist-specific path for future use
                        if (song.artistUID && song.id) {
                            try {
                                const artistSongRef = ref(database, `/artist/${song.artistUID}/songs/${song.id}`);
                                await set(artistSongRef, {
                                    ...song,
                                    audioUrl: url,
                                    audioFileName: fileName,
                                    songId: song.id,
                                    songName: song.title
                                });
                                console.log('✅ Saved audioUrl to artist database for future use');
                            } catch (saveError) {
                                console.log('⚠️ Could not save to artist database:', saveError.message);
                            }
                        }

                        return { url, fileName };
                    }
                }
            }

            // OPTION 4: Check root audio folder
            for (const fileRef of result.items) {
                const fileName = fileRef.name;
                const songTitle = song.title.toLowerCase().replace(/[^a-z0-9]/g, '');
                const fileNameClean = fileName.toLowerCase().replace(/[^a-z0-9]/g, '');

                if (fileNameClean.includes(songTitle) || fileName.includes(song.title)) {
                    console.log('✅ Found matching audio file in root:', fileName);
                    const url = await getDownloadURL(fileRef);

                    // Save this URL to artist-specific path for future use
                    if (song.artistUID && song.id) {
                        try {
                            const artistSongRef = ref(database, `/artist/${song.artistUID}/songs/${song.id}`);
                            await set(artistSongRef, {
                                ...song,
                                audioUrl: url,
                                audioFileName: fileName,
                                songId: song.id,
                                songName: song.title
                            });
                            console.log('✅ Saved audioUrl to artist database for future use');
                        } catch (saveError) {
                            console.log('⚠️ Could not save to artist database:', saveError.message);
                        }
                    }

                    return { url, fileName };
                }
            }

            console.log('❌ No matching audio file found');
            return null;
        } catch (error) {
            console.error('Error searching for audio:', error);
            return null;
        }
    };

    const handleDownloadSong = async (song) => {
        let audioURL = song.audioFileURL;

        // If no audioFileURL, try to find it in Storage
        if (!audioURL) {
            console.log('⚠️ No audioFileURL in database, searching Storage...');
            const result = await findAudioInStorage(song);
            if (result) {
                audioURL = result.url;
                console.log('✅ Found audio URL:', audioURL);

                // Update database with found URL
                try {
                    const songRef = ref(database, `songs/${song.id}`);
                    await update(songRef, { audioFileURL: audioURL, audioFileName: result.fileName });
                    console.log('✅ Updated database with audioFileURL');
                } catch (error) {
                    console.error('Error updating database:', error);
                }
            } else {
                alert('❌ No audio file available for download\n\nPlease re-upload the song with an audio file.');
                return;
            }
        }

        // Increment download count
        await incrementDownload(song.id);

        // Download the audio file silently - no alerts
        try {
            console.log('🎵 Starting download for:', song.title);
            console.log('📂 Audio URL:', audioURL);

            // Determine file extension from filename or use default
            let extension = 'mp3';
            if (song.audioFileName) {
                const filenameParts = song.audioFileName.split('.');
                if (filenameParts.length > 1) {
                    extension = filenameParts[filenameParts.length - 1];
                }
            }

            const fileName = `${song.title.replace(/[^a-zA-Z0-9\s]/g, '_')}.${extension}`;

            // Safari-friendly download using fetch and blob
            console.log('📥 Triggering automatic download...');

            try {
                // Fetch the audio file
                const response = await fetch(audioURL);
                const blob = await response.blob();

                // Create a blob URL
                const blobUrl = window.URL.createObjectURL(blob);

                // Create anchor element and trigger download
                const a = document.createElement('a');
                a.href = blobUrl;
                a.download = fileName;
                a.style.display = 'none';

                // Append to body for Safari compatibility
                document.body.appendChild(a);

                // Trigger download
                a.click();
                console.log('✅ Download triggered:', fileName);

                // Cleanup
                setTimeout(() => {
                    if (document.body.contains(a)) {
                        document.body.removeChild(a);
                    }
                    window.URL.revokeObjectURL(blobUrl);
                    console.log('🧹 Cleanup completed');
                }, 100);
            } catch (downloadError) {
                console.error('Fetch download failed, trying direct link:', downloadError);
                // Fallback: direct link download
                const a = document.createElement('a');
                a.href = audioURL;
                a.download = fileName;
                a.style.display = 'none';
                document.body.appendChild(a);
                a.click();
                setTimeout(() => {
                    if (document.body.contains(a)) {
                        document.body.removeChild(a);
                    }
                }, 100);
            }

        } catch (error) {
            console.error('❌ Error downloading audio file:', error);
            // Only show alert if there's an actual error
            alert(`❌ Download failed. Please try again.`);
        }
    };

    const exportToCSV = () => {
        // Prepare data for CSV
        const csvData = approvedSongs.map(song => ({
            'Song Title': song.title,
            'Artist Name': song.primaryArtist || song.artistName,
            'Artist Email': song.artistEmail || song.uploadedBy,
            'Genre': song.genre,
            'Language': song.trackLanguage,
            'Label': song.label || 'Independent',
            'Upload Date': song.uploadDate ? new Date(song.uploadDate).toLocaleDateString() : 'N/A',
            'Approved Date': song.approvedDate ? new Date(song.approvedDate).toLocaleDateString() : 'N/A',
            'Total Downloads': song.downloads || 0,
            'Last Downloaded': song.lastDownloaded ? new Date(song.lastDownloaded).toLocaleDateString() : 'Never',
            'Status': song.status || 'Pending'
        }));

        // Convert to CSV format
        const headers = Object.keys(csvData[0] || {});
        const csvContent = [
            headers.join(','),
            ...csvData.map(row =>
                headers.map(header => {
                    const value = row[header];
                    // Escape commas and quotes in values
                    const escaped = String(value).replace(/"/g, '""');
                    return `"${escaped}"`;
                }).join(',')
            )
        ].join('\n');

        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `LokSetu_Approved_Songs_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const exportArtistStats = () => {
        // Prepare artist stats data
        const statsData = Object.values(artistStats).map(stat => ({
            'Artist Name': stat.name,
            'Artist Email': stat.email,
            'Total Songs': stat.totalSongs,
            'Total Downloads': stat.totalDownloads,
            'Average Downloads per Song': stat.totalSongs > 0 ?
                (stat.totalDownloads / stat.totalSongs).toFixed(2) : 0
        }));

        // Convert to CSV format
        const headers = Object.keys(statsData[0] || {});
        const csvContent = [
            headers.join(','),
            ...statsData.map(row =>
                headers.map(header => {
                    const value = row[header];
                    // Escape commas and quotes in values
                    const escaped = String(value).replace(/"/g, '""');
                    return `"${escaped}"`;
                }).join(',')
            )
        ].join('\n');

        // Create and download CSV file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `LokSetu_Artist_Statistics_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const pendingSongs = songs;

    return (
        <div className="dashboard-layout">
            <Sidebar role="admin" />

            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <h1>Song Approvals</h1>
                        <p className="text-secondary">Review and approve song submissions</p>
                    </div>
                    <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                        <button className="btn btn-primary" onClick={exportToCSV}>
                            <Download size={18} />
                            Export All Songs (CSV)
                        </button>
                    </div>
                </div>


                {/* Pending Songs Section */}
                <div style={{ marginBottom: 'var(--space-3xl)' }}>
                    <h2 style={{ marginBottom: 'var(--space-lg)' }}>Pending Songs ({pendingSongs.length})</h2>

                    {/* Desktop Table View */}
                    <div className="table-container desktop-view">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Song Details</th>
                                    <th>Artist</th>
                                    <th>Genre</th>
                                    <th>Language</th>
                                    <th>Upload Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingSongs.length > 0 ? (
                                    pendingSongs.map(song => (
                                        <tr key={song.id}>
                                            <td>
                                                <div className="song-details">
                                                    <div className="song-icon">
                                                        <Music size={20} />
                                                    </div>
                                                    <div>
                                                        <div className="song-title">{song.title}</div>
                                                        <div className="song-album">{song.label || 'Independent'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div>
                                                    <div>{song.primaryArtist || song.artistName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                                                        {song.artistEmail || song.uploadedBy}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{song.genre}</td>
                                            <td>{song.trackLanguage}</td>
                                            <td>{song.uploadDate ? new Date(song.uploadDate).toLocaleDateString() : 'N/A'}</td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => handleApprove(song)}
                                                        title="Approve Song"
                                                    >
                                                        <CheckCircle size={16} />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => setSelectedSong(song)}
                                                        title="Reject Song"
                                                    >
                                                        <XCircle size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)' }}>
                                            No pending songs to review
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="mobile-view">
                        {pendingSongs.length > 0 ? (
                            pendingSongs.map(song => (
                                <div key={song.id} className="song-card-mobile glass-card">
                                    <div className="song-card-header">
                                        <div className="song-details">
                                            <div className="song-icon">
                                                <Music size={20} />
                                            </div>
                                            <div style={{ minWidth: 0, flex: 1 }}>
                                                <div className="song-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
                                                <div className="song-album">{song.label || 'Independent'}</div>
                                            </div>
                                        </div>
                                        <span className="upload-date">{song.uploadDate ? new Date(song.uploadDate).toLocaleDateString() : 'N/A'}</span>
                                    </div>

                                    <div className="song-card-body">
                                        <div className="info-row">
                                            <span className="label">Artist:</span>
                                            <span className="value">{song.primaryArtist || song.artistName}</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="label">Genre:</span>
                                            <span className="value">{song.genre}</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="label">Language:</span>
                                            <span className="value">{song.trackLanguage}</span>
                                        </div>
                                    </div>

                                    <div className="song-card-actions">
                                        <button
                                            className="btn btn-sm btn-success"
                                            onClick={() => handleApprove(song)}
                                            style={{ flex: 1 }}
                                        >
                                            <CheckCircle size={16} /> Approve
                                        </button>
                                        <button
                                            className="btn btn-sm btn-danger"
                                            onClick={() => setSelectedSong(song)}
                                            style={{ flex: 1 }}
                                        >
                                            <XCircle size={16} /> Reject
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-records">No pending songs to review</div>
                        )}
                    </div>
                </div>

                {/* Approved Songs Section */}
                <div>
                    <h2 style={{ marginBottom: 'var(--space-lg)' }}>Approved Songs ({approvedSongs.length})</h2>

                    {/* Desktop Table View */}
                    <div className="table-container desktop-view">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Song Details</th>
                                    <th>Artist</th>
                                    <th>Genre</th>
                                    <th>Language</th>
                                    <th>Approved Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {approvedSongs.length > 0 ? (
                                    approvedSongs.map(song => (
                                        <tr key={song.id}>
                                            <td>
                                                <div className="song-details">
                                                    <div className="song-icon approved-icon">
                                                        <Music size={20} />
                                                    </div>
                                                    <div>
                                                        <div className="song-title">{song.title}</div>
                                                        <div className="song-album">{song.label || 'Independent'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div>
                                                    <div>{song.primaryArtist || song.artistName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-tertiary)' }}>
                                                        {song.artistEmail || song.uploadedBy}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{song.genre}</td>
                                            <td>{song.trackLanguage}</td>
                                            <td>{song.approvedDate ? new Date(song.approvedDate).toLocaleDateString() : 'N/A'}</td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => handleDownloadSong(song)}
                                                        title="Download Song Info"
                                                    >
                                                        <Download size={16} />
                                                    </button>
                                                    <div className="action-menu-wrapper">
                                                        <button
                                                            className="btn btn-sm btn-ghost"
                                                            onClick={() => setShowActionMenu(showActionMenu === song.id ? null : song.id)}
                                                        >
                                                            <MoreVertical size={16} />
                                                        </button>
                                                        {showActionMenu === song.id && (
                                                            <div className="action-menu">
                                                                <button onClick={() => {
                                                                    handleDownloadSong(song);
                                                                    setShowActionMenu(null);
                                                                }}>
                                                                    <Download size={14} />
                                                                    Download Info
                                                                </button>
                                                                <button onClick={() => {
                                                                    alert(`Total Downloads: ${song.downloads || 0}`);
                                                                    setShowActionMenu(null);
                                                                }}>
                                                                    <FileDown size={14} />
                                                                    View Stats
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-secondary)' }}>
                                            No approved songs yet
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="mobile-view">
                        {approvedSongs.length > 0 ? (
                            approvedSongs.map(song => (
                                <div key={song.id} className="song-card-mobile glass-card">
                                    <div className="song-card-header">
                                        <div className="song-details">
                                            <div className="song-icon approved-icon">
                                                <Music size={20} />
                                            </div>
                                            <div style={{ minWidth: 0, flex: 1 }}>
                                                <div className="song-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{song.title}</div>
                                                <div className="song-album">{song.label || 'Independent'}</div>
                                            </div>
                                        </div>
                                        <span className="upload-date">{song.approvedDate ? new Date(song.approvedDate).toLocaleDateString() : 'N/A'}</span>
                                    </div>

                                    <div className="song-card-body">
                                        <div className="info-row">
                                            <span className="label">Artist:</span>
                                            <span className="value">{song.primaryArtist || song.artistName}</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="label">Genre:</span>
                                            <span className="value">{song.genre}</span>
                                        </div>
                                        <div className="info-row">
                                            <span className="label">Language:</span>
                                            <span className="value">{song.trackLanguage}</span>
                                        </div>
                                    </div>

                                    <div className="song-card-actions">
                                        <button
                                            className="btn btn-sm btn-primary"
                                            onClick={() => handleDownloadSong(song)}
                                            style={{ flex: 1 }}
                                        >
                                            <Download size={16} /> Download
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-records">No approved songs yet</div>
                        )}
                    </div>
                </div>

                {selectedSong && (
                    <div className="modal-overlay" onClick={() => setSelectedSong(null)}>
                        <div className="modal-content glass-card-elevated" onClick={(e) => e.stopPropagation()}>
                            <h2 className="modal-title">Reject Song: {selectedSong.title}</h2>

                            <div className="form-group">
                                <label className="form-label">Rejection Reason *</label>
                                <textarea
                                    className="form-textarea"
                                    placeholder="Enter reason for rejection..."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="modal-actions">
                                <button className="btn btn-ghost" onClick={() => setSelectedSong(null)}>
                                    Cancel
                                </button>
                                <button className="btn btn-danger" onClick={() => handleReject(selectedSong)}>
                                    <XCircle size={18} />
                                    Reject Song
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <style jsx>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: var(--space-lg);
          margin-bottom: var(--space-2xl);
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
          padding: var(--space-xl);
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .stat-content {
          flex: 1;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 800;
          font-family: var(--font-display);
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
          margin-bottom: var(--space-xs);
        }

        .stat-label {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          font-weight: 500;
        }

        .song-details {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .song-icon {
          width: 48px;
          height: 48px;
          background: var(--gradient-primary);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .approved-icon {
          background: linear-gradient(135deg, #10b981, #059669);
        }

        .song-title {
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .song-album {
          font-size: 0.875rem;
          color: var(--color-text-tertiary);
        }

        .action-buttons {
          display: flex;
          gap: var(--space-sm);
          align-items: center;
        }

        .action-menu-wrapper {
          position: relative;
        }

        .action-menu {
          position: absolute;
          top: 100%;
          right: 0;
          margin-top: var(--space-xs);
          background: var(--color-bg-elevated);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          padding: var(--space-xs);
          min-width: 160px;
          z-index: 100;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
        }

        .action-menu button {
          width: 100%;
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-sm) var(--space-md);
          background: transparent;
          border: none;
          color: var(--color-text-primary);
          font-size: 0.875rem;
          text-align: left;
          cursor: pointer;
          border-radius: var(--radius-sm);
          transition: all 0.2s ease;
        }

        .action-menu button:hover {
          background: rgba(168, 85, 247, 0.2);
          color: var(--color-primary);
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-xs);
          padding: 0.375rem 0.75rem;
          border-radius: var(--radius-full);
          font-size: 0.875rem;
          font-weight: 600;
        }

        .badge-success {
          background: rgba(16, 185, 129, 0.2);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        @media (min-width: 769px) {
            .mobile-view { display: none; }
            .desktop-view { display: block; }
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          
          .mobile-view { 
              display: flex; 
              flex-direction: column; 
              gap: 1rem; 
              width: 100%;
          }
          .desktop-view { display: none; }
          
          .song-card-mobile {
              width: 100%;
              box-sizing: border-box;
              padding: 1.25rem;
              background: rgba(255, 255, 255, 0.03);
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 16px;
              margin: 0 auto;
          }
          
          .song-card-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 1rem;
              padding-bottom: 0.75rem;
              border-bottom: 1px solid rgba(255, 255, 255, 0.05);
              gap: 0.5rem;
          }
          
          .upload-date {
              font-size: 0.75rem;
              color: rgba(255, 255, 255, 0.5);
              white-space: nowrap;
          }
          
          .song-card-body {
              display: flex;
              flex-direction: column;
              gap: 0.75rem;
              margin-bottom: 1.25rem;
          }
          
          .info-row {
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 0.875rem;
          }
          
          .info-row .label {
              color: rgba(255, 255, 255, 0.5);
          }
          
          .info-row .value {
              color: var(--color-text-primary);
              font-weight: 500;
              text-align: right;
          }
          
          .song-card-actions {
              display: flex;
              gap: 0.75rem;
          }
          
          .no-records {
              text-align: center;
              padding: 2rem;
              color: rgba(255, 255, 255, 0.5);
              background: rgba(255, 255, 255, 0.03);
              border-radius: 12px;
          }
        }
      `}</style>
        </div>
    );
};

export default SongApprovals;
