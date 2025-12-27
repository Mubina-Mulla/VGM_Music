import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { Music, Edit, Trash2, Eye, CheckCircle, Clock, XCircle, Search, Filter, ArrowLeft, AlertCircle, Send, Upload, Image as ImageIcon, X } from 'lucide-react';
import { database, storage } from '../../firebase';
import { ref, onValue, update } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';

const MySongs = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedSong, setSelectedSong] = useState(null);
  const [editingSong, setEditingSong] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [newAudioFile, setNewAudioFile] = useState(null);
  const [newCoverImage, setNewCoverImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [audioFileName, setAudioFileName] = useState('');

  const { user } = useAuth();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const songsRef = ref(database, 'songs');
      const unsubscribe = onValue(songsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const artistSongs = Object.keys(data)
            .map(key => ({ id: key, ...data[key] }))
            .filter(song => song.artistId === user.uid); // Filter by current artist

          // Sort by submittedAt (newest first)
          artistSongs.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

          console.log('Fetched Songs:', artistSongs);
          console.log('Sample song data:', artistSongs[0]);

          setSongs(artistSongs);
        } else {
          setSongs([]);
        }
        setLoading(false);
      });

      return () => unsubscribe();
    }
  }, [user]);

  const getStatusBadge = (status) => {
    const badges = {
      approved: { class: 'badge-success', icon: CheckCircle, text: 'Approved' },
      pending: { class: 'badge-warning', icon: Clock, text: 'Pending' },
      rejected: { class: 'badge-danger', icon: XCircle, text: 'Rejected' },
      takedown: { class: 'badge-takedown', icon: XCircle, text: 'Take Down' },
      flagged: { class: 'badge-takedown', icon: XCircle, text: 'Flagged' },
      draft: { class: 'badge-secondary', icon: Edit, text: 'Draft' }
    };
    const badge = badges[status] || { class: 'badge-secondary', icon: Clock, text: status || 'Unknown' };

    return (
      <span className={`badge ${badge.class}`}>
        <badge.icon size={14} />
        {badge.text}
      </span>
    );
  };

  const filteredSongs = songs.filter(song => {
    // Exclude draft songs
    if (song.status === 'draft') return false;

    const matchesSearch = song.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      song.label?.toLowerCase().includes(searchTerm.toLowerCase());

    // Treat 'takedown' and 'flagged' as the same
    let matchesFilter;
    if (filterStatus === 'takedown') {
      matchesFilter = song.status === 'takedown' || song.status === 'flagged';
    } else {
      matchesFilter = filterStatus === 'all' || song.status === filterStatus;
    }

    return matchesSearch && matchesFilter;
  });

  // Count only non-draft songs
  const nonDraftSongs = songs.filter(s => s.status !== 'draft');

  const handleEditClick = (song) => {
    setEditingSong(song);
    setEditFormData({
      // Basic Info
      title: song.title || '',
      label: song.label || '',
      genre: song.genre || '',
      subGenre: song.subGenre || '',
      upcEan: song.upcEan || song.upc || '',

      // Artists
      primaryArtist: song.primaryArtist || '',
      featuring: song.featuring || '',
      author: song.author || '',
      composer: song.composer || '',
      arranger: song.arranger || '',
      producer: song.producer || '',

      // Copyright
      pLine: song.pLine || '',
      cLine: song.cLine || '',
      productionYear: song.productionYear || song.copyrightYear || '',

      // Release Info
      releaseDate: song.releaseDate || '',
      previewStart: song.previewStart || '00:00:00',

      // Language & Content
      trackLanguage: song.trackLanguage || song.language || 'English',
      lyricsLanguage: song.lyricsLanguage || 'No Language',
      instrumental: song.instrumental || 'NO',
      parentalAdvisory: song.parentalAdvisory || 'NO',

      // Codes
      isrc: song.isrc || '',
      catalogNumber: song.catalogNumber || ''
    });

    // Set preview for existing cover image
    if (song.coverImage) {
      setImagePreview(song.coverImage);
    }

    // Set existing audio file name
    if (song.audioUrl || song.audioFileName) {
      setAudioFileName(song.audioFileName || song.title + '.mp3');
    }

    // Reset file states
    setNewAudioFile(null);
    setNewCoverImage(null);
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    if (type === 'audio') {
      setNewAudioFile(file);
      setAudioFileName(file.name);
    } else if (type === 'image') {
      // Validate image dimensions
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        const width = img.width;
        const height = img.height;
        URL.revokeObjectURL(objectUrl);

        if (width !== 3000 || height !== 3000) {
          alert(`Invalid Image Size! Cover image must be exactly 3000x3000px. Your image is ${width}x${height}px.`);
          e.target.value = '';
          return;
        }

        setNewCoverImage(file);
        // Revoke old preview
        if (imagePreview && imagePreview.startsWith('blob:')) {
          URL.revokeObjectURL(imagePreview);
        }
        setImagePreview(URL.createObjectURL(file));
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        alert('Invalid image file. Please upload a valid JPG or PNG.');
        e.target.value = '';
      };

      img.src = objectUrl;
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    setNewCoverImage(null);
  };

  const handleResubmit = async () => {
    if (!editingSong) return;

    try {
      setSubmitting(true);
      const songRef = ref(database, `songs/${editingSong.id}`);

      let updatedData = {
        ...editFormData,
        status: 'pending',
        rejectionReason: null,
        resubmittedAt: new Date().toISOString(),
        lastModified: new Date().toISOString()
      };

      // Upload new audio file if provided
      if (newAudioFile) {
        const audioStorageRef = storageRef(storage, `songs/${user.uid}/${Date.now()}_${newAudioFile.name}`);
        await uploadBytes(audioStorageRef, newAudioFile);
        const audioUrl = await getDownloadURL(audioStorageRef);
        updatedData.audioUrl = audioUrl;
      }

      // Upload new cover image if provided
      if (newCoverImage) {
        const imageStorageRef = storageRef(storage, `covers/${user.uid}/${Date.now()}_${newCoverImage.name}`);
        await uploadBytes(imageStorageRef, newCoverImage);
        const coverUrl = await getDownloadURL(imageStorageRef);
        updatedData.coverImage = coverUrl;
      }

      await update(songRef, updatedData);

      alert('Song resubmitted successfully! It will appear in your Pending list.');
      setEditingSong(null);
      setEditFormData({});
      setNewAudioFile(null);
      setNewCoverImage(null);
      setImagePreview(null);
      setAudioFileName('');
    } catch (error) {
      console.error('Error resubmitting song:', error);
      alert('Failed to resubmit song. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="artist" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <button
              className="back-button"
              onClick={() => navigate('/artist/dashboard')}
              title="Back to Dashboard"
            >
              <ArrowLeft size={20} />
              Back
            </button>
            <h1>My Songs</h1>
            <p>Manage and track your uploaded music</p>
          </div>
        </div>

        {/* Status Summary Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div className="stat-card-mini" onClick={() => setFilterStatus('all')} style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Total Songs</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{nonDraftSongs.length}</div>
          </div>
          <div className="stat-card-mini" onClick={() => setFilterStatus('approved')} style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Approved</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>
              {songs.filter(s => s.status === 'approved').length}
            </div>
          </div>
          <div className="stat-card-mini" onClick={() => setFilterStatus('pending')} style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Pending</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f59e0b' }}>
              {songs.filter(s => s.status === 'pending').length}
            </div>
          </div>
          <div className="stat-card-mini" onClick={() => setFilterStatus('rejected')} style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Rejected</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444' }}>
              {songs.filter(s => s.status === 'rejected').length}
            </div>
          </div>
          <div className="stat-card-mini" onClick={() => setFilterStatus('takedown')} style={{ cursor: 'pointer' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Take Down</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#8b5cf6' }}>
              {songs.filter(s => s.status === 'takedown' || s.status === 'flagged').length}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-bar glass-card-elevated">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search songs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        {/* Songs Table */}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Song Details</th>
                <th>Status</th>
                <th>Upload Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>Loading songs...</td>
                </tr>
              ) : filteredSongs.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No songs found</td>
                </tr>
              ) : (
                filteredSongs.map(song => (
                  <tr key={song.id}>
                    <td>
                      <div className="song-details">
                        <div className="song-icon">
                          <Music size={20} />
                        </div>
                        <div>
                          <div className="song-title">{song.title}</div>
                          <div className="song-album">{song.label || 'Single'}</div>
                        </div>
                      </div>
                    </td>
                    <td>{getStatusBadge(song.status)}</td>
                    <td>{song.submittedAt ? new Date(song.submittedAt).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn"
                          title="View"
                          onClick={() => setSelectedSong(song)}
                        >
                          <Eye size={18} />
                        </button>
                        {song.status === 'rejected' && (
                          <button
                            className="action-btn edit"
                            title="Edit & Resubmit"
                            onClick={() => handleEditClick(song)}
                          >
                            <Edit size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Song Details Modal */}
        {selectedSong && (
          <div className="modal-overlay" onClick={() => setSelectedSong(null)}>
            <div className="modal-content glass-card-elevated" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{selectedSong.title}</h2>
                <button className="close-btn" onClick={() => setSelectedSong(null)}>
                  <XCircle size={24} />
                </button>
              </div>

              <div className="modal-body">
                {/* Show rejection reason if song is rejected */}
                {selectedSong.status === 'rejected' && selectedSong.rejectionReason && (
                  <div className="rejection-notice">
                    <div className="rejection-header">
                      <AlertCircle size={20} />
                      <strong>Rejection Reason</strong>
                    </div>
                    <p>{selectedSong.rejectionReason}</p>
                    <button
                      className="btn-resubmit"
                      onClick={() => {
                        setSelectedSong(null);
                        handleEditClick(selectedSong);
                      }}
                    >
                      <Edit size={16} />
                      Edit & Resubmit
                    </button>
                  </div>
                )}

                <div className="song-detail-container" style={{ display: 'flex', gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
                  {/* Cover Image */}
                  <div className="song-cover-large" style={{
                    width: '200px',
                    height: '200px',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: 'var(--gradient-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
                  }}>
                    {selectedSong.coverImage ? (
                      <img src={selectedSong.coverImage} alt={selectedSong.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <Music size={80} color="white" style={{ opacity: 0.8 }} />
                    )}
                  </div>

                  {/* Remaining Details */}
                  <div className="song-info-grid" style={{ flex: 1, alignContent: 'center' }}>
                    <div className="info-item">
                      <label>Album/Label</label>
                      <p>{selectedSong.label || selectedSong.album || 'Single'}</p>
                    </div>
                    <div className="info-item">
                      <label>Upload Date</label>
                      <p>{selectedSong.submittedAt ? new Date(selectedSong.submittedAt).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    {selectedSong.releaseDate && (
                      <div className="info-item">
                        <label>Release Date</label>
                        <p>{new Date(selectedSong.releaseDate).toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="audio-player-section">
                  <h3>Preview Track</h3>
                  {selectedSong.audioUrl ? (
                    <audio controls autoPlay className="audio-player" key={selectedSong.id}>
                      <source src={selectedSong.audioUrl} type="audio/mpeg" />
                      Your browser does not support the audio element.
                    </audio>
                  ) : (
                    <p style={{ textAlign: 'center', padding: '1rem', color: 'var(--color-text-secondary)' }}>
                      Audio file not available. The song may have been uploaded before audio storage was implemented.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit/Resubmit Modal */}
        {editingSong && (
          <div className="modal-overlay" onClick={() => setEditingSong(null)}>
            <div className="modal-content-large glass-card-elevated" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Edit & Resubmit Song</h2>
                <button className="close-btn" onClick={() => setEditingSong(null)}>
                  <XCircle size={24} />
                </button>
              </div>

              <div className="modal-body-scrollable">
                {/* Show rejection reason */}
                {editingSong.rejectionReason && (
                  <div className="rejection-notice" style={{ marginBottom: '1.5rem' }}>
                    <div className="rejection-header">
                      <AlertCircle size={20} />
                      <strong>Previous Rejection Reason</strong>
                    </div>
                    <p>{editingSong.rejectionReason}</p>
                  </div>
                )}

                {/* Complete Upload Form */}
                <div className="edit-form">
                  {/* ===== MEDIA FILES ===== */}
                  <div className="form-section-header">
                    <Upload size={18} />
                    <h3>Media Files</h3>
                  </div>

                  <div className="file-upload-grid">
                    {/* Cover Image */}
                    <div className="form-group">
                      <label>Cover Image (3000x3000px) *</label>
                      <div className="file-upload-area">
                        {imagePreview ? (
                          <div className="image-preview-box">
                            <img src={imagePreview} alt="Cover" />
                            <button type="button" className="remove-img-btn" onClick={handleRemoveImage}>
                              <X size={14} />
                            </button>
                            <label htmlFor="cover-input" className="change-btn">
                              <ImageIcon size={16} /> Change
                              <input id="cover-input" type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'image')} hidden />
                            </label>
                          </div>
                        ) : (
                          <label htmlFor="cover-upload" className="upload-box">
                            <ImageIcon size={28} />
                            <span>Upload Cover</span>
                            <small>3000x3000px</small>
                            <input id="cover-upload" type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'image')} hidden />
                          </label>
                        )}
                      </div>
                    </div>

                    {/* Audio File */}
                    <div className="form-group">
                      <label>Audio File *</label>
                      <label htmlFor="audio-upload" className="upload-box-audio">
                        <Music size={24} />
                        <span>{audioFileName || 'Upload Audio'}</span>
                        <small>MP3, WAV</small>
                        <input id="audio-upload" type="file" accept="audio/*" onChange={(e) => handleFileChange(e, 'audio')} hidden />
                      </label>
                    </div>
                  </div>

                  {/* ===== TRACK DETAILS ===== */}
                  <div className="form-section-header">
                    <Music size={18} />
                    <h3>Track Details</h3>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>Title *</label>
                      <input type="text" value={editFormData.title} onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })} placeholder="Song title" />
                    </div>
                    <div className="form-group">
                      <label>Label *</label>
                      <input type="text" value={editFormData.label} onChange={(e) => setEditFormData({ ...editFormData, label: e.target.value })} placeholder="Label/Album" />
                    </div>
                    <div className="form-group">
                      <label>Genre *</label>
                      <input type="text" value={editFormData.genre} onChange={(e) => setEditFormData({ ...editFormData, genre: e.target.value })} placeholder="Genre" />
                    </div>
                    <div className="form-group">
                      <label>UPC/EAN</label>
                      <input type="text" value={editFormData.upcEan} onChange={(e) => setEditFormData({ ...editFormData, upcEan: e.target.value })} placeholder="UPC/EAN code" />
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>Primary Artist *</label>
                      <input type="text" value={editFormData.primaryArtist} onChange={(e) => setEditFormData({ ...editFormData, primaryArtist: e.target.value })} placeholder="Primary artist" />
                    </div>
                    <div className="form-group">
                      <label>Featuring</label>
                      <input type="text" value={editFormData.featuring} onChange={(e) => setEditFormData({ ...editFormData, featuring: e.target.value })} placeholder="Featuring artist" />
                    </div>
                    <div className="form-group">
                      <label>Author/Lyricist *</label>
                      <input type="text" value={editFormData.author} onChange={(e) => setEditFormData({ ...editFormData, author: e.target.value })} placeholder="Author" />
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>Composer *</label>
                      <input type="text" value={editFormData.composer} onChange={(e) => setEditFormData({ ...editFormData, composer: e.target.value })} placeholder="Composer" />
                    </div>
                    <div className="form-group">
                      <label>Arranger</label>
                      <input type="text" value={editFormData.arranger} onChange={(e) => setEditFormData({ ...editFormData, arranger: e.target.value })} placeholder="Arranger" />
                    </div>
                    <div className="form-group">
                      <label>Producer</label>
                      <input type="text" value={editFormData.producer} onChange={(e) => setEditFormData({ ...editFormData, producer: e.target.value })} placeholder="Producer" />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label>℗ Line *</label>
                      <input type="text" value={editFormData.pLine} onChange={(e) => setEditFormData({ ...editFormData, pLine: e.target.value })} placeholder="℗ 2024 Label" />
                    </div>
                    <div className="form-group">
                      <label>© Line *</label>
                      <input type="text" value={editFormData.cLine} onChange={(e) => setEditFormData({ ...editFormData, cLine: e.target.value })} placeholder="© 2024 Label" />
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>Production Year *</label>
                      <input type="text" value={editFormData.productionYear} onChange={(e) => setEditFormData({ ...editFormData, productionYear: e.target.value })} placeholder="2024" />
                    </div>
                    <div className="form-group">
                      <label>Release Date *</label>
                      <input type="date" value={editFormData.releaseDate} onChange={(e) => setEditFormData({ ...editFormData, releaseDate: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label>Preview Start</label>
                      <input type="text" value={editFormData.previewStart} onChange={(e) => setEditFormData({ ...editFormData, previewStart: e.target.value })} placeholder="00:00:00" />
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>Track Language *</label>
                      <input type="text" value={editFormData.trackLanguage} onChange={(e) => setEditFormData({ ...editFormData, trackLanguage: e.target.value })} placeholder="English" />
                    </div>
                    <div className="form-group">
                      <label>Lyrics Language</label>
                      <input type="text" value={editFormData.lyricsLanguage} onChange={(e) => setEditFormData({ ...editFormData, lyricsLanguage: e.target.value })} placeholder="No Language" />
                    </div>
                    <div className="form-group">
                      <label>Instrumental</label>
                      <select value={editFormData.instrumental} onChange={(e) => setEditFormData({ ...editFormData, instrumental: e.target.value })}>
                        <option value="NO">NO</option>
                        <option value="YES">YES</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label>ISRC</label>
                      <input type="text" value={editFormData.isrc} onChange={(e) => setEditFormData({ ...editFormData, isrc: e.target.value })} placeholder="ISRC code" />
                    </div>
                    <div className="form-group">
                      <label>Catalog Number</label>
                      <input type="text" value={editFormData.catalogNumber} onChange={(e) => setEditFormData({ ...editFormData, catalogNumber: e.target.value })} placeholder="Catalog #" />
                    </div>
                    <div className="form-group">
                      <label>Parental Advisory</label>
                      <select value={editFormData.parentalAdvisory} onChange={(e) => setEditFormData({ ...editFormData, parentalAdvisory: e.target.value })}>
                        <option value="NO">NO</option>
                        <option value="YES">YES</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="modal-actions">
                  <button className="btn-cancel" onClick={() => setEditingSong(null)} disabled={submitting}>
                    Cancel
                  </button>
                  <button className="btn-resubmit-primary" onClick={handleResubmit} disabled={submitting || !editFormData.title}>
                    {submitting ? 'Submitting...' : <><Send size={16} /> Resubmit to Admin</>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .filters-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-lg);
          margin-bottom: var(--space-xl);
          gap: var(--space-lg);
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          flex: 1;
          max-width: 400px;
        }

        .search-input {
          flex: 1;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-family: var(--font-primary);
          transition: all var(--transition-base);
        }

        .search-input:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.08);
          border-color: var(--color-primary);
        }

        .filter-buttons {
          display: flex;
          gap: var(--space-sm);
        }

        .filter-btn {
          padding: 0.5rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .filter-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          color: var(--color-text-primary);
        }

        .filter-btn.active {
          background: var(--gradient-primary);
          border-color: transparent;
          color: white;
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
        }

        .song-title {
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 2px;
        }

        .song-album {
          font-size: 0.875rem;
          color: var(--color-text-tertiary);
        }

        .action-buttons {
          display: flex;
          gap: var(--space-sm);
        }

        .action-btn {
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-sm);
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
        }

        .action-btn.danger:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: var(--color-danger);
          color: var(--color-danger);
        }

        .action-btn.edit:hover {
          background: rgba(168, 85, 247, 0.2);
          border-color: var(--color-primary);
          color: var(--color-primary);
        }

        .rejection-notice {
          background: rgba(239, 68, 68, 0.1);
          border: 2px solid rgba(239, 68, 68, 0.3);
          border-radius: var(--radius-lg);
          padding: 1rem 1.25rem;
          margin-bottom: 1.5rem;
        }

        .rejection-header {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #f87171;
          margin-bottom: 0.5rem;
          font-weight: 600;
        }

        .rejection-notice p {
          margin: 0.75rem 0 1rem 0;
          color: var(--color-text-primary);
          line-height: 1.6;
        }

        .btn-resubmit {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: var(--gradient-primary);
          border: none;
          border-radius: var(--radius-md);
          color: white;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-resubmit:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.4);
        }

        .edit-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .form-group input,
        .form-group textarea {
          padding: 0.75rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-family: var(--font-primary);
          font-size: 0.938rem;
          transition: all 0.3s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.08);
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 100px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding-top: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .btn-cancel {
          padding: 0.75rem 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-cancel:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
        }

        .btn-resubmit-primary {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: var(--gradient-primary);
          border: none;
          border-radius: var(--radius-md);
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-resubmit-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.4);
        }

        .btn-resubmit-primary:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Large Modal for Full Form */
        .modal-content-large {
          width: 95%;
          max-width: 900px;
          max-height: 90vh;
          overflow: hidden;
          padding: 0;
          border-radius: var(--radius-xl);
          position: relative;
          display: flex;
          flex-direction: column;
        }

        .modal-body-scrollable {
          overflow-y: auto;
          padding: var(--space-xl);
          flex: 1;
        }

        /* Form Section Headers */
        .form-section-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-top: 1.5rem;
          margin-bottom: 1rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid rgba(168, 85, 247, 0.3);
        }

        .form-section-header h3 {
          margin: 0;
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--color-primary);
        }

        /* Form Grid Layouts */
        .form-grid-2 {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        .form-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
        }

        .form-group select {
          padding: 0.75rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-family: var(--font-primary);
          font-size: 0.938rem;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .form-group select:focus {
          outline: none;
          background: rgba(255, 255, 255, 0.08);
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
        }

        /* File Upload Grid */
        .file-upload-grid {
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .upload-box, .upload-box-audio {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1rem;
          background: rgba(168, 85, 247, 0.05);
          border: 2px dashed rgba(168, 85, 247, 0.3);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
        }

        .upload-box {
          min-height: 180px;
        }

        .upload-box-audio {
          min-height: 120px;
        }

        .upload-box:hover, .upload-box-audio:hover {
          background: rgba(168, 85, 247, 0.1);
          border-color: var(--color-primary);
        }

        .upload-box span, .upload-box-audio span {
          font-weight: 600;
          color: var(--color-text-primary);
          font-size: 0.938rem;
        }

        .upload-box small, .upload-box-audio small {
          font-size: 0.75rem;
          color: var(--color-text-tertiary);
        }

        /* Image Preview Box */
        .image-preview-box {
          position: relative;
          width: 200px;
          height: 180px;
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 2px solid rgba(168, 85, 247, 0.3);
        }

        .image-preview-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .remove-img-btn {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          padding: 0.25rem;
          background: rgba(239, 68, 68, 0.9);
          border: none;
          border-radius: 50%;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          z-index: 2;
        }

        .remove-img-btn:hover {
          background: rgba(239, 68, 68, 1);
          transform: scale(1.1);
        }

        .change-btn {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.5rem;
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
          color: white;
          font-size: 0.813rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .change-btn:hover {
          background: linear-gradient(to top, var(--color-primary), transparent);
        }

        .file-upload-section {
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .file-upload-area {
          position: relative;
        }

        .upload-placeholder,
        .upload-placeholder-audio {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.03);
          border: 2px dashed rgba(168, 85, 247, 0.3);
          border-radius: var(--radius-lg);
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
        }

        .upload-placeholder {
          min-height: 200px;
        }

        .upload-placeholder-audio {
          min-height: 120px;
        }

        .upload-placeholder:hover,
        .upload-placeholder-audio:hover {
          background: rgba(168, 85, 247, 0.08);
          border-color: var(--color-primary);
        }

        .upload-placeholder span,
        .upload-placeholder-audio span {
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .upload-placeholder small,
        .upload-placeholder-audio small {
          font-size: 0.75rem;
          color: var(--color-text-tertiary);
        }

        .image-preview-container {
          position: relative;
          width: 200px;
          height: 200px;
          border-radius: var(--radius-lg);
          overflow: hidden;
          border: 2px solid rgba(168, 85, 247, 0.3);
        }

        .cover-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .remove-image-btn {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          padding: 0.25rem;
          background: rgba(239, 68, 68, 0.9);
          border: none;
          border-radius: var(--radius-sm);
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
          z-index: 2;
        }

        .remove-image-btn:hover {
          background: rgba(239, 68, 68, 1);
          transform: scale(1.1);
        }

        .change-image-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.8), transparent);
          padding: 1rem;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .image-preview-container:hover .change-image-overlay {
          opacity: 1;
        }

        .change-image-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: var(--color-primary);
          border: none;
          border-radius: var(--radius-md);
          color: white;
          font-size: 0.813rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          width: 100%;
        }

        .change-image-btn:hover {
          background: var(--color-primary-dark);
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
        }

        .badge-success {
          background: rgba(34, 197, 94, 0.2);
          color: #4ade80;
        }

        .badge-warning {
          background: rgba(234, 179, 8, 0.2);
          color: #facc15;
        }

        .badge-danger {
          background: rgba(239, 68, 68, 0.2);
          color: #f87171;
        }

        .badge-takedown {
          background: rgba(139, 92, 246, 0.2);
          color: #a78bfa;
        }

        .badge-secondary {
          background: rgba(148, 163, 184, 0.2);
          color: #cbd5e1;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(5px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.2s ease-out;
        }

        .modal-content {
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          padding: var(--space-xl);
          border-radius: var(--radius-xl);
          position: relative;
          animation: slideUp 0.3s ease-out;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-xl);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          padding-bottom: var(--space-lg);
        }

        .modal-header h2 {
          margin: 0;
          font-size: 1.5rem;
        }

        .close-btn {
          background: transparent;
          border: none;
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: color 0.2s;
        }

        .close-btn:hover {
          color: var(--color-text-primary);
        }

        .song-info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .info-item label {
          display: block;
          font-size: 0.75rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-xs);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .info-item p {
          margin: 0;
          font-weight: 500;
          color: var(--color-text-primary);
        }

        .audio-player-section {
          background: rgba(255, 255, 255, 0.03);
          padding: var(--space-lg);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .audio-player-section h3 {
          font-size: 1rem;
          margin-bottom: var(--space-md);
        }

        .audio-player {
          width: 100%;
          height: 40px;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .stat-card-mini {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-lg);
          padding: 1rem;
          transition: all 0.3s ease;
        }

        .stat-card-mini:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </div>
  );
};

export default MySongs;
