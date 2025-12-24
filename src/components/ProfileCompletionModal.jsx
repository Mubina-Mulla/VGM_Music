import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Upload, User, Mail, Phone, FileText, CreditCard, ArrowLeft } from 'lucide-react';
import { ref as dbRef, update } from 'firebase/database';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { database, storage } from '../firebase';
import { useAuth } from '../context/AuthContext';

const ProfileCompletionModal = ({ user, onComplete, onClose }) => {
    // Check which sections are already completed
    const isPersonalComplete = user?.name && user?.email && user?.phone;
    const isKYCComplete = user?.pan && user?.aadhar;
    const isBankComplete = user?.bankAccount && user?.ifsc && user?.bankName && user?.accountHolderName;

    // Determine starting step (first incomplete section)
    const getInitialStep = () => {
        if (!isPersonalComplete) return 1;
        if (!isKYCComplete) return 2;
        if (!isBankComplete) return 3;
        return 1; // fallback
    };

    const [currentStep, setCurrentStep] = useState(getInitialStep());
    const [profilePhoto, setProfilePhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(user?.profilePhoto || null);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
        pan: user?.pan || '',
        aadhar: user?.aadhar || '',
        bankAccount: user?.bankAccount || '',
        ifsc: user?.ifsc || '',
        bankName: user?.bankName || '',
        accountHolderName: user?.accountHolderName || ''
    });
    const [errors, setErrors] = useState({});

    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfilePhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Special handling for PAN - convert to uppercase and validate format
        if (name === 'pan') {
            const uppercaseValue = value.toUpperCase();
            // Only allow valid PAN characters (letters and numbers)
            const cleanValue = uppercaseValue.replace(/[^A-Z0-9]/g, '');
            setFormData({ ...formData, [name]: cleanValue });

            // Real-time validation
            if (cleanValue.length === 10) {
                if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanValue)) {
                    setErrors({ ...errors, [name]: 'Invalid PAN format. Must be: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)' });
                } else {
                    setErrors({ ...errors, [name]: '' });
                }
            } else if (cleanValue.length > 0) {
                setErrors({ ...errors, [name]: '' });
            }
        }
        // Special handling for IFSC - convert to uppercase and validate format
        else if (name === 'ifsc') {
            const uppercaseValue = value.toUpperCase();
            // Only allow valid IFSC characters (letters and numbers)
            const cleanValue = uppercaseValue.replace(/[^A-Z0-9]/g, '');
            setFormData({ ...formData, [name]: cleanValue });

            // Real-time validation
            if (cleanValue.length === 11) {
                if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanValue)) {
                    setErrors({ ...errors, [name]: 'Invalid IFSC format. Must be: 4 letters, 0 (zero), 6 alphanumeric (e.g., SBIN0001234)' });
                } else {
                    setErrors({ ...errors, [name]: '' });
                }
            } else if (cleanValue.length > 0) {
                setErrors({ ...errors, [name]: '' });
            }
        }
        else {
            setFormData({ ...formData, [name]: value });
            // Clear error when user starts typing
            if (errors[name]) {
                setErrors({ ...errors, [name]: '' });
            }
        }
    };

    const validateStep = () => {
        const newErrors = {};

        if (currentStep === 1) {
            if (!formData.name.trim()) newErrors.name = 'Name is required';
            if (!formData.email.trim()) newErrors.email = 'Email is required';
            if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
            else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
                newErrors.phone = 'Enter valid 10-digit phone number';
            }
        } else if (currentStep === 2) {
            if (!formData.pan.trim()) newErrors.pan = 'PAN is required';
            else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(formData.pan)) {
                newErrors.pan = 'Enter valid PAN (e.g., ABCDE1234F)';
            }
            if (!formData.aadhar.trim()) newErrors.aadhar = 'Aadhar is required';
            else if (!/^\d{12}$/.test(formData.aadhar.replace(/\s/g, ''))) {
                newErrors.aadhar = 'Enter valid 12-digit Aadhar number';
            }
        } else if (currentStep === 3) {
            if (!formData.bankAccount.trim()) newErrors.bankAccount = 'Bank account is required';
            if (!formData.ifsc.trim()) newErrors.ifsc = 'IFSC code is required';
            else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.ifsc)) {
                newErrors.ifsc = 'Enter valid IFSC code';
            }
            if (!formData.bankName.trim()) newErrors.bankName = 'Bank name is required';
            if (!formData.accountHolderName.trim()) newErrors.accountHolderName = 'Account holder name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validateStep()) {
            if (currentStep < 3) {
                // Move to next incomplete section
                let nextStep = currentStep + 1;

                // Skip step 2 if KYC is already complete
                if (nextStep === 2 && isKYCComplete) {
                    nextStep = 3;
                }

                // Skip step 3 if bank details are already complete
                if (nextStep === 3 && isBankComplete) {
                    handleSubmit();
                    return;
                }

                setCurrentStep(nextStep);
            } else {
                handleSubmit();
            }
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            let prevStep = currentStep - 1;

            // Skip step 2 if KYC is already complete
            if (prevStep === 2 && isKYCComplete) {
                prevStep = 1;
            }

            // Skip step 1 if personal info is already complete
            if (prevStep === 1 && isPersonalComplete) {
                return; // Can't go back if first section is complete
            }

            setCurrentStep(prevStep);
        }
    };

    const handleSubmit = async () => {
        if (!validateStep()) {
            alert('Please fill all required fields correctly');
            return;
        }

        const completeProfile = {
            ...formData,
            profilePhoto: photoPreview,
            profileCompleted: true,
            profileCompletedDate: new Date().toISOString()
        };

        // Save to Firebase
        try {
            if (user?.email) {
                let profilePhotoURL = photoPreview;

                // Upload profile photo to Storage if a new one was selected
                if (profilePhoto) {
                    const emailKey = user.email.replace(/\./g, '_').replace(/@/g, '_at_');
                    const photoRef = storageRef(storage, `artist-profile-img/${emailKey}/profile.jpg`);

                    console.log('Uploading profile photo to Storage...');
                    await uploadBytes(photoRef, profilePhoto);
                    profilePhotoURL = await getDownloadURL(photoRef);
                    console.log('Profile photo uploaded, URL:', profilePhotoURL);
                }

                // Convert email to Firebase-safe key
                const emailKey = user.email.replace(/\./g, '_').replace(/@/g, '_at_');
                const artistRef = dbRef(database, `artist/${emailKey}`);

                // Update artist node with profile completion flag and data
                await update(artistRef, {
                    uid: user.uid,
                    profileCompleted: true,
                    profileCompletedDate: new Date().toISOString(),
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    pan: formData.pan,
                    aadhar: formData.aadhar,
                    accountHolderName: formData.accountHolderName,
                    bankName: formData.bankName,
                    bankAccount: formData.bankAccount,
                    ifsc: formData.ifsc,
                    profilePhoto: profilePhotoURL
                });

                console.log('✅ Profile saved to Firebase successfully');

                // Update complete profile with the storage URL
                completeProfile.profilePhoto = profilePhotoURL;
            }
        } catch (error) {
            console.error('❌ Error saving profile to Firebase:', error);
            alert('Error saving profile. Please try again.');
            return;
        }

        // Call onComplete with the complete profile data including the flag
        console.log('✅ Calling onComplete with profileCompleted: true');
        onComplete(completeProfile);
    };

    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleBackToLogin = async () => { // Renamed from handleBack to avoid conflict
        await logout();
        navigate('/login');
    };

    return (
        <div className="modal-overlay">
            <div className="modal-container profile-completion-modal">
                <div className="modal-header">
                    <div>
                        <h2>Complete Your Profile</h2>
                        <p>Please fill in all the required information to access your dashboard</p>
                    </div>
                    <button
                        className="back-btn"
                        onClick={handleBackToLogin}
                        title="Back to Login"
                    >
                        <ArrowLeft size={20} />
                        Back
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="progress-steps">
                    <div className={`step ${currentStep >= 1 || isPersonalComplete ? 'active' : ''} ${isPersonalComplete ? 'completed' : ''}`}>
                        <div className="step-circle">{isPersonalComplete ? '✓' : '1'}</div>
                        <span>Personal</span>
                    </div>
                    <div className={`step-line ${currentStep >= 2 || isKYCComplete ? 'active' : ''}`}></div>
                    <div className={`step ${currentStep >= 2 || isKYCComplete ? 'active' : ''} ${isKYCComplete ? 'completed' : ''}`}>
                        <div className="step-circle">{isKYCComplete ? '✓' : '2'}</div>
                        <span>KYC</span>
                    </div>
                    <div className={`step-line ${currentStep >= 3 || isBankComplete ? 'active' : ''}`}></div>
                    <div className={`step ${currentStep >= 3 || isBankComplete ? 'active' : ''} ${isBankComplete ? 'completed' : ''}`}>
                        <div className="step-circle">{isBankComplete ? '✓' : '3'}</div>
                        <span>Banking</span>
                    </div>
                </div>

                <div className="modal-body">
                    {/* Step 1: Personal Information */}
                    {currentStep === 1 && (
                        <div className="form-step">
                            <h3 className="step-title">
                                <User size={20} />
                                Personal Information
                            </h3>

                            {/* Profile Photo Upload */}
                            <div className="photo-upload-section">
                                <div className="photo-preview">
                                    {photoPreview ? (
                                        <img src={photoPreview} alt="Profile" />
                                    ) : (
                                        <div className="photo-placeholder">
                                            <User size={48} />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="btn btn-outline btn-sm">
                                        <Upload size={16} />
                                        Upload Photo
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handlePhotoChange}
                                            style={{ display: 'none' }}
                                        />
                                    </label>
                                    <p className="help-text">Optional - You can add this later</p>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Full Name *</label>
                                <input
                                    type="text"
                                    name="name"
                                    className={`form-input ${errors.name ? 'error' : ''}`}
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                />
                                {errors.name && <span className="error-text">{errors.name}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email Address *</label>
                                <input
                                    type="email"
                                    name="email"
                                    className={`form-input ${errors.email ? 'error' : ''}`}
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="your@email.com"
                                />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Phone Number *</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    className={`form-input ${errors.phone ? 'error' : ''}`}
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+91 98765 43210"
                                />
                                {errors.phone && <span className="error-text">{errors.phone}</span>}
                            </div>
                        </div>
                    )}

                    {/* Step 2: KYC Details */}
                    {currentStep === 2 && (
                        <div className="form-step">
                            <h3 className="step-title">
                                <FileText size={20} />
                                KYC Details
                            </h3>
                            <p className="step-description">
                                These details are required for payment processing and verification
                            </p>

                            <div className="form-group">
                                <label className="form-label">PAN Number *</label>
                                <input
                                    type="text"
                                    name="pan"
                                    className={`form-input ${errors.pan ? 'error' : ''}`}
                                    value={formData.pan}
                                    onChange={handleChange}
                                    placeholder="ABCDE1234F"
                                    maxLength="10"
                                    style={{ textTransform: 'uppercase' }}
                                />
                                {errors.pan && <span className="error-text">{errors.pan}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Aadhar Number *</label>
                                <input
                                    type="text"
                                    name="aadhar"
                                    className={`form-input ${errors.aadhar ? 'error' : ''}`}
                                    value={formData.aadhar}
                                    onChange={handleChange}
                                    placeholder="1234 5678 9012"
                                    maxLength="14"
                                />
                                {errors.aadhar && <span className="error-text">{errors.aadhar}</span>}
                            </div>
                        </div>
                    )}

                    {/* Step 3: Bank Details */}
                    {currentStep === 3 && (
                        <div className="form-step">
                            <h3 className="step-title">
                                <CreditCard size={20} />
                                Bank Account Details
                            </h3>
                            <p className="step-description">
                                Your earnings will be transferred to this account
                            </p>

                            <div className="form-group">
                                <label className="form-label">Account Holder Name *</label>
                                <input
                                    type="text"
                                    name="accountHolderName"
                                    className={`form-input ${errors.accountHolderName ? 'error' : ''}`}
                                    value={formData.accountHolderName}
                                    onChange={handleChange}
                                    placeholder="As per bank records"
                                />
                                {errors.accountHolderName && <span className="error-text">{errors.accountHolderName}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Bank Name *</label>
                                <input
                                    type="text"
                                    name="bankName"
                                    className={`form-input ${errors.bankName ? 'error' : ''}`}
                                    value={formData.bankName}
                                    onChange={handleChange}
                                    placeholder="e.g., State Bank of India"
                                />
                                {errors.bankName && <span className="error-text">{errors.bankName}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Bank Account Number *</label>
                                <input
                                    type="text"
                                    name="bankAccount"
                                    className={`form-input ${errors.bankAccount ? 'error' : ''}`}
                                    value={formData.bankAccount}
                                    onChange={handleChange}
                                    placeholder="Enter account number"
                                />
                                {errors.bankAccount && <span className="error-text">{errors.bankAccount}</span>}
                            </div>

                            <div className="form-group">
                                <label className="form-label">IFSC Code *</label>
                                <input
                                    type="text"
                                    name="ifsc"
                                    className={`form-input ${errors.ifsc ? 'error' : ''}`}
                                    value={formData.ifsc}
                                    onChange={handleChange}
                                    placeholder="SBIN0001234"
                                    maxLength="11"
                                    style={{ textTransform: 'uppercase' }}
                                />
                                {errors.ifsc && <span className="error-text">{errors.ifsc}</span>}
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    {currentStep > 1 && (
                        <button className="btn btn-ghost" onClick={handleBack}>
                            Back
                        </button>
                    )}
                    <button className="btn btn-primary" onClick={handleNext}>
                        {currentStep === 3 ? 'Complete Profile' : 'Next'}
                    </button>
                </div>
            </div>

            <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: var(--space-lg);
        }

        .profile-completion-modal {
          width: 100%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-container {
          background: var(--color-bg-elevated);
          border-radius: var(--radius-2xl);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
        }

        .modal-header {
          padding: var(--space-2xl);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .modal-header h2 {
          font-size: 1.75rem;
          margin-bottom: var(--space-xs);
        }

        .modal-header p {
          color: var(--color-text-secondary);
        }

        .back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: var(--color-text-primary);
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.95rem;
        }

        .back-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: var(--color-primary);
          transform: translateX(-3px);
        }

        .progress-steps {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-xl);
          background: rgba(255, 255, 255, 0.02);
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-xs);
        }

        .step-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          transition: all 0.3s;
        }

        .step.active .step-circle {
          background: var(--gradient-primary);
          color: white;
        }

        .step.completed .step-circle {
          background: rgba(34, 197, 94, 0.3);
          color: rgb(74, 222, 128);
          border: 2px solid rgb(34, 197, 94);
        }

        .step span {
          font-size: 0.875rem;
          color: var(--color-text-tertiary);
        }

        .step.active span {
          color: var(--color-text-primary);
        }

        .step-line {
          width: 60px;
          height: 2px;
          background: rgba(255, 255, 255, 0.1);
          margin: 0 var(--space-md);
          transition: all 0.3s;
        }

        .step-line.active {
          background: var(--gradient-primary);
        }

        .modal-body {
          padding: var(--space-2xl);
        }

        .form-step {
          animation: fadeIn 0.3s ease-out;
        }

        .step-title {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.25rem;
          margin-bottom: var(--space-sm);
        }

        .step-description {
          color: var(--color-text-secondary);
          margin-bottom: var(--space-xl);
        }

        .photo-upload-section {
          display: flex;
          align-items: center;
          gap: var(--space-xl);
          margin-bottom: var(--space-xl);
          padding: var(--space-lg);
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-lg);
        }

        .photo-preview {
          width: 100px;
          height: 100px;
          border-radius: var(--radius-full);
          overflow: hidden;
          background: rgba(255, 255, 255, 0.05);
        }

        .photo-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-text-tertiary);
        }

        .help-text {
          font-size: 0.875rem;
          color: var(--color-text-tertiary);
          margin-top: var(--space-xs);
        }

        .form-input.error {
          border-color: var(--color-error);
        }

        .error-text {
          display: block;
          color: var(--color-error);
          font-size: 0.875rem;
          margin-top: var(--space-xs);
        }

        .modal-footer {
          padding: var(--space-xl) var(--space-2xl);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .progress-steps {
            padding: var(--space-lg);
          }

          .step span {
            display: none;
          }

          .step-line {
            width: 40px;
          }
        }
      `}</style>
        </div>
    );
};

export default ProfileCompletionModal;
