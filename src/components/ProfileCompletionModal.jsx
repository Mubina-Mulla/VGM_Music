import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Upload, User, Mail, Phone, FileText, CreditCard, ArrowLeft, CheckCircle } from 'lucide-react';
import { ref as dbRef, update, get } from 'firebase/database';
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

    // OTP State
    const [isOtpVerified, setIsOtpVerified] = useState(user?.otpVerified || false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const [otpSent, setOtpSent] = useState(false);
    const [otpInput, setOtpInput] = useState('');
    const [otpTimer, setOtpTimer] = useState(0);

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

    const sendOtp = async () => {
        if (!formData.phone || formData.phone.length < 10) {
            alert('Please enter a valid phone number first.');
            return;
        }
        if (!formData.aadhar || formData.aadhar.length < 12) {
            alert('Please enter a valid 12-digit Aadhar number.');
            return;
        }

        try {
            setSendingOtp(true);
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            const sanitizedEmail = user.email.replace(/\./g, '_');
            const userRef = dbRef(database, `artist/${sanitizedEmail}`);

            console.log('Sending OTP:', otp, 'to', formData.phone);

            // SMS gateway configuration
            const username = "Experts";
            const authkey = "ba9dcdcdfcXX";
            const senderId = "EXTSKL";
            const accusage = "1";

            const phoneNumber = String(formData.phone).trim();
            const mobiles = "+91" + phoneNumber;

            let message = `Your Verification Code for login is ${otp}. - Expertskill Technology.`;
            message = message.replace(/ /g, "%20");

            const mainUrl = "https://mobicomm.dove-sms.com//submitsms.jsp?";
            const url = `${mainUrl}user=${username}&key=${authkey}&mobile=${mobiles}&message=${message}&accusage=${accusage}&senderid=${senderId}`;

            console.log('SMS API URL:', url);

            const response = await fetch(url, { method: 'GET' });
            const responseText = await response.text();
            console.log('SMS API Response:', responseText);

            if (responseText.toLowerCase().includes('success')) {
                await update(userRef, {
                    tempOtp: otp,
                    otpSentAt: new Date().toISOString()
                });

                setOtpSent(true);
                setOtpTimer(300); // 5 minutes
                alert(`OTP sent successfully to +91-${phoneNumber}`);
            } else {
                throw new Error(`Failed to send OTP: ${responseText}`);
            }
        } catch (error) {
            console.error('Error sending OTP:', error);
            alert(error.message || 'Failed to send OTP. Please try again.');
        } finally {
            setSendingOtp(false);
        }
    };

    const verifyOtp = async () => {
        if (!otpInput) {
            alert('Please enter the OTP.');
            return;
        }

        setVerifyingOtp(true);
        try {
            const sanitizedEmail = user.email.replace(/\./g, '_');
            const userRef = dbRef(database, `artist/${sanitizedEmail}`);

            const snapshot = await get(userRef);
            if (!snapshot.exists()) {
                throw new Error('User data not found.');
            }

            const userData = snapshot.val();
            if (!userData.tempOtp) {
                throw new Error('No active OTP found. Please send a new one.');
            }

            if (userData.tempOtp === otpInput.trim()) {
                await update(userRef, {
                    otpVerified: true,
                    tempOtp: null,
                    otpVerifiedAt: new Date().toISOString()
                });

                setIsOtpVerified(true);
                setOtpSent(false);
                setOtpTimer(0);
                setOtpInput('');
                alert('Aadhar verified successfully! Banking section is now unlocked.');
            } else {
                alert('The OTP you entered does not match. Please check and try again.');
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            alert(error.message || 'Verification failed.');
        } finally {
            setVerifyingOtp(false);
        }
    };

    const handleNext = () => {
        if (validateStep()) {
            // Check OTP verification before allowing to go to step 3
            if (currentStep === 2 && !isOtpVerified) {
                alert('Please verify your Aadhar with OTP before proceeding to Bank Details.');
                return;
            }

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

    const handleStepClick = (step) => {
        // Allow moving to any step that is already completed or the next available step
        // If moving forward, validate current step first
        if (step > currentStep) {
            if (validateStep()) {
                setCurrentStep(step);
            }
        } else {
            setCurrentStep(step);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-container profile-completion-modal">
                <div className="modal-header">
                    <div>
                        <h2>Complete Your Profile</h2>
                        <p>Please fill in all the required information to access your dashboard</p>
                    </div>
                </div>

                {/* Progress Bar */}
                <div className="progress-steps">
                    <div
                        className={`step ${currentStep === 1 ? 'active' : ''} ${isPersonalComplete ? 'completed' : ''}`}
                        onClick={() => handleStepClick(1)}
                    >
                        <div className="step-circle">{isPersonalComplete ? '✓' : '1'}</div>
                        <span>Personal</span>
                    </div>
                    <div className={`step-line ${currentStep >= 2 || isKYCComplete ? 'active' : ''}`}></div>
                    <div
                        className={`step ${currentStep === 2 ? 'active' : ''} ${isKYCComplete ? 'completed' : ''}`}
                        onClick={() => handleStepClick(2)}
                    >
                        <div className="step-circle">{isKYCComplete ? '✓' : '2'}</div>
                        <span>KYC</span>
                    </div>
                    <div className={`step-line ${currentStep >= 3 || isBankComplete ? 'active' : ''}`}></div>
                    <div
                        className={`step ${currentStep === 3 ? 'active' : ''} ${isBankComplete ? 'completed' : ''}`}
                        onClick={() => handleStepClick(3)}
                    >
                        <div className="step-circle">{isBankComplete ? '✓' : '3'}</div>
                        <span>Banking</span>
                    </div>
                </div>

                <div className="modal-body">
                    {/* Step 1: Personal Information */}
                    {currentStep === 1 && (
                        <div className="form-step">
                            <h3 className="step-title">
                                <User size={24} />
                                Personal Information
                            </h3>

                            <div className="personal-info-layout">
                                {/* Left Column: Profile Photo Upload */}
                                <div className="photo-upload-section">
                                    <div className="photo-upload-wrapper">
                                        <div className="photo-preview">
                                            {photoPreview ? (
                                                <img src={photoPreview} alt="Profile" />
                                            ) : (
                                                <div className="photo-placeholder">
                                                    <User size={56} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="upload-info">
                                            <label className="upload-btn">
                                                <Upload size={18} />
                                                Upload Photo
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handlePhotoChange}
                                                    style={{ display: 'none' }}
                                                />
                                            </label>
                                            <p className="upload-help-text">PNG, JPG up to 2MB (Optional)</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Personal Info Fields */}
                                <div className="personal-info-fields">
                                    <div className="form-group">
                                        <label className="form-label">FULL NAME *</label>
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
                                        <label className="form-label">EMAIL ADDRESS *</label>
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
                                        <label className="form-label">PHONE NUMBER *</label>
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
                            </div>
                        </div>
                    )}

                    {/* Step 2: KYC Details */}
                    {currentStep === 2 && (
                        <div className="form-step">
                            <h3 className="step-title">
                                <FileText size={24} />
                                KYC Details
                            </h3>
                            <p className="step-description">
                                These details are required for payment processing and verification
                            </p>

                            <div className="form-group">
                                <label className="form-label">PAN NUMBER *</label>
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
                                <label className="form-label">AADHAR NUMBER *</label>
                                <div className="input-group-with-btn">
                                    <input
                                        type="text"
                                        name="aadhar"
                                        className={`form-input ${errors.aadhar ? 'error' : ''}`}
                                        value={formData.aadhar}
                                        onChange={handleChange}
                                        placeholder="1234 5678 9012"
                                        maxLength="14"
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
                                {errors.aadhar && <span className="error-text">{errors.aadhar}</span>}
                            </div>

                            {otpSent && !isOtpVerified && (
                                <div className="form-group otp-verification-box">
                                    <label className="form-label">ENTER 6-DIGIT OTP *</label>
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
                                    <p className="otp-help-text">OTP has been sent to your registered mobile number.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Step 3: Bank Details */}
                    {currentStep === 3 && (
                        <div className="form-step">
                            <h3 className="step-title">
                                <CreditCard size={24} />
                                Bank Account Details
                            </h3>
                            <p className="step-description">
                                Your earnings will be transferred to this account
                            </p>

                            <div className="form-group">
                                <label className="form-label">ACCOUNT HOLDER NAME *</label>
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
                                <label className="form-label">BANK NAME *</label>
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
                                <label className="form-label">BANK ACCOUNT NUMBER *</label>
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
                                <label className="form-label">IFSC CODE *</label>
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
          max-width: 900px;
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
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: var(--space-xs);
          color: white;
        }

        .modal-header p {
          color: var(--color-text-secondary);
          font-size: 1.1rem;
        }

        .progress-steps {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-2xl) var(--space-xl);
          background: rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-sm);
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          z-index: 2;
        }

        .step:hover {
          transform: translateY(-2px);
        }

        .step-circle {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #374151;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.1rem;
          color: #9ca3af;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          border: 2px solid transparent;
        }

        .step.active .step-circle {
          background: #d946ef; /* Pink/Purple from screenshot */
          color: white;
          box-shadow: 0 0 20px rgba(217, 70, 239, 0.4);
        }

        .step.completed .step-circle {
          background: #10b981; /* Green from screenshot */
          color: white;
          box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
        }

        .step span {
          font-size: 0.95rem;
          font-weight: 600;
          color: #6b7280;
          transition: all 0.3s;
        }

        .step.active span, .step.completed span {
          color: white;
        }

        .step-line {
          width: 80px;
          height: 3px;
          background: #374151;
          margin: 0 var(--space-md);
          transform: translateY(-12px);
          transition: all 0.4s;
          border-radius: 2px;
        }

        .step-line.active {
          background: #d946ef;
        }

        .modal-body {
          padding: var(--space-2xl);
        }

        .form-label {
          font-size: 0.85rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          color: #9ca3af;
          margin-bottom: var(--space-sm);
          display: block;
        }

        .form-input {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 14px 18px;
          color: white;
          font-size: 1.05rem;
          transition: all 0.3s;
        }

        .form-input:focus {
          border-color: #d946ef;
          background: rgba(255, 255, 255, 0.05);
          box-shadow: 0 0 0 4px rgba(217, 70, 239, 0.1);
        }

        .step-title {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: var(--space-sm);
          color: white;
        }

        .step-description {
          color: #9ca3af;
          font-size: 1.05rem;
          margin-bottom: var(--space-2xl);
        }

        .personal-info-layout {
          display: flex;
          gap: var(--space-2xl);
          align-items: flex-start;
        }

        .personal-info-fields {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
        }

        .photo-upload-section {
          padding: var(--space-2xl);
          background: linear-gradient(135deg, rgba(217, 70, 239, 0.05) 0%, rgba(124, 58, 237, 0.05) 100%);
          border: 1px solid rgba(217, 70, 239, 0.2);
          border-radius: 16px;
          transition: all 0.3s;
          min-width: 280px;
        }

        .photo-upload-section:hover {
          border-color: rgba(217, 70, 239, 0.4);
          box-shadow: 0 8px 20px rgba(217, 70, 239, 0.1);
        }

        .photo-upload-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-xl);
        }

        .photo-preview {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          overflow: hidden;
          background: transparent;
          border: 3px solid rgba(217, 70, 239, 0.3);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05);
          transition: all 0.3s;
        }

        .photo-preview:hover {
          border-color: rgba(217, 70, 239, 0.6);
          transform: scale(1.05);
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
          color: #6b7280;
        }

        .upload-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-sm);
        }

        .upload-btn {
          display: inline-flex;
          align-items: center;
          gap: var(--space-sm);
          padding: 12px 24px;
          background: rgba(217, 70, 239, 0.1);
          border: 2px solid #d946ef;
          border-radius: 10px;
          color: #d946ef;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.3s;
        }

        .upload-btn:hover {
          background: #d946ef;
          color: white;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(217, 70, 239, 0.3);
        }

        .upload-help-text {
          font-size: 0.85rem;
          color: #9ca3af;
          text-align: center;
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

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .modal-footer {
          padding: var(--space-xl) var(--space-2xl);
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
          background: rgba(255, 255, 255, 0.01);
        }

        .btn-primary {
          background: #d946ef;
          color: white;
          padding: 12px 28px;
          font-weight: 700;
          border-radius: 10px;
          transition: all 0.3s;
        }

        .btn-primary:hover {
          background: #c026d3;
          transform: translateY(-2px);
          box-shadow: 0 10px 20px -5px rgba(217, 70, 239, 0.4);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 768px) {
          .modal-overlay {
            padding: 0;
          }

          .profile-completion-modal {
            max-width: 100%;
            max-height: 100vh;
            border-radius: 0;
          }

          .modal-container {
            border-radius: 0;
          }

          .modal-header {
            padding: var(--space-lg);
          }

          .modal-header h2 {
            font-size: 1.5rem;
          }

          .modal-header p {
            font-size: 0.9rem;
          }

          .step-line {
            width: 40px;
          }

          .step span {
            font-size: 0.75rem;
          }

          .step-circle {
            width: 40px;
            height: 40px;
            font-size: 0.95rem;
          }

          .modal-body {
            padding: var(--space-lg);
          }

          .step-title {
            font-size: 1.25rem;
          }

          /* Stack personal info layout vertically on mobile */
          .personal-info-layout {
            flex-direction: column;
            gap: var(--space-lg);
          }

          .photo-upload-section {
            min-width: 100%;
          }

          .photo-upload-wrapper {
            flex-direction: row;
            justify-content: center;
          }

          .photo-preview {
            width: 100px;
            height: 100px;
          }

          .upload-info {
            align-items: flex-start;
          }

          .personal-info-fields {
            width: 100%;
          }

          /* Adjust form inputs for mobile */
          .form-input {
            font-size: 16px; /* Prevents zoom on iOS */
            padding: 12px 16px;
          }

          .form-label {
            font-size: 0.8rem;
          }

          /* Stack input groups vertically on very small screens */
          @media (max-width: 480px) {
            .input-group-with-btn {
              flex-direction: column;
            }

            .btn-otp-send, .btn-otp-verify {
              width: 100%;
              padding: 12px;
            }
          }

          .modal-footer {
            padding: var(--space-lg);
          }

          .btn-primary {
            width: 100%;
            padding: 14px 24px;
          }
        }
      `}</style>
        </div>
    );
};

export default ProfileCompletionModal;
