import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const ProfileGuard = ({ children }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Only check if user is artist
        if (user && user.role === 'artist') {
            // Check if essential profile data exists
            const hasPersonalInfo = Boolean(user.name && user.email && user.phone);
            const hasKYCInfo = Boolean(user.pan && user.aadhar);
            const hasBankInfo = Boolean(user.bankAccount && user.ifsc && user.bankName && user.accountHolderName);
            const hasOTPVerification = user.otpVerified === true || user.aadharVerified === true;

            // Profile is complete if all sections have data AND OTP is verified OR if explicitly marked as complete
            const isCompleted = (hasPersonalInfo && hasKYCInfo && hasBankInfo && hasOTPVerification) || user.profileCompleted === true;

            console.log('🔍 ProfileGuard Check:', {
                path: location.pathname,
                hasPersonalInfo,
                hasKYCInfo,
                hasBankInfo,
                hasOTPVerification,
                profileCompleted: user.profileCompleted,
                isCompleted,
                email: user.email
            });

            // If profile is not completed and not already on the profile page, redirect to profile
            if (!isCompleted && location.pathname !== '/artist/profile') {
                console.log('🚀 Redirecting to profile page - Profile incomplete');
                console.log('⚠️ Missing:', {
                    personalInfo: !hasPersonalInfo,
                    kycInfo: !hasKYCInfo,
                    bankInfo: !hasBankInfo,
                    otpVerification: !hasOTPVerification
                });
                navigate('/artist/profile', { replace: true });
            }
        }
    }, [user, location.pathname, navigate]);

    return children;
};

export default ProfileGuard;
