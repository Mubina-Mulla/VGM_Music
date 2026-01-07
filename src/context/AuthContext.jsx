import { createContext, useContext, useState, useEffect } from 'react';

// 🔥 Firebase Imports
// 🔥 Firebase Imports
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { database, auth } from "../firebase"; // ✅ Import 'auth' from firebase.js
import { ref, get, update, set } from "firebase/database";

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    // Use sessionStorage for tab-specific sessions (allows multiple users in different tabs)
    useEffect(() => {
        console.log('🔄 AuthContext: Checking sessionStorage for user...');
        const storedUser = sessionStorage.getItem('loksetu_user');

        if (storedUser) {
            try {
                const userData = JSON.parse(storedUser);
                console.log('✅ User found in sessionStorage:', userData.email, userData.role);
                setUser(userData);
                setIsAuthenticated(true);
            } catch (error) {
                console.error('❌ Error parsing stored user:', error);
                sessionStorage.removeItem('loksetu_user');
            }
        } else {
            console.log('⚠️ No user in sessionStorage');
        }

        setLoading(false);
        console.log('✅ Loading complete');
    }, []);

    // Helper function to fetch user data from Firebase
    const refreshUserData = async (firebaseUser) => {
        try {
            // Check admin
            const adminRef = ref(database, `admin/${firebaseUser.uid}`);
            const adminSnap = await get(adminRef);

            if (adminSnap.exists()) {
                const userData = { ...adminSnap.val(), uid: firebaseUser.uid, email: firebaseUser.email, role: 'admin' };
                setUser(userData);
                setIsAuthenticated(true);
                localStorage.setItem('loksetu_user', JSON.stringify(userData));
                return;
            }

            // Check artist - using UID instead of email
            console.log('🔍 [refreshUserData] Checking artist at: artist/' + firebaseUser.uid);
            const artistRef = ref(database, `artist/${firebaseUser.uid}`);
            const artistSnap = await get(artistRef);

            if (artistSnap.exists()) {
                const userData = { ...artistSnap.val(), uid: firebaseUser.uid, email: firebaseUser.email, role: 'artist' };
                setUser(userData);
                setIsAuthenticated(true);
                localStorage.setItem('loksetu_user', JSON.stringify(userData));
                return;
            }

            // No data found - logout
            console.error('❌ No user data found in database');
            await auth.signOut();
        } catch (error) {
            console.error('❌ Error refreshing user data:', error);
        }
    };

    // ✅ UPDATED LOGIN FUNCTION
    const login = async (email, password) => {
        try {
            console.log('🔐 [AuthContext] Login attempt with email:', email);

            // ⭐ STATIC ADMIN LOGIN CHECK
            if (email.trim() === 'jadhavvijay9865@gmail.com' && password === 'Vijay@2504') {
                console.log('👑 [AuthContext] Static admin login detected');

                const staticAdmin = {
                    uid: 'static-admin-vijay',
                    email: 'jadhavvijay9865@gmail.com',
                    name: 'Vijay Admin',
                    role: 'admin',
                    isStaticAdmin: true
                };

                console.log('✅ [AuthContext] Static admin logged in:', staticAdmin);

                setUser(staticAdmin);
                setIsAuthenticated(true);
                sessionStorage.setItem("loksetu_user", JSON.stringify(staticAdmin));

                return { success: true, user: staticAdmin };
            }

            // 🔥 Firebase Authentication
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const fbUser = userCredential.user;

            console.log('✅ [AuthContext] Firebase Auth successful');
            console.log('👤 [AuthContext] Firebase UID:', fbUser.uid);
            console.log('📧 [AuthContext] Firebase Email:', fbUser.email);

            // 🔍 Check Admin Role - using UID
            console.log('🔍 [AuthContext] Checking admin database at: admin/' + fbUser.uid);
            const adminRef = ref(database, "admin/" + fbUser.uid);
            const adminSnap = await get(adminRef);
            console.log('📊 [AuthContext] Admin snapshot exists?:', adminSnap.exists());

            if (adminSnap.exists()) {
                const adminData = adminSnap.val();
                console.log('✅ [AuthContext] Admin data found:', adminData);

                const finalUser = {
                    ...adminData,
                    uid: fbUser.uid,
                    email: fbUser.email,
                    role: "admin"
                };

                console.log('👑 [AuthContext] Logging in as ADMIN');
                console.log('👤 [AuthContext] Final user object:', finalUser);

                setUser(finalUser);
                setIsAuthenticated(true);
                sessionStorage.setItem("loksetu_user", JSON.stringify(finalUser));

                return { success: true, user: finalUser };
            }

            // 🔍 Check Artist Role - using UID instead of email
            console.log('🔍 [AuthContext] Checking artist database at: artist/' + fbUser.uid);
            const artistRef = ref(database, "artist/" + fbUser.uid);
            const artistSnap = await get(artistRef);
            console.log('📊 [AuthContext] Artist snapshot exists?:', artistSnap.exists());

            if (artistSnap.exists()) {
                const artistData = artistSnap.val();
                console.log('✅ [AuthContext] Artist data found:', artistData);

                // 🚫 Check if artist is deactivated
                if (artistData.status === 'deactive' || artistData.isBlocked === true) {
                    console.error('🚫 [AuthContext] Artist account is DEACTIVATED');
                    await signOut(auth);
                    return {
                        success: false,
                        message: "Your account has been deactivated by the administrator. Please contact support for assistance."
                    };
                }

                // Normalize role to lowercase for comparison
                const userRole = (artistData.role || 'artist').toLowerCase();
                console.log('🎭 [AuthContext] Normalized role:', userRole);

                // Check if profile is complete
                const hasPersonalInfo = Boolean(artistData.name && artistData.email && artistData.phone);
                const hasKYCInfo = Boolean(artistData.pan && artistData.aadhar);
                const hasBankInfo = Boolean(artistData.bankAccount && artistData.ifsc && artistData.bankName && artistData.accountHolderName);
                const isProfileComplete = (hasPersonalInfo && hasKYCInfo && hasBankInfo) || artistData.profileCompleted === true;

                const finalUser = {
                    ...artistData,
                    uid: fbUser.uid,
                    email: fbUser.email,
                    role: userRole === 'admin' ? 'admin' : 'artist', // normalize to lowercase
                    profileCompleted: isProfileComplete
                };

                console.log('🎨 [AuthContext] Logging in as ARTIST');
                console.log('👤 [AuthContext] Final user object:', finalUser);
                console.log('✅ [AuthContext] Profile completed?:', finalUser.profileCompleted);

                setUser(finalUser);
                setIsAuthenticated(true);
                sessionStorage.setItem("loksetu_user", JSON.stringify(finalUser));

                return { success: true, user: finalUser };
            }

            // If artist data doesn't exist, create minimal profile
            console.log('⚠️ [AuthContext] No artist data found, creating minimal profile');
            const minimalUser = {
                uid: fbUser.uid,
                email: fbUser.email,
                role: 'artist',
                profileCompleted: false,
                name: '',
                phone: '',
                pan: '',
                aadhar: '',
                bankAccount: '',
                ifsc: '',
                bankName: '',
                accountHolderName: ''
            };

            // Save minimal profile to database using UID
            const newArtistRef = ref(database, "artist/" + fbUser.uid);
            await set(newArtistRef, {
                ...minimalUser,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });

            setUser(minimalUser);
            setIsAuthenticated(true);
            sessionStorage.setItem("loksetu_user", JSON.stringify(minimalUser));

            console.log('✅ [AuthContext] Created minimal artist profile');
            return { success: true, user: minimalUser };

            // 🔍 Check Normal User Role (fallback for old users)
            console.log('🔍 [AuthContext] Checking users database at: users/' + fbUser.uid);
            const userRef = ref(database, "users/" + fbUser.uid);
            const userSnap = await get(userRef);
            console.log('📊 [AuthContext] Users snapshot exists?:', userSnap.exists());

            if (userSnap.exists()) {
                const userData = userSnap.val();
                console.log('✅ [AuthContext] User data found (fallback):', userData);

                // Normalize role to lowercase
                const userRole = (userData.role || 'artist').toLowerCase();

                const finalUser = {
                    ...userData,
                    uid: fbUser.uid,
                    email: fbUser.email,
                    role: userRole === 'admin' ? 'admin' : 'artist',
                    profileCompleted: userData.profileCompleted !== undefined ? userData.profileCompleted : false
                };

                console.log('👤 [AuthContext] Logging in as USER (fallback)');
                console.log('👤 [AuthContext] Final user object:', finalUser);

                setUser(finalUser);
                setIsAuthenticated(true);
                sessionStorage.setItem("loksetu_user", JSON.stringify(finalUser));

                return { success: true, user: finalUser };
            }

            // No role found in database
            console.error('❌ [AuthContext] No role found in database');
            console.error('📍 [AuthContext] Checked paths:');
            console.error('   - admin/' + fbUser.uid);
            console.error('   - artist/' + fbUser.email.replace(/\./g, '_'));
            console.error('   - users/' + fbUser.uid);

            await signOut(auth); // Logout user
            return {
                success: false,
                message: "Your account is not registered in our system. Please contact admin for access."
            };


        } catch (error) {
            console.error("Login Error:", error);

            let errorMessage = error.message;
            if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
                errorMessage = "Invalid email or password. Please check your credentials.";
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = "Invalid email format.";
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = "Too many failed attempts. Please try again later.";
            }

            return { success: false, message: errorMessage };
        }
    };

    // ❗ Registration is unchanged (you asked not to touch it)
    const register = (userData) => {
        const newUser = {
            id: Date.now(),
            ...userData,
            role: 'artist',
            verified: false,
            status: 'pending',
            registeredDate: new Date().toISOString().split('T')[0]
        };

        const pendingUsers = JSON.parse(localStorage.getItem('loksetu_pending_users') || '[]');
        pendingUsers.push(newUser);
        localStorage.setItem('loksetu_pending_users', JSON.stringify(pendingUsers));

        const { password, ...userWithoutPassword } = newUser;
        setUser(userWithoutPassword);
        setIsAuthenticated(true);
        localStorage.setItem('loksetu_user', JSON.stringify(userWithoutPassword));

        return { success: true, user: userWithoutPassword };
    };

    const logout = async () => {
        try {
            // Don't sign out from Firebase (allows other tabs to stay logged in)
            // await signOut(auth);
            setUser(null);
            setIsAuthenticated(false);
            sessionStorage.removeItem('loksetu_user');
            console.log('✅ Logged out from this tab only');
        } catch (error) {
            console.error("Logout Error:", error);
        }
    };

    const updateProfile = async (updates) => {
        const updatedUser = { ...user, ...updates };
        setUser(updatedUser);
        sessionStorage.setItem('loksetu_user', JSON.stringify(updatedUser));

        // Update in Firebase
        try {
            if (user?.uid) {
                const role = user.role || 'artist';

                let userPath;
                if (role === 'admin') {
                    // Admin: stored at admin/{uid}
                    userPath = `admin/${user.uid}`;
                } else if (role === 'artist') {
                    // Artist: stored at artist/{uid}
                    userPath = `artist/${user.uid}`;
                } else {
                    // Fallback for old users
                    userPath = `users/${user.uid}`;
                }

                const userRef = ref(database, userPath);
                await update(userRef, {
                    ...updates,
                    updatedAt: new Date().toISOString()
                });
                console.log(`✅ Profile updated in Firebase at ${userPath}`);
            }
        } catch (error) {
            console.error("❌ Error updating profile in Firebase:", error);
        }

        if (updatedUser.email) {
            localStorage.setItem(`loksetu_profile_${updatedUser.email}`, JSON.stringify(updates));
        }
    };

    const value = {
        user,
        isAuthenticated,
        loading,
        login,
        register,
        logout,
        updateProfile
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
