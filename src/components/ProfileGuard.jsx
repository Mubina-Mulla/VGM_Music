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
            const hasPersonalInfo = user.name && user.email && user.phone;
            const hasKYCInfo = user.pan && user.aadhar;
            const hasBankInfo = user.bankAccount && user.ifsc && user.bankName && user.accountHolderName;
            const hasOTPVerification = user.otpVerified === true || user.aadharVerified === true;

            // Profile is complete if all sections have data AND OTP is verified OR if explicitly marked as complete
            const isCompleted = (hasPersonalInfo && hasKYCInfo && hasBankInfo && hasOTPVerification) || user.profileCompleted === true;

            console.log('🔍 ProfileGuard Check:', {
                path: location.pathname,
                isCompleted,
                email: user.email
            });

            // If not completed and not already on the profile page, redirect to profile
            if (!isCompleted && location.pathname !== '/artist/profile') {
                console.log('🚀 Redirecting to profile page for completion');
                navigate('/artist/profile', { replace: true });
            }
        }
    }, [user, location.pathname, navigate]);

    return children;
};

export default ProfileGuard;
