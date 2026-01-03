import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { User, Mail, Phone, CreditCard, FileText, CheckCircle, Camera, ChevronDown, Save } from 'lucide-react';
import { database, storage } from '../../firebase';
import { ref as dbRef, update, get } from 'firebase/database';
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

  // OTP State for Aadhar Verification
  const [isOtpVerified, setIsOtpVerified] = useState(user?.otpVerified || false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpTimer, setOtpTimer] = useState(0);
  const [requestId, setRequestId] = useState(null); // For backend API
  const [otpMessage, setOtpMessage] = useState(''); // For inline messages

  // Timer effect
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // Sync verified DOB from Aadhar to Personal Info
  useEffect(() => {
    if (user?.otpVerified && user?.verifiedDob) {
      const dobParts = user.verifiedDob.split('-');
      if (dobParts.length === 3) {
        const formattedDob = `${dobParts[2]}-${dobParts[1]}-${dobParts[0]}`;
        setFormData(prev => ({
          ...prev,
          dob: formattedDob
        }));
      }
    }
  }, [user?.verifiedDob, user?.otpVerified]);

  // Sync verified Name from Aadhar to Personal Info
  useEffect(() => {
    if (user?.otpVerified && user?.verifiedName) {
      setFormData(prev => ({
        ...prev,
        name: user.verifiedName
      }));
    }
  }, [user?.verifiedName, user?.otpVerified]);

  // Auto-dismiss OTP message after 5 seconds
  useEffect(() => {
    if (otpMessage) {
      const timer = setTimeout(() => {
        setOtpMessage('');
      }, 5000); // 5 seconds

      return () => clearTimeout(timer);
    }
  }, [otpMessage]);

  // Accordion state for sections
  const [openSections, setOpenSections] = useState({
    personal: true,
    kyc: false,
    banking: user?.otpVerified || false  // Auto-open if OTP verified
  });



  const toggleSection = (section) => {
    if (section === 'banking' && !isOtpVerified) {
      alert('Please verify your Aadhar with OTP first to access Bank Details.');
      return;
    }
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Backend API (Deployed on Google Cloud Run)
  const BACKEND_BASE_URL = 'https://kycapi-udqmpp6qhq-uc.a.run.app';
  const OTP_GENERATE_URL = `${BACKEND_BASE_URL}/api/generate-otp`;
  const OTP_VERIFY_URL = `${BACKEND_BASE_URL}/api/verify-otp`;

  const sendOtp = async () => {
    if (!formData.aadhar || formData.aadhar.replace(/\s/g, '').length !== 12) {
      setOtpMessage('⚠️ Please enter a valid 12-digit Aadhar number.');
      return;
    }

    try {
      setSendingOtp(true);
      setOtpMessage('📤 Sending OTP to your Aadhar registered mobile...');
      const aadharNumber = formData.aadhar.replace(/\s/g, '');

      console.log('Sending OTP to Aadhar:', aadharNumber);

      const response = await fetch(OTP_GENERATE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id_number: aadharNumber  // Backend expects id_number
        })
      });

      const data = await response.json();
      console.log('OTP Generate Response:', data);

      if (data.status_code === 200 && data.status === 'success') {
        setRequestId(data.request_id);
        setOtpSent(true);
        setOtpTimer(300); // 5 minutes
        setOtpMessage('✅ OTP sent successfully to your Aadhar registered mobile number!');
      } else if (data.status_code === 400 && data.data?.otp_sent) {
        setRequestId(data.request_id);
        setOtpSent(true);
        setOtpTimer(300);
        setOtpMessage('✅ OTP sent successfully!');
      } else {
        setOtpMessage('❌ ' + (data.message || data.data?.message || 'Failed to send OTP. Please check your Aadhar number.'));
      }
    } catch (error) {
      console.error('Error sending OTP:', error);
      setOtpMessage('❌ Failed to send OTP. Please try again.');
    } finally {
      setSendingOtp(false);
    }
  };

  const verifyOtp = async () => {
    if (!otpInput || otpInput.length !== 6) {
      setOtpMessage('⚠️ Please enter the 6-digit OTP.');
      return;
    }

    if (!requestId) {
      setOtpMessage('⚠️ Session expired. Please resend OTP.');
      return;
    }

    setVerifyingOtp(true);
    setOtpMessage('🔄 Verifying OTP...');

    try {
      console.log('Verifying OTP...');

      const response = await fetch(OTP_VERIFY_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          request_id: requestId,
          otp: otpInput
        })
      });


      const data = await response.json();
      console.log('📦 OTP Verify Response:', data);
      console.log('📦 Full Response Data:', JSON.stringify(data, null, 2));

      if (data.status_code === 200 && data.status === 'success' && data.data) {
        console.log('✅ Verification successful!');
        console.log('👤 Received Name:', data.data.full_name);
        console.log('📅 Received DOB:', data.data.dob);
        console.log('⚧ Received Gender:', data.data.gender);

        // Mark as verified in Firebase
        const sanitizedEmail = user.email.replace(/\./g, '_');
        const userRef = dbRef(database, `artist/${sanitizedEmail}`);

        const verifiedData = {
          otpVerified: true,
          aadharVerified: true,
          aadharVerifiedAt: new Date().toISOString(),
          verifiedName: data.data.full_name || '',
          verifiedGender: data.data.gender || '',
          verifiedDob: data.data.dob || ''
        };
        console.log('💾 Saving to Firebase:', verifiedData);


        await update(userRef, verifiedData);

        // Update AuthContext to trigger re-render
        await updateProfile(verifiedData);

        // Update form data immediately for name
        setFormData(prev => ({
          ...prev,
          name: data.data.full_name || prev.name
        }));

        // Update form data for DOB (convert DD-MM-YYYY to YYYY-MM-DD)
        if (data.data.dob) {
          console.log('📅 Received DOB from Aadhar:', data.data.dob);

          // Try to parse DOB - it might come in different formats
          let formattedDob = '';
          const dobString = data.data.dob.toString();

          // Check if it's DD-MM-YYYY format
          if (dobString.includes('-')) {
            const dobParts = dobString.split('-');
            if (dobParts.length === 3) {
              // If first part is day (DD-MM-YYYY)
              if (dobParts[0].length <= 2) {
                formattedDob = `${dobParts[2]}-${dobParts[1]}-${dobParts[0]}`;
                console.log('✅ Converted DD-MM-YYYY to YYYY-MM-DD:', formattedDob);
              }
              // If first part is year (YYYY-MM-DD) - already in correct format
              else if (dobParts[0].length === 4) {
                formattedDob = dobString;
                console.log('✅ Already in YYYY-MM-DD format:', formattedDob);
              }
            }
          }
          // Check if it's DD/MM/YYYY format
          else if (dobString.includes('/')) {
            const dobParts = dobString.split('/');
            if (dobParts.length === 3) {
              formattedDob = `${dobParts[2]}-${dobParts[1]}-${dobParts[0]}`;
              console.log('✅ Converted DD/MM/YYYY to YYYY-MM-DD:', formattedDob);
            }
          }

          if (formattedDob) {
            console.log('🔄 Updating form DOB to:', formattedDob);
            setFormData(prev => ({
              ...prev,
              dob: formattedDob
            }));
          } else {
            console.error('❌ Could not parse DOB format:', dobString);
          }
        } else {
          console.warn('⚠️ No DOB received from Aadhar API');
        }

        setIsOtpVerified(true);
        setOtpSent(false);
        setOtpTimer(0);
        setOtpInput('');
        setRequestId(null);
        setOtpMessage(`✅ Aadhar verified successfully!\n👤 Name: ${data.data.full_name}\n🎂 DOB: ${data.data.dob}\n🔓 Bank Details are now unlocked.`);
        setOpenSections(prev => ({ ...prev, banking: true }));
      } else {
        setOtpMessage('❌ ' + (data.message || 'Invalid OTP. Please try again.'));
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      setOtpMessage('❌ Verification failed. Please try again.');
    } finally {
      setVerifyingOtp(false);
    }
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

    // Check if profile is fully complete
    const hasPersonalInfo = formData.name && formData.phone;
    const hasKYCInfo = formData.pan && formData.aadhar && isOtpVerified;
    const hasBankInfo = formData.accountHolderName && formData.bankName && formData.bankAccount && formData.ifsc;

    const isFullyComplete = hasPersonalInfo && hasKYCInfo && hasBankInfo;

    try {
      setSaving(true);

      // Update database
      const sanitizedEmail = user.email.replace(/\./g, '_');
      const userRef = dbRef(database, `artist/${sanitizedEmail}`);

      const updatedData = {
        ...formData,
        otpVerified: isOtpVerified,
        aadharVerified: isOtpVerified,
        profileCompleted: isFullyComplete,
        updatedAt: new Date().toISOString()
      };

      await update(userRef, updatedData);

      // Update AuthContext
      await updateProfile(updatedData);

      if (isFullyComplete) {
        alert('Profile completed and saved successfully!');
        // Navigate to dashboard if this was first-time profile completion
        if (!user.profileCompleted) {
          navigate('/artist/dashboard');
        }
      } else {
        alert('Progress saved! Please complete all sections (including Aadhar OTP verification) to access the dashboard.');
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
        {/* Top-Right Toast Notification for OTP Messages */}
        {otpMessage && (
          <div className={`toast-notification ${otpMessage.includes('✅') ? 'toast-success' : otpMessage.includes('❌') ? 'toast-error' : 'toast-info'}`}>
            <button
              className="toast-close"
              onClick={() => setOtpMessage('')}
              aria-label="Close"
            >
              ×
            </button>
            {otpMessage.split('\n').map((line, i) => (
              <div key={i} className="toast-line">{line}</div>
            ))}
          </div>
        )}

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
                    <label className="form-label">
                      Full Name *
                      {user?.verifiedName && user?.otpVerified && (
                        <span className="verified-badge" style={{ marginLeft: '8px', fontSize: '0.75rem' }}>
                          <CheckCircle size={14} /> Verified from Aadhar
                        </span>
                      )}
                    </label>
                    <input
                      type="text"
                      name="name"
                      className="form-input"
                      value={formData.name}
                      onChange={handleInputChange}
                      disabled={user?.verifiedName && user?.otpVerified}
                      style={user?.verifiedName && user?.otpVerified ? { backgroundColor: 'rgba(16, 185, 129, 0.05)', cursor: 'not-allowed' } : {}}
                      required
                    />
                    {user?.verifiedName && user?.otpVerified && (
                      <p className="field-help-text" style={{ marginTop: '6px', fontSize: '0.75rem', color: 'rgba(16, 185, 129, 0.8)' }}>
                        ✓ This name is verified from your Aadhar card
                      </p>
                    )}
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
                    <label className="form-label">
                      Date of Birth
                      {user?.verifiedDob && user?.otpVerified && (
                        <span className="verified-badge" style={{ marginLeft: '8px', fontSize: '0.75rem' }}>
                          <CheckCircle size={14} /> Verified from Aadhar
                        </span>
                      )}
                    </label>
                    <input
                      type="date"
                      name="dob"
                      className="form-input"
                      value={formData.dob}
                      onChange={handleInputChange}
                      disabled={user?.verifiedDob && user?.otpVerified}
                      style={user?.verifiedDob && user?.otpVerified ? { backgroundColor: 'rgba(16, 185, 129, 0.05)', cursor: 'not-allowed' } : {}}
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
                      disabled={user?.profileCompleted}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Aadhar Number *</label>
                    <div className="input-group-with-btn">
                      <input
                        type="text"
                        name="aadhar"
                        className="form-input"
                        value={formData.aadhar}
                        onChange={handleInputChange}
                        placeholder="1234 5678 9012"
                        required
                        disabled={isOtpVerified}
                      />
                      {!isOtpVerified && (
                        <button
                          type="button"
                          className="btn-otp-send"
                          onClick={sendOtp}
                          disabled={sendingOtp || otpTimer > 0}
                        >
                          {sendingOtp ? 'Sending...' : otpTimer > 0 ? `Resend in ${otpTimer}s` : 'Send OTP'}
                        </button>
                      )}
                      {isOtpVerified && (
                        <span className="verified-badge">
                          <CheckCircle size={16} /> Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {otpSent && !isOtpVerified && (
                    <div className="form-group otp-verification-box">
                      <label className="form-label">Enter 6-Digit OTP *</label>
                      <div className="input-group-with-btn">
                        <input
                          type="text"
                          className="form-input"
                          value={otpInput}
                          onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="000000"
                          maxLength={6}
                        />
                        <button
                          type="button"
                          className="btn-otp-verify"
                          onClick={verifyOtp}
                          disabled={verifyingOtp}
                        >
                          {verifyingOtp ? 'Verifying...' : 'Verify OTP'}
                        </button>
                      </div>
                      <p className="otp-help-text">OTP has been sent to your Aadhar registered mobile number.</p>
                    </div>
                  )}


                </div>
              )}
            </div>

            {/* Bank Details */}
            <div className={`form-section ${!isOtpVerified ? 'section-locked' : ''}`}>
              <h3
                className="section-heading clickable"
                onClick={() => toggleSection('banking')}
              >
                <CreditCard size={20} />
                Bank Details {!isOtpVerified && <span className="lock-icon">🔒</span>}
                <ChevronDown size={20} className={`chevron ${openSections.banking ? 'open' : ''}`} />
              </h3>

              {openSections.banking && isOtpVerified && (
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Account Holder Name *</label>
                    <input
                      type="text"
                      name="accountHolderName"
                      className="form-input"
                      value={formData.accountHolderName}
                      onChange={handleInputChange}
                      disabled={user?.profileCompleted}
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
                      disabled={user?.profileCompleted}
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
                      disabled={user?.profileCompleted}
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
                      disabled={user?.profileCompleted}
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
                      disabled={user?.profileCompleted}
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
        .input-group-with-btn {
          display: flex;
          gap: var(--space-sm);
        }

        .input-group-with-btn .form-input {
          flex: 1;
        }

        .btn-otp-send, .btn-otp-verify {
          padding: 0 1.5rem;
          background: var(--gradient-primary);
          border: none;
          border-radius: var(--radius-md);
          color: white;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.3s ease;
        }

        .btn-otp-send:disabled, .btn-otp-verify:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .otp-verification-box {
          background: rgba(168, 85, 247, 0.05);
          padding: var(--space-md);
          border-radius: var(--radius-md);
          border: 1px dashed rgba(168, 85, 247, 0.3);
          margin-top: var(--space-md);
          animation: slideDown 0.3s ease-out;
        }

        .otp-help-text {
          font-size: 0.75rem;
          color: var(--color-text-tertiary);
          margin-top: var(--space-xs);
        }

        .verified-badge {
          display: flex;
          align-items: center;
          gap: var(--space-xs);
          color: #10b981;
          font-weight: 600;
          font-size: 0.875rem;
          padding: 0 0.5rem;
        }

        .section-locked {
          opacity: 0.8;
        }

        .lock-icon {
          font-size: 1rem;
          margin-left: var(--space-xs);
        }


        /* Toast Notification - Top Right */
        .toast-notification {
          position: fixed;
          top: 80px;
          right: 20px;
          max-width: 400px;
          min-width: 300px;
          padding: var(--space-md);
          padding-right: 45px;
          border-radius: var(--radius-lg);
          font-size: 0.875rem;
          line-height: 1.6;
          z-index: 9999;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
          animation: slideInRight 0.4s ease-out;
          backdrop-filter: blur(12px);
        }

        .toast-success {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95));
          border: 1px solid rgba(16, 185, 129, 1);
          color: white;
        }

        .toast-error {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95));
          border: 1px solid rgba(239, 68, 68, 1);
          color: white;
        }

        .toast-info {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.95), rgba(37, 99, 235, 0.95));
          border: 1px solid rgba(59, 130, 246, 1);
          color: white;
        }

        .toast-line {
          margin-bottom: 4px;
          font-weight: 500;
        }

        .toast-line:last-child {
          margin-bottom: 0;
        }

        .toast-close {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          font-size: 24px;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          transition: all 0.2s ease;
        }

        .toast-close:hover {
          background: rgba(255, 255, 255, 0.35);
          transform: scale(1.1);
        }

        @keyframes slideInRight {
          from { 
            opacity: 0; 
            transform: translateX(100px);
          }
          to { 
            opacity: 1; 
            transform: translateX(0);
          }
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Profile;
