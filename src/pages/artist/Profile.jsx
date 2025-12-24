import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { User, Mail, Phone, CreditCard, FileText, CheckCircle, Camera, ChevronDown, Save } from 'lucide-react';
import { database, storage } from '../../firebase';
import { ref as dbRef, update } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [photoPreview, setPhotoPreview] = useState(user?.profilePhoto || null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  // Form state for editable fields
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dob: user?.dob || '',
    pan: user?.pan || '',
    aadhar: user?.aadhar || '',
    gst: user?.gst || '',
    accountHolderName: user?.accountHolderName || '',
    bankName: user?.bankName || '',
    bankAccount: user?.bankAccount || '',
    ifsc: user?.ifsc || '',
    branch: user?.branch || ''
  });

  // Accordion state for sections
  const [openSections, setOpenSections] = useState({
    personal: true,
    kyc: false,
    banking: false
  });

  const toggleSection = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Sync photoPreview with user context
  useEffect(() => {
    console.log('useEffect triggered, user.profilePhoto:', user?.profilePhoto);
    if (user?.profilePhoto) {
      // Add timestamp to force cache refresh
      const photoUrl = user.profilePhoto.includes('?')
        ? user.profilePhoto
        : `${user.profilePhoto}?t=${Date.now()}`;
      console.log('Setting photoPreview to:', photoUrl);
      setPhotoPreview(photoUrl);
    } else {
      console.log('No profilePhoto in user context');
    }
  }, [user?.profilePhoto]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name || !formData.phone) {
      alert('Please fill in all required personal information fields');
      return;
    }
    
    if (!formData.pan || !formData.aadhar) {
      alert('Please fill in all required KYC details');
      return;
    }
    
    if (!formData.accountHolderName || !formData.bankName || !formData.bankAccount || !formData.ifsc) {
      alert('Please fill in all required bank details');
      return;
    }

    try {
      setSaving(true);
      
      // Update database
      const sanitizedEmail = user.email.replace(/\./g, '_');
      const userRef = dbRef(database, `artist/${sanitizedEmail}`);
      
      const updatedData = {
        ...formData,
        profileCompleted: true,
        updatedAt: new Date().toISOString()
      };
      
      await update(userRef, updatedData);
      
      // Update AuthContext
      await updateProfile(updatedData);
      
      alert('Profile saved successfully!');
      
      // Navigate to dashboard if this was first-time profile completion
      if (!user.profileCompleted) {
        navigate('/artist/dashboard');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('Image size should be less than 2MB');
      return;
    }

    try {
      setUploading(true);

      console.log('Starting photo upload for user:', user.uid);

      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setPhotoPreview(previewUrl);

      // Delete old photo if exists
      if (user?.profilePhoto) {
        try {
          const oldPhotoRef = storageRef(storage, `profile-photos/${user.uid}/profile.jpg`);
          await deleteObject(oldPhotoRef);
          console.log('Old photo deleted');
        } catch (error) {
          // Ignore if old photo doesn't exist
          console.log('Old photo not found or already deleted');
        }
      }

      // Upload to Firebase Storage with fixed filename
      const photoRef = storageRef(storage, `profile-photos/${user.uid}/profile.jpg`);
      await uploadBytes(photoRef, file);
      console.log('Photo uploaded to Storage');
      const downloadUrl = await getDownloadURL(photoRef);
      console.log('Download URL obtained:', downloadUrl);

      // Update user profile in database - use 'artist' path for artists
      const sanitizedEmail = user.email.replace(/\./g, '_');
      const userRef = dbRef(database, `artist/${sanitizedEmail}`);
      await update(userRef, {
        profilePhoto: downloadUrl
      });
      console.log('Database updated with photo URL');

      // Update AuthContext to trigger global state update
      await updateProfile({ profilePhoto: downloadUrl });
      console.log('AuthContext updated with new photo');

      // Update preview with cache-busting timestamp
      const newPhotoUrl = `${downloadUrl}?t=${Date.now()}`;
      setPhotoPreview(newPhotoUrl);
      console.log('Photo preview updated:', newPhotoUrl);

      // Revoke the blob URL
      URL.revokeObjectURL(previewUrl);

      alert('Profile photo updated successfully!');
    } catch (error) {
      console.error('Error uploading photo:', error);
      alert('Failed to upload photo. Please try again.');
      // Revert to original photo on error
      setPhotoPreview(user?.profilePhoto || null);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="artist" />

      <main className="dashboard-main">
        <div className="profile-page">
          {/* Combined Profile Card with Form */}
          <form onSubmit={handleSaveProfile} className="profile-details-form glass-card-elevated">
            {/* Profile Header Inside Form */}
            <div className="profile-header-inline">
              <div className="profile-photo-container">
                <div className="profile-photo-large">
                  {console.log('Current photoPreview:', photoPreview)}
                  {photoPreview ? (
                    <img
                      src={photoPreview}
                      alt={formData.name || 'User'}
                      onLoad={() => console.log('Image loaded successfully')}
                      onError={(e) => {
                        console.error('Image failed to load:', e.target.src);
                        console.log('Falling back to letter avatar');
                      }}
                    />
                  ) : (
                    <span>{formData.name?.charAt(0) || 'U'}</span>
                  )}
                  {uploading && (
                    <div className="upload-overlay">
                      <div className="spinner"></div>
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="photo-edit-btn"
                  title="Change Photo"
                  onClick={handlePhotoClick}
                  disabled={uploading}
                >
                  <Camera size={20} />
                </button>
              </div>
              <h1 className="profile-name-centered">{formData.name || 'Artist Name'}</h1>
              <p className="profile-role-centered">{user?.role || 'Artist'}</p>
              {user?.verified && (
                <div className="verification-badge-centered">
                  <CheckCircle size={20} />
                  <span>Verified Artist</span>
                </div>
              )}
            </div>

            <div className="form-divider"></div>

            {/* Personal Information */}
            <div className="form-section">
              <h3
                className="section-heading clickable"
                onClick={() => toggleSection('personal')}
              >
                <User size={20} />
                Personal Information
                <ChevronDown size={20} className={`chevron ${openSections.personal ? 'open' : ''}`} />
              </h3>

              {openSections.personal && (
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      className="form-input"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Mail size={16} />
                      Email Address
                    </label>
                    <input
                      type="email"
                      className="form-input"
                      value={user?.email || ''}
                      readOnly
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Phone size={16} />
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-input"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date of Birth</label>
                    <input
                      type="date"
                      name="dob"
                      className="form-input"
                      value={formData.dob}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* KYC Details */}
            <div className="form-section">
              <h3
                className="section-heading clickable"
                onClick={() => toggleSection('kyc')}
              >
                <FileText size={20} />
                KYC Details
                <ChevronDown size={20} className={`chevron ${openSections.kyc ? 'open' : ''}`} />
              </h3>

              {openSections.kyc && (
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">PAN Number *</label>
                    <input
                      type="text"
                      name="pan"
                      className="form-input"
                      value={formData.pan}
                      onChange={handleInputChange}
                      placeholder="ABCDE1234F"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Aadhar Number *</label>
                    <input
                      type="text"
                      name="aadhar"
                      className="form-input"
                      value={formData.aadhar}
                      onChange={handleInputChange}
                      placeholder="1234 5678 9012"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">GST Number</label>
                    <input
                      type="text"
                      name="gst"
                      className="form-input"
                      value={formData.gst}
                      onChange={handleInputChange}
                      placeholder="Optional"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bank Details */}
            <div className="form-section">
              <h3
                className="section-heading clickable"
                onClick={() => toggleSection('banking')}
              >
                <CreditCard size={20} />
                Bank Details
                <ChevronDown size={20} className={`chevron ${openSections.banking ? 'open' : ''}`} />
              </h3>

              {openSections.banking && (
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Account Holder Name *</label>
                    <input
                      type="text"
                      name="accountHolderName"
                      className="form-input"
                      value={formData.accountHolderName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Bank Name *</label>
                    <input
                      type="text"
                      name="bankName"
                      className="form-input"
                      value={formData.bankName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Account Number *</label>
                    <input
                      type="text"
                      name="bankAccount"
                      className="form-input"
                      value={formData.bankAccount}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">IFSC Code *</label>
                    <input
                      type="text"
                      name="ifsc"
                      className="form-input"
                      value={formData.ifsc}
                      onChange={handleInputChange}
                      placeholder="SBIN0001234"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Branch Name</label>
                    <input
                      type="text"
                      name="branch"
                      className="form-input"
                      value={formData.branch}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="form-actions">
              <button 
                type="submit" 
                className="save-profile-btn"
                disabled={saving}
              >
                <Save size={20} />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </main>

      <style>{`
        .profile-page {
          max-width: 1200px;
          margin: 0 auto;
          padding: var(--space-2xl);
        }

        .profile-header-inline {
          text-align: center;
          padding-bottom: var(--space-lg);
        }

        .form-divider {
          height: 1px;
          background: linear-gradient(
            to right,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
          );
          margin-bottom: var(--space-xl);
        }

        .profile-header-section {
          text-align: center;
          margin-bottom: var(--space-3xl);
        }

        .profile-photo-container {
          position: relative;
          width: 180px;
          height: 180px;
          margin: 0 auto var(--space-xl);
        }

        .profile-photo-large {
          width: 180px;
          height: 180px;
          background: var(--gradient-primary);
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 4.5rem;
          font-weight: 800;
          color: white;
          overflow: hidden;
          border: 4px solid white;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .profile-photo-large img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-edit-btn {
          position: absolute;
          bottom: 8px;
          right: 8px;
          width: 44px;
          height: 44px;
          background: var(--gradient-primary);
          border: 3px solid var(--color-bg-primary);
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .photo-edit-btn:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
        }

        .photo-edit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .upload-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-full);
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .profile-name-centered {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: var(--space-xs);
          color: white;
        }

        .profile-role-centered {
          font-size: 1.125rem;
          color: var(--color-text-secondary);
          text-transform: capitalize;
          margin-bottom: var(--space-lg);
        }

        .verification-badge-centered {
          display: inline-flex;
          align-items: center;
          gap: var(--space-sm);
          padding: 0.625rem 1.25rem;
          background: rgba(34, 197, 94, 0.15);
          border: 1px solid rgba(34, 197, 94, 0.3);
          border-radius: var(--radius-full);
          color: var(--color-success);
          font-weight: 600;
          font-size: 0.9375rem;
        }

        .profile-details-form {
          width: 100%;
          max-width: 900px;
          background: #0A1A2F;
          padding: var(--space-xl);
          border-radius: var(--radius-xl);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .form-divider {
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
          margin: var(--space-xl) 0;
        }

        .form-section {
          margin-bottom: var(--space-xl);
          padding-bottom: var(--space-lg);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .form-section:last-child {
          margin-bottom: 0;
          padding-bottom: 0;
           border-bottom: none;
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: var(--space-lg);
          color: var(--color-text-primary);
          position: relative;
        }

        .section-heading.clickable {
          cursor: pointer;
          padding: var(--space-md);
          margin: 0 0 var(--space-lg) 0;
          border-radius: var(--radius-md);
          transition: all 0.3s ease;
        }

        .section-heading.clickable:hover {
          background: rgba(168, 85, 247, 0.1);
          color: #a855f7;
        }

        .section-heading .chevron {
          margin-left: auto;
          transition: transform 0.3s ease;
        }

        .section-heading .chevron.open {
          transform: rotate(180deg);
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-label {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-sm);
          text-transform: uppercase;
          letter-spacing: 0.025em;
        }

        .form-input {
          padding: 0.875rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-primary);
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .form-input:read-only {
          cursor: default;
          opacity: 0.7;
          background: rgba(255, 255, 255, 0.03);
        }

        .form-input:not(:read-only):hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .form-input:not(:read-only):focus {
          outline: none;
          background: rgba(255, 255, 255, 0.1);
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        .form-actions {
          margin-top: var(--space-2xl);
          display: flex;
          justify-content: flex-end;
          padding-top: var(--space-xl);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .save-profile-btn {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: 1rem 2rem;
          background: var(--gradient-primary);
          color: white;
          border: none;
          border-radius: var(--radius-md);
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }

        .save-profile-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(37, 99, 235, 0.4);
        }

        .save-profile-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .profile-page {
            padding: var(--space-lg);
          }

          .profile-photo-large {
            width: 140px;
            height: 140px;
            font-size: 3.5rem;
          }

          .profile-photo-container {
            width: 140px;
            height: 140px;
          }

          .profile-name-centered {
            font-size: 2rem;
          }

          .form-grid {
            grid-template-columns: 1fr;
            gap: var(--space-lg);
          }

          .profile-details-form {
            padding: var(--space-xl);
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
