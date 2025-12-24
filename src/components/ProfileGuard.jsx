import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import ProfileCompletionModal from './ProfileCompletionModal';

const ProfileGuard = ({ children }) => {
    const { user, updateProfile } = useAuth();
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        // Only show modal if user is artist AND profile is not completed
        if (user && user.role === 'artist') {
            // Check if essential profile data exists
            const hasPersonalInfo = user.name && user.email && user.phone;
            const hasKYCInfo = user.pan && user.aadhar;
            const hasBankInfo = user.bankAccount && user.ifsc && user.bankName && user.accountHolderName;

            // Profile is complete if all sections have data OR if explicitly marked as complete
            const isCompleted = (hasPersonalInfo && hasKYCInfo && hasBankInfo) || user.profileCompleted === true;

            console.log('🔍 ProfileGuard Check:', {
                email: user.email,
                hasPersonalInfo,
                hasKYCInfo,
                hasBankInfo,
                profileCompleted: user.profileCompleted,
                isCompleted,
                willShowModal: !isCompleted
            });

            if (!isCompleted) {
                setShowModal(true);
            } else {
                setShowModal(false);
            }
        } else {
            setShowModal(false);
        }
    }, [user]);

    const handleProfileComplete = async (profileData) => {
        console.log('✅ Profile completion handler called', {
            profileCompleted: profileData.profileCompleted
        });
        await updateProfile(profileData);
        setShowModal(false);
        console.log('✅ Modal closed, profile updated');
    };

    if (showModal) {
        return (
            <ProfileCompletionModal
                user={user}
                onComplete={handleProfileComplete}
            />
        );
    }

    return children;
};

export default ProfileGuard;
