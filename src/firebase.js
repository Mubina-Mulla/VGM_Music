// Import Firebase core
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase, ref, set, get, update } from "firebase/database";

// IMPORT AUTH 🔥
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAwIA8VVkaL8ETaysHDpwyEBRwgaOSeYuM",
  authDomain: "vgmmusicproject2.firebaseapp.com",
  databaseURL: "https://vgmmusicproject2-default-rtdb.firebaseio.com",
  projectId: "vgmmusicproject2",
  storageBucket: "vgmmusicproject2.firebasestorage.app",
  messagingSenderId: "360524745182",
  appId: "1:360524745182:web:10007fa173b281b2fd354f",
  measurementId: "G-43ZVQJSPM8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Realtime Database
const database = getDatabase(app);
const storage = getStorage(app);

// Initialize AUTH (MANDATORY FOR LOGIN)
export const auth = getAuth(app);  // ✅ Now auth is exported

// ============================================
// USER MANAGEMENT FUNCTIONS (unchanged)
// ============================================

export const registerUser = async (userData) => {
  try {
    const userId = userData.email.replace(/\./g, '_').replace(/@/g, '_at_');
    const userRef = ref(database, `users/${userId}`);

    const newUser = {
      ...userData,
      role: 'artist',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active',
      profileCompleted: false
    };

    await set(userRef, newUser);
    return { success: true, user: newUser };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const registerAdmin = async (adminData) => {
  try {
    const adminId = adminData.email.replace(/\./g, '_').replace(/@/g, '_at_');
    const adminRef = ref(database, `admin/${adminId}`);

    const newAdmin = {
      ...adminData,
      role: 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active'
    };

    await set(adminRef, newAdmin);
    return { success: true, admin: newAdmin };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const loginUser = async (email, password) => {
  try {
    const userId = email.replace(/\./g, '_').replace(/@/g, '_at_');

    const userRef = ref(database, `users/${userId}`);
    const userSnapshot = await get(userRef);

    if (userSnapshot.exists()) {
      const userData = userSnapshot.val();
      if (userData.password === password) {
        return { success: true, user: userData, role: 'artist' };
      }
    }

    const adminRef = ref(database, `admin/${userId}`);
    const adminSnapshot = await get(adminRef);

    if (adminSnapshot.exists()) {
      const adminData = adminSnapshot.val();
      if (adminData.password === password) {
        return { success: true, user: adminData, role: 'admin' };
      }
    }

    return { success: false, error: "Invalid email or password" };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updateUserData = async (email, updates) => {
  try {
    const userId = email.replace(/\./g, '_').replace(/@/g, '_at_');
    const userRef = ref(database, `users/${userId}`);

    const updateData = {
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await update(userRef, updateData);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getAdminByEmail = async (email) => {
  try {
    const adminId = email.replace(/\./g, '_').replace(/@/g, '_at_');
    const adminRef = ref(database, `admin/${adminId}`);
    const snapshot = await get(adminRef);

    if (snapshot.exists()) {
      return { success: true, admin: snapshot.val() };
    }

    return { success: false, error: "Admin not found" };
  } catch (error) {
    return { success: false, error: error.message };
  }
};


export { app, analytics, database, storage };
