import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { Upload, Music, Image, Calendar, Save, Eye, CheckCircle, X, ArrowLeft } from 'lucide-react';
import { database, storage } from '../../firebase';
import { ref as dbRef, push, set } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast, ToastContainer } from '../../components/Toast';

const UploadSong = ({ initialData = null, isStandalone = false, onBack = null }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const { toasts, showToast, removeToast } = useToast();

    // Use initialData (from props) or location.state.draftData (from navigation)
    const draftData = initialData || location.state?.draftData;

    const [formData, setFormData] = useState(draftData || {
        title: '',
        label: '',
        upcEan: '',
        primaryArtist: '',
        featuring: '',
        author: '',
        composer: '',
        arranger: '',
        producer: '',
        pLine: '',
        cLine: '',
        productionYear: '',
        releaseDate: '',
        trackLanguage: 'English',
        lyricsLanguage: 'No Language',
        instrumental: 'NO',
        isrcGeneration: '',
        parentalAdvisory: 'NO',
        previewStart: '00:00:00',
        audioFile: null,
        coverImage: null,
        genre: '',
        subGenre: '',
        isDraft: false
    });

    const [audioFileName, setAudioFileName] = useState('');
    const [imageFileName, setImageFileName] = useState('');
    const [imagePreview, setImagePreview] = useState(null);

    // Dynamic master data from database
    const [labels, setLabels] = useState([]);
    const [assignedLabels, setAssignedLabels] = useState([]);

    const languages = ['English', 'Hindi', 'Tamil', 'Telugu', 'Punjabi', 'Bengali', 'Marathi', 'Malayalam', 'Kannada', 'Gujarati', 'Bhojpuri', 'Haryanvi', 'Rajasthani', 'Odia', 'Assamese'];
    const lyricsLanguages = ['No Language', 'English', 'Hindi', 'Tamil', 'Telugu', 'Punjabi', 'Bengali', 'Marathi', 'Malayalam', 'Kannada', 'Gujarati', 'Bhojpuri', 'Haryanvi', 'Rajasthani', 'Odia', 'Assamese'];
    const yesNoOptions = ['NO', 'YES'];

    const genres = [
        "Pop", "Rock", "Hip Hop", "Electronic", "Classical", "Jazz", "Folk", "R&B", "Latin", "Metal",
        "Country", "Blues", "Reggae", "Funk", "Soul", "Disco", "World", "Indie", "Alternative",
        "Bollywood", "Devotional", "Regional", "Sufi", "Ghazal", "Classical (Indian)", "Folk (Indian)", "Remix", "Instrumental", "Other"
    ];

    // Fetch master data from database with real-time updates
    useEffect(() => {
        let unsubscribeLabels;
        let unsubscribeAssignedLabel;

        const setupListeners = async () => {
            try {
                const { ref: dbRefImport, onValue } = await import('firebase/database');

                // Real-time listener for labels
                const labelsRef = dbRefImport(database, 'masterData/labels');
                unsubscribeLabels = onValue(labelsRef, (snapshot) => {
                    if (snapshot.exists()) {
                        const labelsData = snapshot.val();
                        const labelsArray = Array.isArray(labelsData) ? labelsData : Object.values(labelsData);
                        setLabels(labelsArray);
                        console.log('Labels updated:', labelsArray);
                    } else {
                        // Fallback to defaults
                        setLabels(['Sony Music', 'T-Series', 'Universal Music', 'Warner Music', 'Independent']);
                    }
                });

                // Fetch artist's assigned labels
                if (user?.uid) {
                    const assignedLabelRef = dbRefImport(database, `masterData/artistLabelAssignments/${user.uid}`);
                    unsubscribeAssignedLabel = onValue(assignedLabelRef, (snapshot) => {
                        if (snapshot.exists()) {
                            const data = snapshot.val();
                            const labelsArray = Array.isArray(data) ? data : [data];
                            setAssignedLabels(labelsArray);

                            // If there's only one label, auto-populate it
                            if (labelsArray.length === 1) {
                                const label = labelsArray[0];
                                setFormData(prev => ({
                                    ...prev,
                                    label: label,
                                    pLine: `℗ ${new Date().getFullYear()} ${label}`,
                                    cLine: `© ${new Date().getFullYear()} ${label}`
                                }));
                            }
                            console.log('Assigned labels:', labelsArray);
                        } else {
                            setAssignedLabels([]);
                        }
                    });
                }
            } catch (error) {
                console.error('Error setting up listeners:', error);
                // Set fallback values on error
                setLabels(['Sony Music', 'T-Series', 'Universal Music', 'Warner Music', 'Independent']);
            }
        };

        setupListeners();

        // Cleanup listeners on unmount
        return () => {
            if (unsubscribeLabels) unsubscribeLabels();
            if (unsubscribeAssignedLabel) unsubscribeAssignedLabel();
        };
    }, [user]);

    // Set initial preview if editing draft with existing cover image
    useEffect(() => {
        if (draftData?.coverImage && typeof draftData.coverImage === 'string') {
            setImagePreview(draftData.coverImage);
        }

        // Cleanup preview URL on unmount
        return () => {
            if (imagePreview && imagePreview.startsWith('blob:')) {
                URL.revokeObjectURL(imagePreview);
            }
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLabelChange = (e) => {
        const selectedLabel = e.target.value;
        const currentYear = new Date().getFullYear();

        setFormData(prev => ({
            ...prev,
            label: selectedLabel,
            pLine: `℗ ${currentYear} ${selectedLabel}`,
            cLine: `© ${currentYear} ${selectedLabel}`
        }));
    };

    const handleFileChange = (e, type) => {
        const file = e.target.files[0];
        if (file) {
            if (type === 'audio') {
                setFormData(prev => ({ ...prev, audioFile: file }));
                setAudioFileName(file.name);
            } else {
                // Validate image dimensions
                const img = new window.Image();
                const objectUrl = URL.createObjectURL(file);

                img.onload = () => {
                    const width = img.width;
                    const height = img.height;

                    URL.revokeObjectURL(objectUrl);

                    if (width !== 3000 || height !== 3000) {
                        showToast(`Invalid Image Size! Cover image must be exactly 3000x3000px. Your image is ${width}x${height}px.`, 'error');
                        e.target.value = ''; // Clear the input
                        return;
                    }

                    // Proceed if dimensions are correct
                    setFormData(prev => ({ ...prev, coverImage: file }));
                    setImageFileName(file.name);

                    // Revoke old preview URL to prevent memory leaks
                    if (imagePreview && imagePreview.startsWith('blob:')) {
                        URL.revokeObjectURL(imagePreview);
                    }
                    // Create preview URL for the image
                    const previewUrl = URL.createObjectURL(file);
                    setImagePreview(previewUrl);
                };

                img.onerror = () => {
                    URL.revokeObjectURL(objectUrl);
                    showToast('Invalid image file. Please upload a valid JPG or PNG.', 'error');
                    e.target.value = '';
                };

                img.src = objectUrl;
            }
        }
    };

    const handleRemoveImage = () => {
        // Revoke preview URL
        if (imagePreview && imagePreview.startsWith('blob:')) {
            URL.revokeObjectURL(imagePreview);
        }
        // Clear state
        setImagePreview(null);
        setImageFileName('');
        setFormData(prev => ({ ...prev, coverImage: null }));
        // Clear file input
        const fileInput = document.getElementById('coverImage');
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const handleSubmit = async (e, isDraft = false) => {
        e.preventDefault();

        try {
            // Check if only essential fields are filled
            const requiredFields = [
                'title',
                'primaryArtist',
                'genre'
            ];

            const isFormComplete = requiredFields.every(field => {
                const value = formData[field];
                return value && value.toString().trim() !== '';
            }) && audioFileName && imageFileName;

            // Determine status and message
            let finalStatus = 'draft';
            let message = 'Song saved as draft!';
            let toastType = 'info';

            if (isDraft) {
                finalStatus = 'draft';
                message = 'Song saved as draft!';
                toastType = 'info';
            } else if (isFormComplete) {
                finalStatus = 'pending';
                message = 'Song submitted for approval!';
                toastType = 'success';
            } else {
                finalStatus = 'draft';
                message = 'Form incomplete. Saved as draft.';
                toastType = 'info';
            }

            // Upload Files in Parallel for faster processing
            const uploadPromises = [];

            if (formData.audioFile instanceof File) {
                const audioRef = storageRef(storage, `songs/audio/${Date.now()}_${formData.audioFile.name}`);
                uploadPromises.push(
                    uploadBytes(audioRef, formData.audioFile).then(() => getDownloadURL(audioRef))
                );
            } else {
                uploadPromises.push(Promise.resolve(formData.audioUrl || ''));
            }

            if (formData.coverImage instanceof File) {
                const imageRef = storageRef(storage, `songs/images/${Date.now()}_${formData.coverImage.name}`);
                uploadPromises.push(
                    uploadBytes(imageRef, formData.coverImage).then(() => getDownloadURL(imageRef))
                );
            } else {
                uploadPromises.push(Promise.resolve(
                    typeof formData.coverImage === 'string' ? formData.coverImage : ''
                ));
            }

            // Wait for both uploads to complete simultaneously
            const [finalAudioUrl, finalCoverImageUrl] = await Promise.all(uploadPromises);

            // Create song object
            const songData = {
                ...formData,
                artistId: formData.artistId || user.uid,
                artistName: formData.artistName || user.name,
                artistEmail: formData.artistEmail || user.email,
                status: finalStatus,
                submittedAt: new Date().toISOString(),
                audioFileName: audioFileName,
                coverImageName: imageFileName,
                audioUrl: finalAudioUrl,
                coverImage: finalCoverImageUrl,
                plays: 0,
                isDraft: finalStatus === 'draft'
            };

            // Remove File objects
            delete songData.audioFile;

            // Check if we're editing an existing song (has ID)
            const songId = draftData?.id || location.state?.songId;

            if (songId) {
                // UPDATE existing song instead of creating new one
                const songRef = dbRef(database, `songs/${songId}`);
                await set(songRef, songData);
                console.log('Song updated successfully:', songId, songData);
                showToast(message, toastType);

                // Don't navigate away - keep upload form open
                // Just reset to blank form for next upload
                setFormData({
                    title: '',
                    label: '',
                    primaryArtist: '',
                    featuredArtists: '',
                    author: '',
                    composer: '',
                    arranger: '',
                    producer: '',
                    genre: '',
                    subGenre: '',

                    pLine: '',
                    cLine: '',
                    productionYear: '',
                    releaseDate: '',
                    previewStart: '',
                    upcEan: '',
                    isrc: '',
                    catalogNumber: '',
                    trackLanguage: '',
                    lyricsLanguage: '',
                    explicit: false,
                    audioFile: null,
                    coverImage: null,
                    audioUrl: '',
                    artistId: user?.uid || '',
                    artistName: user?.name || '',
                    artistEmail: user?.email || ''
                });
                setAudioFileName('');
                setImageFileName('');
                setImagePreview(null);

                // Clear file inputs
                const audioInput = document.getElementById('audioFile');
                const imageInput = document.getElementById('coverImage');
                if (audioInput) audioInput.value = '';
                if (imageInput) imageInput.value = '';
            } else {
                // CREATE new song
                const songsRef = dbRef(database, 'songs');
                const newSongRef = push(songsRef);
                await set(newSongRef, songData);
                console.log('New song created successfully:', songData);
                showToast(message, toastType);

                // Reset form for next upload
                setFormData({
                    title: '',
                    label: '',
                    primaryArtist: '',
                    featuredArtists: '',
                    author: '',
                    composer: '',
                    arranger: '',
                    producer: '',
                    genre: '',
                    subGenre: '',
                    pLine: '',
                    cLine: '',
                    productionYear: '',
                    releaseDate: '',
                    previewStart: '',
                    upcEan: '',
                    isrc: '',
                    catalogNumber: '',
                    trackLanguage: '',
                    lyricsLanguage: '',
                    explicit: false,
                    audioFile: null,
                    coverImage: null,
                    audioUrl: '',
                    artistId: user?.uid || '',
                    artistName: user?.name || '',
                    artistEmail: user?.email || ''
                });
                setAudioFileName('');
                setImageFileName('');
                setImagePreview(null);

                // Clear file inputs
                const audioInput = document.getElementById('audioFile');
                const imageInput = document.getElementById('coverImage');
                if (audioInput) audioInput.value = '';
                if (imageInput) imageInput.value = '';
            }
        } catch (error) {
            console.error('Error submitting song:', error);
            showToast('Error submitting song. Please try again.', 'error');
        }
    };

    return (
        <div className={isStandalone ? "" : "dashboard-layout"}>
            <ToastContainer toasts={toasts} onClose={removeToast} />
            {!isStandalone && <Sidebar role="artist" />}

            <main className={isStandalone ? "" : "dashboard-main"}>
                {!isStandalone && (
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
                            <h1>Upload New Song</h1>
                            <p className="text-secondary">Fill in the details and upload your music</p>
                        </div>
                    </div>
                )}

                <div className="upload-container" style={isStandalone ? { padding: 0, maxWidth: '100%' } : {}}>
                    {isStandalone && onBack && (
                        <button
                            className="btn btn-ghost"
                            onClick={onBack}
                            style={{ marginBottom: 'var(--space-lg)' }}
                        >
                            ← Back to List
                        </button>
                    )}

                    <form onSubmit={(e) => handleSubmit(e, false)} className="upload-form glass-card-elevated full-width">


                        {/* File Uploads Section */}
                        <div className="form-section">
                            <h3 className="section-heading">
                                <Upload size={20} />
                                Media Files
                            </h3>

                            <div className="file-upload-grid">
                                <div className="form-group">
                                    <label className="form-label">Audio File *</label>
                                    <input
                                        type="file"
                                        id="audioFile"
                                        className="form-file"
                                        accept="audio/*"
                                        onChange={(e) => handleFileChange(e, 'audio')}
                                    />
                                    <label htmlFor="audioFile" className="form-file-label">
                                        <Music size={20} />
                                        {audioFileName || 'Choose audio file (MP3, WAV, FLAC)'}
                                    </label>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Cover Image *</label>
                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                        <div style={{ flex: 1 }}>
                                            <input
                                                type="file"
                                                id="coverImage"
                                                className="form-file"
                                                accept="image/*"
                                                onChange={(e) => handleFileChange(e, 'image')}
                                            />
                                            <label htmlFor="coverImage" className="form-file-label">
                                                <Image size={20} />
                                                {imageFileName || 'Choose cover image (3000x3000px)'}
                                            </label>
                                        </div>
                                        {imagePreview && (
                                            <div style={{
                                                width: '160px',
                                                height: '120px',
                                                borderRadius: 'var(--radius-md)',
                                                overflow: 'hidden',
                                                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                                border: '2px solid rgba(255,255,255,0.1)',
                                                flexShrink: 0,
                                                position: 'relative'
                                            }}>
                                                <img
                                                    src={imagePreview}
                                                    alt="Cover preview"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover'
                                                    }}
                                                />
                                                <button
                                                    onClick={handleRemoveImage}
                                                    style={{
                                                        position: 'absolute',
                                                        top: '4px',
                                                        right: '4px',
                                                        width: '28px',
                                                        height: '28px',
                                                        borderRadius: '50%',
                                                        background: 'rgba(0, 0, 0, 0.7)',
                                                        border: '1px solid rgba(255, 255, 255, 0.3)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s',
                                                        padding: 0
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.9)';
                                                        e.currentTarget.style.transform = 'scale(1.1)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
                                                        e.currentTarget.style.transform = 'scale(1)';
                                                    }}
                                                    title="Remove image"
                                                >
                                                    <X size={16} color="white" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Song Details Section */}
                        <div className="form-section">
                            <h3 className="section-heading">
                                <Music size={20} />
                                Track Details
                            </h3>
                            <p className="section-description">Please fill all required fields to create your track/song and then upload the track.</p>

                            <div className="form-grid form-grid-3">
                                <div className="form-group">
                                    <label className="form-label">Title *</label>
                                    <input
                                        type="text"
                                        name="title"
                                        className="form-input"
                                        placeholder="Enter title of track"
                                        value={formData.title}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Select Label *</label>
                                    {assignedLabels.length > 1 ? (
                                        <div>
                                            <select
                                                name="label"
                                                className="form-select"
                                                value={formData.label}
                                                onChange={handleLabelChange}
                                                style={{
                                                    background: 'rgba(168, 85, 247, 0.1)',
                                                    border: '1px solid rgba(168, 85, 247, 0.3)',
                                                    color: '#A855F7'
                                                }}
                                            >
                                                <option value="">Choose Label</option>
                                                {assignedLabels.map(label => (
                                                    <option key={label} value={label}>{label}</option>
                                                ))}
                                            </select>
                                            <small style={{
                                                display: 'block',
                                                marginTop: '0.5rem',
                                                color: 'rgba(168, 85, 247, 0.8)',
                                                fontSize: '0.75rem'
                                            }}>
                                                ✓ Choose from your assigned labels
                                            </small>
                                        </div>
                                    ) : assignedLabels.length === 1 ? (
                                        <div className="assigned-label-display">
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={assignedLabels[0]}
                                                readOnly
                                                disabled
                                                style={{
                                                    background: 'rgba(168, 85, 247, 0.1)',
                                                    border: '1px solid rgba(168, 85, 247, 0.3)',
                                                    color: '#A855F7',
                                                    cursor: 'not-allowed'
                                                }}
                                            />
                                            <small style={{
                                                display: 'block',
                                                marginTop: '0.5rem',
                                                color: 'rgba(168, 85, 247, 0.8)',
                                                fontSize: '0.75rem'
                                            }}>
                                                ✓ Fixed label assigned by admin
                                            </small>
                                        </div>
                                    ) : (
                                        <div>
                                            <select
                                                name="label"
                                                className="form-select"
                                                value={formData.label}
                                                onChange={handleLabelChange}
                                                disabled
                                                style={{
                                                    background: 'rgba(239, 68, 68, 0.1)',
                                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                                    color: '#EF4444',
                                                    cursor: 'not-allowed'
                                                }}
                                            >
                                                <option value="">No Label Assigned</option>
                                            </select>
                                            <small style={{
                                                display: 'block',
                                                marginTop: '0.5rem',
                                                color: 'rgba(239, 68, 68, 0.8)',
                                                fontSize: '0.75rem'
                                            }}>
                                                ⚠ Please contact admin to assign a label to your account
                                            </small>
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Genre *</label>
                                    <select
                                        name="genre"
                                        className="form-select"
                                        value={formData.genre}
                                        onChange={handleChange}
                                    >
                                        <option value="">Select Genre</option>
                                        {genres.map(g => (
                                            <option key={g} value={g}>{g}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">UPC/EAN (Optional)</label>
                                    <input
                                        type="text"
                                        name="upcEan"
                                        className="form-input"
                                        placeholder="Enter title of UPC/EAN"
                                        value={formData.upcEan}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="form-grid form-grid-3">
                                <div className="form-group">
                                    <label className="form-label">Primary Artist/Singer *</label>
                                    <input
                                        type="text"
                                        name="primaryArtist"
                                        className="form-input"
                                        placeholder="Enter name of primary artist"
                                        value={formData.primaryArtist}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Featuring (Optional)</label>
                                    <input
                                        type="text"
                                        name="featuring"
                                        className="form-input"
                                        placeholder="Enter name of featuring artist"
                                        value={formData.featuring}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Author/Lyricist *</label>
                                    <input
                                        type="text"
                                        name="author"
                                        className="form-input"
                                        placeholder="Enter name of author"
                                        value={formData.author}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="form-grid form-grid-3">
                                <div className="form-group">
                                    <label className="form-label">Composer/Music *</label>
                                    <input
                                        type="text"
                                        name="composer"
                                        className="form-input"
                                        placeholder="Enter name of composer"
                                        value={formData.composer}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Arranger (Optional)</label>
                                    <input
                                        type="text"
                                        name="arranger"
                                        className="form-input"
                                        placeholder="Enter name of arranger"
                                        value={formData.arranger}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Producer (Optional)</label>
                                    <input
                                        type="text"
                                        name="producer"
                                        className="form-input"
                                        placeholder="Enter name of producer"
                                        value={formData.producer}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>


                            <div className="form-group">
                                <label className="form-label">℗ line *</label>
                                <input
                                    type="text"
                                    name="pLine"
                                    className="form-input"
                                    placeholder="Enter p line"
                                    value={formData.pLine}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">© line *</label>
                                <input
                                    type="text"
                                    name="cLine"
                                    className="form-input"
                                    placeholder="Enter c line"
                                    value={formData.cLine}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-grid">
                                <div className="form-group">
                                    <label className="form-label">Production Year *</label>
                                    <input
                                        type="text"
                                        name="productionYear"
                                        className="form-input"
                                        placeholder="2025"
                                        value={formData.productionYear}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Original Release Date *</label>
                                    <input
                                        type="date"
                                        name="releaseDate"
                                        className="form-input"
                                        placeholder="02 / 12 / 2025"
                                        value={formData.releaseDate}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="form-grid form-grid-5">
                                <div className="form-group">
                                    <label className="form-label">Track Title Language *</label>
                                    <select
                                        name="trackLanguage"
                                        className="form-select"
                                        value={formData.trackLanguage}
                                        onChange={handleChange}
                                    >
                                        {languages.map(lang => (
                                            <option key={lang} value={lang}>{lang}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Lyrics Language *</label>
                                    <select
                                        name="lyricsLanguage"
                                        className="form-select"
                                        value={formData.lyricsLanguage}
                                        onChange={handleChange}
                                    >
                                        {lyricsLanguages.map(lang => (
                                            <option key={lang} value={lang}>{lang}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Instrumental (Optional)</label>
                                    <select
                                        name="instrumental"
                                        className="form-select"
                                        value={formData.instrumental}
                                        onChange={handleChange}
                                    >
                                        {yesNoOptions.map(option => (
                                            <option key={option} value={option}>{option}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">ISRC Generation (Optional)</label>
                                    <input
                                        type="text"
                                        name="isrcGeneration"
                                        className="form-input"
                                        placeholder="Enter ISRC"
                                        value={formData.isrcGeneration}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Parental Advisory (Optional)</label>
                                    <select
                                        name="parentalAdvisory"
                                        className="form-select"
                                        value={formData.parentalAdvisory}
                                        onChange={handleChange}
                                    >
                                        {yesNoOptions.map(option => (
                                            <option key={option} value={option}>{option}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Preview Start (Optional HH:MM:SS)</label>
                                <input
                                    type="text"
                                    name="previewStart"
                                    className="form-input"
                                    placeholder="00:00:00"
                                    value={formData.previewStart}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>



                        {/* Action Buttons */}
                        <div className="form-actions">
                            <button
                                type="submit"
                                className="btn btn-primary"
                            >
                                <Upload size={20} />
                                Submit
                            </button>
                        </div>
                    </form>
                </div>
            </main >

            <style>{`
        .upload-container {
          max-width: 100%;
        }

        .upload-form {
          padding: var(--space-2xl);
        }

        .upload-form.full-width {
          width: 100%;
        }

        .form-section {
          margin-bottom: var(--space-2xl);
          padding-bottom: var(--space-2xl);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .form-section:last-of-type {
          border-bottom: none;
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.25rem;
          margin-bottom: var(--space-lg);
          color: var(--color-text-primary);
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
        }

        .form-grid-3 {
          grid-template-columns: repeat(3, 1fr);
        }

        .form-grid-5 {
          grid-template-columns: repeat(5, 1fr);
        }

        .section-description {
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          margin-bottom: var(--space-lg);
        }

        .file-upload-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
        }

        .form-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
          padding-top: var(--space-lg);
        }

        @media (max-width: 1024px) {
          .upload-container {
            max-width: 100%;
          }
        }

        @media (max-width: 768px) {
          .form-grid,
          .form-grid-3,
          .form-grid-5,
          .file-upload-grid {
            grid-template-columns: 1fr;
          }

          .form-actions {
            flex-direction: column;
          }

          .form-actions .btn {
            width: 100%;
          }
        }
      `}</style>
        </div >
    );
};

export default UploadSong;
