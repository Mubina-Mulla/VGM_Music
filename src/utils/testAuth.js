import { auth, database } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from 'firebase/database';

/**
 * Test Authentication Helper
 * Use this to create test users in Firebase Auth + Database
 */

export const createTestAdmin = async (email, password, name) => {
    try {
        console.log('🔨 Creating admin user in Firebase Auth...');

        // Step 1: Create user in Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        console.log('✅ Firebase Auth user created with UID:', user.uid);

        // Step 2: Create admin record in database (using UID)
        const adminRef = ref(database, `admin/${user.uid}`);
        const adminData = {
            uid: user.uid,
            email: email,
            name: name || 'Test Admin',
            role: 'admin',
            status: 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await set(adminRef, adminData);
        console.log('✅ Admin record created in database at admin/' + user.uid);

        return { success: true, user: adminData };
    } catch (error) {
        console.error('❌ Error creating admin:', error);
        return { success: false, error: error.message, code: error.code };
    }
};

export const createTestArtist = async (email, password, name) => {
    try {
        console.log('🔨 Creating artist user in Firebase Auth...');

        // Step 1: Create user in Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        console.log('✅ Firebase Auth user created with UID:', user.uid);

        // Step 2: Create artist record in database (using sanitized email)
        const sanitizedEmail = email.replace(/\./g, '_');
        const artistRef = ref(database, `artist/${sanitizedEmail}`);
        const artistData = {
            uid: user.uid,
            email: email,
            name: name || 'Test Artist',
            role: 'artist',
            status: 'pending',
            profileCompleted: false,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        await set(artistRef, artistData);
        console.log('✅ Artist record created in database at artist/' + sanitizedEmail);

        return { success: true, user: artistData };
    } catch (error) {
        console.error('❌ Error creating artist:', error);
        return { success: false, error: error.message, code: error.code };
    }
};

// Example usage in console:
// import { createTestAdmin, createTestArtist } from './utils/testAuth';
// createTestAdmin('admin@test.com', 'admin123', 'Super Admin');
// createTestArtist('artist@test.com', 'artist123', 'Test Artist');
