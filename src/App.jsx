import { useState, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Context
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import ProfileGuard from './components/ProfileGuard';

// Pages
import LoginPage from './pages/LoginPage';
import ArtistDashboard from './pages/artist/ArtistDashboard';
import UploadSong from './pages/artist/UploadSong';
import MySongs from './pages/artist/MySongs';
import Earnings from './pages/artist/Earnings';
import Claims from './pages/artist/Claims';
import Profile from './pages/artist/Profile';
import CMSChannels from './pages/artist/CMSChannels';
import Agreements from './pages/artist/Agreements';
import Premium from './pages/artist/Premium';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserApprovals from './pages/admin/UserApprovals';
import SongApprovals from './pages/admin/SongApprovals';
import ClaimsManagement from './pages/admin/ClaimsManagement';
import CMSManagement from './pages/admin/CMSManagement';
import RevenueManagement from './pages/admin/RevenueManagement';
import ContentManagement from './pages/admin/ContentManagement';
import MasterData from './pages/admin/MasterData';
import PaymentRequests from './pages/admin/PaymentRequests';
import PaymentMigration from './pages/admin/PaymentMigration';
import Reports from './pages/admin/Reports';
import AgreementManagement from './pages/admin/AgreementManagement';
import RazorpayPayments from './pages/admin/RazorpayPayments';

import IndexPage from './landingpages/pages/Web/IndexPage';
import NavbarPage from './landingpages/pages/Web/NavbarPage';
import ServicePage from './landingpages/pages/Web/ServicePage';
import DigitalMarketingPage from './landingpages/pages/Web/DigitalMarketingPage';
import DistributionPlatformPage from './landingpages/pages/Web/DistributionPlatformPage';
import ContactPage from './landingpages/pages/Web/ContactPage';
import AboutPage from './landingpages/pages/Web/AboutPage';
import TermsOfServicePage from './landingpages/pages/Web/TermsOfServicePage';
import PrivacyPolicyPage from './landingpages/pages/Web/PrivacyPolicyPage';
import RefundPolicyPage from './landingpages/pages/Web/RefundPolicyPage';
import CookiePolicyPage from './landingpages/pages/Web/CookiePolicyPage';
import DisclaimerPage from './landingpages/pages/Web/DisclaimerPage';
import SetupDemo from './pages/SetupDemo';
import DatabaseMigration from './pages/DatabaseMigration';
import TestUserSetup from './pages/TestUserSetup';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, isAuthenticated, loading } = useAuth();

    console.log('🛡️ ProtectedRoute Check:', {
        loading,
        isAuthenticated,
        userRole: user?.role,
        allowedRoles
    });

    // Wait for auth to finish loading
    if (loading) {
        console.log('⏳ ProtectedRoute: Still loading auth state...');
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '100vh',
                background: 'linear-gradient(135deg, #1a0b2e 0%, #16213e 100%)',
                color: '#fff'
            }}>
                <div>Loading...</div>
            </div>
        );
    }

    if (!isAuthenticated) {
        console.log('❌ ProtectedRoute: Not authenticated, redirecting to login');
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        console.log('❌ ProtectedRoute: Role not allowed, redirecting to home');
        return <Navigate to="/" replace />;
    }

    console.log('✅ ProtectedRoute: Access granted');
    return children;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Routes>
                    <Route path="/" element={<IndexPage />} />
                    <Route path="/navbar" element={<NavbarPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/services" element={<ServicePage />} />
                    <Route path="/service/music" element={<ServicePage />} />
                    <Route path="/service/digital-marketing" element={<DigitalMarketingPage />} />
                    <Route path="/distribution-platform" element={<DistributionPlatformPage />} />
                    <Route path="/contact-us" element={<ContactPage />} />
                    <Route path="/terms-of-service" element={<TermsOfServicePage />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/refund-policy" element={<RefundPolicyPage />} />
                    <Route path="/cookie-policy" element={<CookiePolicyPage />} />
                    <Route path="/disclaimer" element={<DisclaimerPage />} />

                    {/* Public Routes */}
                    <Route path="/setup-demo" element={<SetupDemo />} />
                    <Route path="/database-migration" element={<DatabaseMigration />} />
                    <Route path="/test-users" element={<TestUserSetup />} />
                    <Route path="/login" element={<LoginPage />} />

                    {/* Artist Routes */}
                    <Route path="/artist" element={<Navigate to="/artist/dashboard" replace />} />
                    <Route
                        path="/artist/dashboard"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <ArtistDashboard />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/upload"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <UploadSong />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/songs"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <MySongs />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/earnings"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <Earnings />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/claims"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <Claims />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/profile"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <Profile />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/cms"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <CMSChannels />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/agreements"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <Agreements />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/artist/premium"
                        element={
                            <ProtectedRoute allowedRoles={['artist']}>
                                <ProfileGuard>
                                    <Premium />
                                </ProfileGuard>
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Routes */}
                    <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                    <Route
                        path="/admin/dashboard"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <UserApprovals />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/songs"
                        element={
                            <ProtectedRoute allowedRoles={['admin', 'content_moderator']}>
                                <SongApprovals />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/claims"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <ClaimsManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/cms"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <CMSManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/revenue"
                        element={
                            <ProtectedRoute allowedRoles={['admin', 'finance_manager']}>
                                <RevenueManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/content"
                        element={
                            <ProtectedRoute allowedRoles={['admin', 'content_moderator']}>
                                <ContentManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/payments"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <PaymentRequests />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/master-data"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <MasterData />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/payment-migration"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <PaymentMigration />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/agreements"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <AgreementManagement />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/reports"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <Reports />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/razorpay-payments"
                        element={
                            <ProtectedRoute allowedRoles={['admin']}>
                                <RazorpayPayments />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
