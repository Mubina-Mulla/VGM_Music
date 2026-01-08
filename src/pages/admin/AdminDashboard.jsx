import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Eye, CheckCircle, XCircle, Clock, ArrowLeft, Mail, Edit, Trash2, UserPlus, Search, Music, Play, DollarSign, Download, UserX } from 'lucide-react';
import { database, auth, storage } from '../../firebase';
import { ref, get, set, remove, onValue, update } from 'firebase/database';
import { ref as storageRef, listAll, getDownloadURL } from 'firebase/storage';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, deleteUser, signOut } from 'firebase/auth';

const AdminDashboard = () => {
  const [activeCard, setActiveCard] = useState(null);
  const [pendingSongs, setPendingSongs] = useState([]);
  const [acceptedSongs, setAcceptedSongs] = useState([]);
  const [rejectedSongs, setRejectedSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [inquiryFilter, setInquiryFilter] = useState('pending'); // 'pending', 'completed'
  const [inquirySearch, setInquirySearch] = useState(''); // search term

  // Modal states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState({ name: '', email: '', password: '' });
  const [isEditMode, setIsEditMode] = useState(false);
  const [editableData, setEditableData] = useState({ fullName: '', email: '', phone: '', message: '', password: '' });
  const [assignFormData, setAssignFormData] = useState({ email: '', password: '' });
  const [currentInquiry, setCurrentInquiry] = useState(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState('success'); // 'success', 'error', 'warning'
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [inquiryToDelete, setInquiryToDelete] = useState(null);
  const [showSongDetailsModal, setShowSongDetailsModal] = useState(false);
  const [selectedSongDetails, setSelectedSongDetails] = useState(null);
  const [currentAudio, setCurrentAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // Load songs from localStorage and inquiries from Firebase
  useEffect(() => {
    // Load inquiries in real-time from Firebase
    const inquiriesRef = ref(database, 'inquiryCall');
    const unsubscribeInquiries = onValue(inquiriesRef, async (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();

        // Process inquiries and fetch artist status for completed ones
        const inquiriesArray = await Promise.all(
          Object.keys(data).map(async (key) => {
            const inquiry = {
              id: key,
              ...data[key]
            };

            // If inquiry is completed, fetch the artist's actual status
            if (inquiry.status === 'completed' && inquiry.artistUid) {
              try {
                const artistRef = ref(database, `artist/${inquiry.artistUid}`);
                const artistSnapshot = await get(artistRef);

                if (artistSnapshot.exists()) {
                  const artistData = artistSnapshot.val();
                  // Only sync the isBlocked flag from artist data
                  // Keep inquiry status as 'completed' always
                  inquiry.isBlocked = artistData.isBlocked || false;
                }
              } catch (error) {
                console.error('Error fetching artist status for UID:', inquiry.artistUid, error);
              }
            }

            return inquiry;
          })
        );

        setInquiries(inquiriesArray);
      } else {
        setInquiries([]);
      }
    });

    // Load songs in real-time from Firebase
    const songsRef = ref(database, 'songs');
    const unsubscribeSongs = onValue(songsRef, (snapshot) => {
      if (snapshot.exists()) {
        const songsData = snapshot.val();
        const songsArray = Object.keys(songsData).map(key => ({
          id: key,
          ...songsData[key]
        }));

        const pending = songsArray.filter(song => song.status === 'pending' || !song.status);
        const accepted = songsArray.filter(song => song.status === 'approved');
        const rejected = songsArray.filter(song => song.status === 'rejected');

        setPendingSongs(pending);
        setAcceptedSongs(accepted);
        setRejectedSongs(rejected);
      } else {
        setPendingSongs([]);
        setAcceptedSongs([]);
        setRejectedSongs([]);
      }
    });

    return () => {
      unsubscribeInquiries();
      unsubscribeSongs();
    };
  }, []);

  // Show notification function
  const showNotif = (message, type = 'success') => {
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const loadSongs = async () => {
    try {
      console.log('🔍 Loading songs from Firebase...');
      const songsRef = ref(database, 'songs');
      const snapshot = await get(songsRef);

      if (snapshot.exists()) {
        const songsData = snapshot.val();
        const songsArray = Object.keys(songsData).map(key => ({
          id: key,
          ...songsData[key]
        }));

        console.log('🎵 Songs fetched:', songsArray.length);

        const pending = songsArray.filter(song => song.status === 'pending');
        const accepted = songsArray.filter(song => song.status === 'approved');
        const rejected = songsArray.filter(song => song.status === 'rejected');

        setPendingSongs(pending);
        setAcceptedSongs(accepted);
        setRejectedSongs(rejected);
      } else {
        setPendingSongs([]);
        setAcceptedSongs([]);
        setRejectedSongs([]);
      }
    } catch (error) {
      console.error('❌ Error loading songs:', error);
      setPendingSongs([]);
      setAcceptedSongs([]);
      setRejectedSongs([]);
    }
  };

  const loadInquiries = async () => {
    try {
      console.log('🔍 Loading inquiries from Firebase...');
      const inquiriesRef = ref(database, 'inquiryCall');
      console.log('📍 Firebase reference created for inquiryCall node:', inquiriesRef);

      const snapshot = await get(inquiriesRef);
      console.log('📸 Snapshot received:', snapshot);
      console.log('✅ Snapshot exists?', snapshot.exists());

      if (snapshot.exists()) {
        const data = snapshot.val();
        console.log('📦 Raw data from Firebase:', data);

        // Process inquiries and fetch artist status for completed ones
        const inquiriesArray = await Promise.all(
          Object.keys(data).map(async (key) => {
            const inquiry = {
              id: key,
              ...data[key]
            };

            // If inquiry is completed, fetch the artist's actual status
            if (inquiry.status === 'completed' && inquiry.artistUid) {
              try {
                const artistRef = ref(database, `artist/${inquiry.artistUid}`);
                const artistSnapshot = await get(artistRef);

                if (artistSnapshot.exists()) {
                  const artistData = artistSnapshot.val();
                  // Only sync the isBlocked flag from artist data
                  // Keep inquiry status as 'completed' always
                  inquiry.isBlocked = artistData.isBlocked || false;
                }
              } catch (error) {
                console.error('Error fetching artist status for UID:', inquiry.artistUid, error);
              }
            }

            return inquiry;
          })
        );
        console.log('📋 Processed inquiries array:', inquiriesArray);
        console.log('🔢 Number of inquiries:', inquiriesArray.length);

        setInquiries(inquiriesArray);
      } else {
        console.log('⚠️ No data found in inquiryCall node');
        setInquiries([]);
      }
    } catch (error) {
      console.error('❌ Error loading inquiries:', error);
      console.error('Error details:', error.message);
      console.error('Error code:', error.code);
      setInquiries([]);
    }
  };

  const stats = {
    pendingApprovals: pendingSongs.length,
    acceptedSongs: acceptedSongs.length,
    rejectedSongs: rejectedSongs.length,
    inquiries: inquiries.length
  };

  const handleCardClick = (cardName) => {
    setActiveCard(activeCard === cardName ? null : cardName);
    setSelectedSong(null);
  };

  const handleSongClick = (song) => {
    setSelectedSong(song);
  };

  const handleApproveSong = async (song) => {
    try {
      const songRef = ref(database, `songs/${song.id}`);
      await set(songRef, {
        ...song,
        status: 'approved',
        approvedDate: new Date().toISOString().split('T')[0],
        approvedBy: 'admin'
      });

      await loadSongs();
      setSelectedSong(null);
      showNotif('✅ Song approved successfully!', 'success');
    } catch (error) {
      console.error('Error approving song:', error);
      showNotif('❌ Error approving song', 'error');
    }
  };

  const handleRejectSong = async (song) => {
    const reason = prompt('Please enter rejection reason:');
    if (!reason || !reason.trim()) {
      showNotif('⚠️ Rejection reason is required', 'error');
      return;
    }

    try {
      const songRef = ref(database, `songs/${song.id}`);
      await set(songRef, {
        ...song,
        status: 'rejected',
        rejectionReason: reason,
        rejectedDate: new Date().toISOString().split('T')[0],
        rejectedBy: 'admin'
      });

      await loadSongs();
      setSelectedSong(null);
      showNotif('✅ Song rejected successfully!', 'success');
    } catch (error) {
      console.error('Error rejecting song:', error);
      showNotif('❌ Error rejecting song', 'error');
    }
  };

  const handleInquiryClick = (inquiry) => {
    setSelectedInquiry(inquiry);
  };

  const handleAssignPassword = (inquiry) => {
    setCurrentInquiry(inquiry);
    setAssignFormData({ email: inquiry.email, password: '' });
    setShowPasswordForm(false);
    setShowAssignModal(true);
  };

  const submitAssignPassword = async () => {
    if (!assignFormData.password || !assignFormData.password.trim()) {
      alert('Password is required');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!currentInquiry.email || !emailRegex.test(currentInquiry.email)) {
      alert(`Invalid email format: ${currentInquiry.email}\n\nPlease ensure the inquiry has a valid email address before creating an account.`);
      return;
    }

    if (assignFormData.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    try {
      console.log('Creating artist account with email:', currentInquiry.email);

      // Create Firebase Authentication account
      const userCredential = await createUserWithEmailAndPassword(auth, currentInquiry.email.trim(), assignFormData.password);
      const user = userCredential.user;

      console.log('Firebase Auth account created with UID:', user.uid);

      // Create artist entry in Realtime Database using UID
      const artistRef = ref(database, `artist/${user.uid}`);
      const artistData = {
        uid: user.uid,
        email: currentInquiry.email.trim(),
        name: currentInquiry.fullName || currentInquiry.email.split('@')[0],
        phone: currentInquiry.phone || '',
        role: 'artist',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active',
        profileCompleted: false,
        assignedFrom: 'inquiry',
        inquiryMessage: currentInquiry.message || '',
        password: assignFormData.password,
        profile: {
          displayName: currentInquiry.fullName || '',
          bio: '',
          avatar: '',
          genres: [],
          socialLinks: {
            facebook: '',
            instagram: '',
            twitter: '',
            youtube: ''
          }
        },
        stats: {
          totalSongs: 0,
          totalStreams: 0,
          totalRevenue: 0
        }
      };

      await set(artistRef, artistData);
      console.log('Artist data saved to database by UID:', artistData);

      // Sign out the newly created artist to restore admin session
      const adminUser = JSON.parse(localStorage.getItem('loksetu_user'));
      await signOut(auth);
      if (adminUser) {
        localStorage.setItem('loksetu_user', JSON.stringify(adminUser));
      }
      console.log('Signed out artist and restored admin session');

      // Update inquiry status to completed instead of removing
      const inquiryRef = ref(database, `inquiryCall/${currentInquiry.id}`);
      await set(inquiryRef, {
        ...currentInquiry,
        status: 'completed',
        completedAt: new Date().toISOString(),
        artistUid: user.uid,
        assignedPassword: assignFormData.password
      });
      console.log('Inquiry marked as completed');

      // Reload inquiries
      await loadInquiries();
      setSelectedInquiry(null);
      setShowAssignModal(false);
      // Don't clear currentInquiry - keep it for viewing after success
      setAssignFormData({ email: '', password: '' });

      // Show custom success modal
      setSuccessMessage({
        name: currentInquiry.fullName || currentInquiry.email.split('@')[0],
        email: currentInquiry.email,
        password: assignFormData.password
      });
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error assigning password:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);

      if (error.code === 'auth/email-already-in-use') {
        const shouldMarkComplete = window.confirm(
          '⚠️ This email already exists in Firebase Authentication.\n\n' +
          'This usually means:\n' +
          '• The account was created before, or\n' +
          '• The account exists but database record was deleted\n\n' +
          'Would you like to mark this inquiry as completed anyway?\n' +
          '(Note: No new account will be created, and the password will NOT be updated. The artist must use their existing password.)'
        );

        if (shouldMarkComplete) {
          try {
            // Mark inquiry as completed without creating new account
            const inquiryRef = ref(database, `inquiryCall/${currentInquiry.id}`);
            await set(inquiryRef, {
              ...currentInquiry,
              status: 'completed',
              completedAt: new Date().toISOString(),
              assignedPassword: assignFormData.password,
              note: 'Email already exists in Firebase Auth'
            });
            await loadInquiries();
            setShowAssignModal(false);
            alert('✅ Inquiry marked as completed.\n\nNote: Email already exists in Firebase Authentication.');
          } catch (updateError) {
            alert('Error updating inquiry: ' + updateError.message);
          }
        }
      } else if (error.code === 'auth/invalid-email') {
        alert(`❌ Invalid email address: ${currentInquiry.email}\n\nThe email stored in the inquiry is not valid. Please update the inquiry with a correct email address before creating an account.`);
      } else if (error.code === 'auth/weak-password') {
        alert('❌ Password is too weak.\n\nPlease use at least 6 characters.');
      } else {
        alert(`❌ Error creating account:\n\n${error.message}\n\nPlease try again or contact support if the problem persists.`);
      }
    }
  };

  const submitEditAndAssign = async () => {
    // Validation
    if (!editableData.password || !editableData.password.trim()) {
      alert('Password is required');
      return;
    }

    if (!editableData.email || !editableData.email.trim()) {
      alert('Email is required');
      return;
    }

    if (!editableData.fullName || !editableData.fullName.trim()) {
      alert('Full Name is required');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editableData.email)) {
      alert(`Invalid email format: ${editableData.email}\n\nPlease enter a valid email address.`);
      return;
    }

    if (editableData.password.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    try {
      console.log('Creating artist account with edited data:', editableData);

      // Create Firebase Authentication account
      const userCredential = await createUserWithEmailAndPassword(auth, editableData.email.trim(), editableData.password);
      const user = userCredential.user;

      console.log('Firebase Auth account created with UID:', user.uid);

      // Create artist entry in Realtime Database under 'artist' node
      const artistRef = ref(database, `artist/${user.uid}`);
      const artistData = {
        email: editableData.email.trim(),
        name: editableData.fullName.trim(),
        phone: editableData.phone.trim() || '',
        role: 'artist',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active',
        profileCompleted: false,
        assignedFrom: 'inquiry',
        inquiryMessage: editableData.message.trim() || '',
        password: editableData.password
      };

      await set(artistRef, artistData);
      console.log('Artist data saved to database:', artistData);

      // Sign out the newly created artist to restore admin session
      const adminUser = JSON.parse(localStorage.getItem('loksetu_user'));
      await signOut(auth);
      if (adminUser) {
        localStorage.setItem('loksetu_user', JSON.stringify(adminUser));
      }
      console.log('Signed out artist and restored admin session');

      // Update inquiry status to completed instead of removing
      const inquiryRef = ref(database, `inquiryCall/${currentInquiry.id}`);
      await set(inquiryRef, {
        fullName: editableData.fullName.trim(),
        email: editableData.email.trim(),
        phone: editableData.phone.trim(),
        message: editableData.message.trim(),
        status: 'completed',
        completedAt: new Date().toISOString(),
        artistUid: user.uid,
        assignedPassword: editableData.password
      });
      console.log('Inquiry marked as completed');

      // Reload inquiries
      await loadInquiries();
      setSelectedInquiry(null);
      setShowAssignModal(false);
      setIsEditMode(false);
      // Don't clear currentInquiry - keep it for viewing after success
      // Don't clear editableData - keep it for viewing after success

      // Show custom success modal
      setSuccessMessage({
        name: editableData.fullName,
        email: editableData.email,
        password: editableData.password
      });
      setShowSuccessModal(true);
    } catch (error) {
      console.error('Error creating artist account:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);

      if (error.code === 'auth/email-already-in-use') {
        const shouldMarkComplete = window.confirm(
          '⚠️ This email already exists in Firebase Authentication.\n\n' +
          'This usually means:\n' +
          '• The account was created before, or\n' +
          '• The account exists but database record was deleted\n\n' +
          'Would you like to mark this inquiry as completed anyway?\n' +
          '(Note: No new account will be created)'
        );

        if (shouldMarkComplete) {
          try {
            // Mark inquiry as completed without creating new account
            const inquiryRef = ref(database, `inquiryCall/${currentInquiry.id}`);
            await set(inquiryRef, {
              ...currentInquiry,
              fullName: editableData.fullName,
              email: editableData.email,
              phone: editableData.phone,
              message: editableData.message,
              status: 'completed',
              completedAt: new Date().toISOString(),
              assignedPassword: editableData.password,
              note: 'Email already exists in Firebase Auth'
            });
            await loadInquiries();
            setShowAssignModal(false);
            alert('✅ Inquiry marked as completed.\n\nNote: Email already exists in Firebase Authentication.');
          } catch (updateError) {
            alert('Error updating inquiry: ' + updateError.message);
          }
        }
      } else if (error.code === 'auth/invalid-email') {
        alert(`❌ Invalid email address: ${editableData.email}\n\nPlease enter a valid email address.`);
      } else if (error.code === 'auth/weak-password') {
        alert('❌ Password is too weak.\n\nPlease use at least 6 characters.');
      } else {
        alert(`❌ Error creating account:\n\n${error.message}\n\nPlease try again or contact support if the problem persists.`);
      }
    }
  };

  const handleViewInquiry = async (inquiry) => {
    setCurrentInquiry(inquiry);
    setIsEditMode(false);

    console.log('👁️ Viewing inquiry:', inquiry);
    console.log('📋 Inquiry status:', inquiry.status);
    console.log('🔑 Password in inquiry (assignedPassword):', inquiry.assignedPassword);

    let passwordToShow = inquiry.assignedPassword || '';

    // If inquiry is completed but no password stored in inquiry, try to get it from artist node
    if (inquiry.status === 'completed' && !passwordToShow && inquiry.artistUid) {
      try {
        const artistRef = ref(database, `artist/${inquiry.artistUid}`);
        const artistSnap = await get(artistRef);
        if (artistSnap.exists()) {
          const artistData = artistSnap.val();
          passwordToShow = artistData.password || '';
        }
      } catch (error) {
        console.error('❌ Error fetching artist data:', error);
      }
    }

    setEditableData({
      fullName: inquiry.fullName || '',
      email: inquiry.email || '',
      phone: inquiry.phone || '',
      message: inquiry.message || '',
      password: passwordToShow
    });
    setShowAssignModal(true);
  };

  const handleEditInquiry = async (inquiry) => {
    setCurrentInquiry(inquiry);
    setIsEditMode(true);

    console.log('🔍 Opening inquiry:', inquiry);
    console.log('📋 Inquiry status:', inquiry.status);
    console.log('🔑 Password in inquiry (assignedPassword):', inquiry.assignedPassword);
    console.log('🔑 Type of assignedPassword:', typeof inquiry.assignedPassword);
    console.log('👤 Artist UID:', inquiry.artistUid);

    let passwordToShow = inquiry.assignedPassword || '';

    // If inquiry is completed but no password stored in inquiry, try to get it from artist node
    if (inquiry.status === 'completed' && !passwordToShow && inquiry.artistUid) {
      try {
        console.log('🔍 Fetching password from artist node for UID:', inquiry.artistUid);
        const artistRef = ref(database, `artist/${inquiry.artistUid}`);
        const artistSnap = await get(artistRef);
        console.log('📸 Artist snapshot exists:', artistSnap.exists());

        if (artistSnap.exists()) {
          const artistData = artistSnap.val();
          console.log('📦 Full Artist data:', JSON.stringify(artistData, null, 2));
          passwordToShow = artistData.password || '';
          console.log('🔑 Password from artist node:', passwordToShow);
          console.log('🔑 Type of password from artist:', typeof artistData.password);
        } else {
          console.log('❌ No artist data found for UID:', inquiry.artistUid);
        }
      } catch (error) {
        console.error('❌ Error fetching artist data:', error);
      }
    }

    console.log('🔑 Final password to display:', passwordToShow);
    console.log('🔑 Password is truthy?:', !!passwordToShow);
    console.log('🔑 Password length:', passwordToShow?.length);

    const dataToSet = {
      fullName: inquiry.fullName || '',
      email: inquiry.email || '',
      phone: inquiry.phone || '',
      message: inquiry.message || '',
      password: passwordToShow
    };

    console.log('📝 Setting editableData:', dataToSet);
    setEditableData(dataToSet);
    setShowAssignModal(true);
  };

  const handleUpdateInquiry = async () => {
    try {
      console.log('🔄 Updating inquiry and artist data...');

      // Update inquiry in Firebase
      const inquiryRef = ref(database, `inquiryCall/${currentInquiry.id}`);
      await set(inquiryRef, {
        ...currentInquiry,
        fullName: editableData.fullName.trim(),
        email: editableData.email.trim(),
        phone: editableData.phone.trim(),
        message: editableData.message.trim(),
        assignedPassword: editableData.password,
        updatedAt: new Date().toISOString()
      });

      // If inquiry is completed, also update artist data
      if (currentInquiry.status === 'completed' && currentInquiry.artistUid) {
        const artistRef = ref(database, `artist/${currentInquiry.artistUid}`);
        await set(artistRef, {
          email: editableData.email.trim(),
          name: editableData.fullName.trim(),
          phone: editableData.phone.trim(),
          role: 'artist',
          updatedAt: new Date().toISOString(),
          status: 'active',
          profileCompleted: false,
          assignedFrom: 'inquiry',
          inquiryMessage: editableData.message.trim()
        });
      }

      // Reload inquiries
      await loadInquiries();
      setShowAssignModal(false);
      setIsEditMode(false);
      setCurrentInquiry(null);

      // Show success notification
      showNotif('Inquiry updated successfully!', 'success');
      setEditableData({ fullName: '', email: '', phone: '', message: '', password: '' });
    } catch (error) {
      console.error('Error updating inquiry:', error);
      showNotif('Error updating inquiry', 'error');
    }
  };

  const handleSendEmail = () => {
    // Create email content
    const subject = encodeURIComponent('Your LokSetu Music Artist Account - Login Credentials');
    const body = encodeURIComponent(
      `Dear ${successMessage.name},

Welcome to LokSetu Music Platform! Your artist account has been successfully created.

Here are your login credentials:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 Email: ${successMessage.email}
🔑 Password: ${successMessage.password}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 Login URL: ${window.location.origin}/login

IMPORTANT SECURITY NOTES:
• Please keep these credentials safe and confidential
• We recommend changing your password after your first login
• Never share your password with anyone

You can now access your artist dashboard to:
✓ Upload your songs
✓ Track your earnings
✓ Manage your profile
✓ View analytics

If you have any questions or need assistance, please don't hesitate to contact our support team.

Best regards,
LokSetu Music Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an automated message. Please do not reply to this email.
`
    );

    // Open Gmail compose in new tab
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${successMessage.email}&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
  };

  const handleBlockArtist = async (inquiry) => {
    if (!inquiry || !inquiry.email) {
      showNotif('Invalid inquiry data', 'error');
      return;
    }

    if (!inquiry.artistUid) {
      showNotif('Artist UID not found', 'error');
      return;
    }

    // Fetch current artist status from database to ensure we have the latest status
    let currentStatus = 'active';
    try {
      const artistRef = ref(database, `artist/${inquiry.artistUid}`);
      const artistSnapshot = await get(artistRef);
      if (artistSnapshot.exists()) {
        currentStatus = artistSnapshot.val().status || 'active';
      }
    } catch (error) {
      console.error('Error fetching artist status:', error);
      // Fallback to inquiry status if artist fetch fails
      currentStatus = inquiry.status === 'completed' ? (inquiry.isBlocked ? 'deactive' : 'active') : 'active';
    }

    const isCurrentlyDeactive = currentStatus === 'deactive';
    const action = isCurrentlyDeactive ? 'activate' : 'deactivate';
    const newStatus = isCurrentlyDeactive ? 'active' : 'deactive';

    const confirmMessage = isCurrentlyDeactive
      ? `Are you sure you want to ACTIVATE ${inquiry.fullName}?\n\nThis will restore login access and enable all features.`
      : `Are you sure you want to DEACTIVATE ${inquiry.fullName}?\n\nThis will:\n• Prevent login access\n• Disable the account\n• Disable all artist features`;

    if (!window.confirm(confirmMessage)) {
      return;
    }

    try {
      // Update artist status in database using UID
      const artistRef = ref(database, `artist/${inquiry.artistUid}`);
      await update(artistRef, {
        status: newStatus,
        statusUpdatedAt: new Date().toISOString(),
        statusUpdatedBy: 'admin',
        // Keep isBlocked for backward compatibility
        isBlocked: newStatus === 'deactive',
      });

      // Also update the inquiry record in the CORRECT path (inquiryCall not inquiries)
      // Keep status as 'completed' always, only toggle isBlocked flag
      const inquiryRef = ref(database, `inquiryCall/${inquiry.id}`);
      await update(inquiryRef, {
        isBlocked: newStatus === 'deactive',
        statusUpdatedAt: new Date().toISOString(),
      });

      // Reload inquiries to reflect the change
      await loadInquiries();

      const successMessage = isCurrentlyDeactive
        ? `✅ ${inquiry.fullName} has been ACTIVATED successfully. Account is now active.`
        : `🚫 ${inquiry.fullName} has been DEACTIVATED successfully. Login access disabled.`;

      showNotif(successMessage, 'success');
    } catch (error) {
      console.error('Error activating/deactivating artist:', error);
      showNotif(`Failed to ${action} artist. Please try again.`, 'error');
    }
  };

  const handleDeleteInquiry = async (inquiry) => {
    setInquiryToDelete(inquiry);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteInquiry = async () => {
    if (!inquiryToDelete) return;

    const inquiry = inquiryToDelete;
    const isCompleted = inquiry.status === 'completed';
    const artistUid = inquiry.artistUid;
    const artistPassword = inquiry.assignedPassword;

    setShowDeleteConfirm(false);

    try {
      // Save current admin user to restore session later
      const currentUser = auth.currentUser;
      const currentUserEmail = currentUser?.email;

      // If inquiry is completed and has an artist account, delete everything
      if (isCompleted && artistUid && artistPassword && artistPassword !== '(Account already exists)') {
        console.log('🗑️ Deleting completed inquiry and associated artist account...');
        console.log('Artist UID:', artistUid);

        try {
          // Step 1: Sign in as the artist to get their auth credentials
          const artistCredential = await signInWithEmailAndPassword(auth, inquiry.email, artistPassword);
          const artistUser = artistCredential.user;
          console.log('✅ Signed in as artist:', artistUser.email);

          // Step 2: Delete the artist's Firebase Auth account
          await deleteUser(artistUser);
          console.log('✅ Firebase Auth account deleted');

          // Step 3: Sign out (will be logged out automatically after deletion)
          // The admin will need to log back in

        } catch (authError) {
          console.error('Error deleting Firebase Auth account:', authError);

          // If we can't delete the auth account, still continue to delete database records silently
          if (authError.code === 'auth/user-not-found') {
            console.log('⚠️ Auth account already deleted or not found, continuing...');
          } else {
            console.log('⚠️ Cannot delete Firebase Auth account:', authError.code);
            // Continue silently without showing alert
          }
        }

        // Step 4: Delete from artist node in database (regardless of auth deletion success)
        const artistRef = ref(database, `artist/${artistUid}`);
        await remove(artistRef);
        console.log('✅ Artist data deleted from database');
      }

      // Delete the inquiry
      const inquiryRef = ref(database, `inquiryCall/${inquiry.id}`);
      await remove(inquiryRef);
      console.log('✅ Inquiry deleted');

      await loadInquiries();
      setSelectedInquiry(null);
      setInquiryToDelete(null);

      // Show warning/error notification in red for deletion
      showNotif('Account deleted successfully!', 'error');

      // If we deleted an artist account, the current session is invalidated
      // Reload the page to force re-login
      if (isCompleted && artistUid && artistPassword && artistPassword !== '(Account already exists)') {
        setTimeout(() => window.location.reload(), 1500);
      }

    } catch (error) {
      console.error('Error deleting inquiry:', error);
      showNotif('Error deleting account', 'error');
    }
  };

  const renderContent = () => {
    // Show song details if a song is selected
    if (selectedSong) {
      return (
        <div className="card-content glass-card-elevated">
          <button className="btn btn-ghost" onClick={() => setSelectedSong(null)} style={{ marginBottom: 'var(--space-lg)' }}>
            <ArrowLeft size={18} />
            Back to List
          </button>

          {/* Song Preview Section - Image + Audio */}
          {(() => {
            // Check for audio URL in multiple possible field names
            const audioUrl = selectedSong.audioFileURL ||
              selectedSong.audioUrl ||
              selectedSong.songUrl ||
              selectedSong.mp3Url ||
              selectedSong.fileUrl;

            // Check for cover image in multiple possible field names
            const coverUrl = selectedSong.coverImage ||
              selectedSong.coverArtUrl ||
              selectedSong.coverUrl ||
              selectedSong.coverPhoto ||
              selectedSong.imageUrl ||
              selectedSong.albumArt ||
              selectedSong.thumbnailUrl;

            if (!coverUrl && !audioUrl) return null;

            return (
              <div className="song-preview-section" style={{
                marginBottom: 'var(--space-xl)',
                padding: 'var(--space-lg)',
                background: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '12px',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                {coverUrl && (
                  <div className="song-cover" style={{
                    textAlign: 'center',
                    marginBottom: audioUrl ? 'var(--space-lg)' : '0'
                  }}>
                    <img
                      src={coverUrl}
                      alt={selectedSong.title}
                      style={{
                        maxWidth: '300px',
                        maxHeight: '300px',
                        width: '100%',
                        borderRadius: '8px',
                        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
                      }}
                      onError={(e) => {
                        console.log('Image failed to load:', coverUrl);
                        e.target.style.display = 'none';
                      }}
                    />
                    <p style={{
                      marginTop: 'var(--space-sm)',
                      color: 'var(--color-text-secondary)',
                      fontSize: '0.875rem'
                    }}>
                      {selectedSong.title}
                    </p>
                  </div>
                )}

                {audioUrl && (
                  <div className="song-audio" style={{ textAlign: 'center' }}>
                    <audio
                      controls
                      src={audioUrl}
                      style={{
                        width: '100%',
                        maxWidth: '500px',
                        marginTop: 'var(--space-md)'
                      }}
                      onError={(e) => {
                        console.log('Audio failed to load:', audioUrl);
                      }}
                    >
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                )}
              </div>
            );
          })()}

          <div className="song-details-grid">
            <div className="detail-card glass-card">
              <h4>Track Information</h4>
              <div className="detail-item">
                <span className="detail-label">Title:</span>
                <span className="detail-value">{selectedSong.title}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Artist:</span>
                <span className="detail-value">{selectedSong.artistName}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Primary Artist/Singer:</span>
                <span className="detail-value">{selectedSong.primaryArtist}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Featuring:</span>
                <span className="detail-value">{selectedSong.featuring || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Label:</span>
                <span className="detail-value">{selectedSong.label}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Genre:</span>
                <span className="detail-value">{selectedSong.genre}</span>
              </div>
            </div>

            <div className="detail-card glass-card">
              <h4>Artist Contact</h4>
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{selectedSong.artistEmail}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Submitted On:</span>
                <span className="detail-value">{selectedSong.submittedAt}</span>
              </div>
              {selectedSong.status === 'approved' && (
                <div className="detail-item">
                  <span className="detail-label">Approved On:</span>
                  <span className="detail-value">{selectedSong.approvedDate}</span>
                </div>
              )}
              {selectedSong.status === 'rejected' && (
                <>
                  <div className="detail-item">
                    <span className="detail-label">Rejected On:</span>
                    <span className="detail-value">{selectedSong.rejectedDate}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Rejection Reason:</span>
                    <span className="detail-value">{selectedSong.rejectionReason}</span>
                  </div>
                </>
              )}
            </div>

            <div className="detail-card glass-card">
              <h4>Credits</h4>
              <div className="detail-item">
                <span className="detail-label">Author/Lyricist:</span>
                <span className="detail-value">{selectedSong.author}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Composer/Music:</span>
                <span className="detail-value">{selectedSong.composer}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Arranger:</span>
                <span className="detail-value">{selectedSong.arranger || 'N/A'}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Producer:</span>
                <span className="detail-value">{selectedSong.producer || 'N/A'}</span>
              </div>
            </div>

            <div className="detail-card glass-card">
              <h4>Additional Details</h4>
              <div className="detail-item">
                <span className="detail-label">℗ Line:</span>
                <span className="detail-value">{selectedSong.pLine}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">© Line:</span>
                <span className="detail-value">{selectedSong.cLine}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Production Year:</span>
                <span className="detail-value">{selectedSong.productionYear}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Release Date:</span>
                <span className="detail-value">{selectedSong.releaseDate}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Track Language:</span>
                <span className="detail-value">{selectedSong.trackLanguage}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Lyrics Language:</span>
                <span className="detail-value">{selectedSong.lyricsLanguage}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Parental Advisory:</span>
                <span className="detail-value">{selectedSong.parentalAdvisory}</span>
              </div>
            </div>
          </div>

          {selectedSong.status === 'pending' && (
            <div className="approval-actions">
              <button className="btn-success" onClick={() => handleApproveSong(selectedSong)}>
                <CheckCircle size={20} />
                Approve Song
              </button>
              <button className="btn-danger" onClick={() => handleRejectSong(selectedSong)}>
                <XCircle size={20} />
                Reject Song
              </button>
            </div>
          )}
        </div>
      );
    }

    // Handler for showing song details modal
    const handleShowSongDetails = (song) => {
      setSelectedSongDetails(song);
      setShowSongDetailsModal(true);
    };

    // Helper function to find audio file in Firebase Storage or artist-specific database
    const findAudioInStorage = async (song) => {
      try {
        console.log('🔍 Searching for audio file for song:', song.title);
        console.log('📋 Song details:', { id: song.id, artistUID: song.artistUID, uploadedBy: song.uploadedBy });

        // OPTION 1: Check artist-specific database path by song ID
        if ((song.artistUID || song.uploadedBy) && song.id) {
          const artistUID = song.artistUID || song.uploadedBy;
          const songId = song.id;
          console.log('📍 Checking artist-specific path:', `/artist/${artistUID}/songs/${songId}`);

          try {
            const artistSongRef = ref(database, `/artist/${artistUID}/songs/${songId}`);
            const snapshot = await get(artistSongRef);

            if (snapshot.exists()) {
              const songData = snapshot.val();
              console.log('📂 Found artist song data:', songData);

              if (songData.audioUrl) {
                console.log('✅ Found audioUrl in artist database:', songData.audioUrl);
                return {
                  url: songData.audioUrl,
                  fileName: songData.audioFileName || `${song.title}.mp3`
                };
              }
            } else {
              console.log('⚠️ Song not found in artist-specific path');
            }
          } catch (dbError) {
            console.log('⚠️ Error reading artist database path:', dbError.message);
          }
        }

        // OPTION 2: Search all artist songs if we have artistUID but no song ID match
        if (song.artistUID || song.uploadedBy) {
          const artistUID = song.artistUID || song.uploadedBy;
          console.log('📍 Searching all songs for artist:', artistUID);

          try {
            const artistSongsRef = ref(database, `/artist/${artistUID}/songs`);
            const snapshot = await get(artistSongsRef);

            if (snapshot.exists()) {
              const artistSongs = snapshot.val();
              console.log('📂 Found artist songs:', Object.keys(artistSongs).length);

              // Search for matching song by title
              for (const [songId, songData] of Object.entries(artistSongs)) {
                if (songData.audioUrl &&
                  (songData.songName === song.title ||
                    songData.title === song.title)) {
                  console.log('✅ Found matching song in artist database:', songData.audioUrl);
                  return {
                    url: songData.audioUrl,
                    fileName: songData.audioFileName || `${song.title}.mp3`
                  };
                }
              }
            }
          } catch (dbError) {
            console.log('⚠️ Artist database search failed, trying Storage...');
          }
        }

        // OPTION 3: Search Firebase Storage as fallback
        console.log('🔍 Searching Firebase Storage...');
        const audioRef = storageRef(storage, 'songs/audio');
        const result = await listAll(audioRef);

        console.log('📂 Found folders:', result.prefixes.length);

        // Search through all user/artist folders
        for (const folderRef of result.prefixes) {
          const filesResult = await listAll(folderRef);
          console.log(`📁 Checking folder: ${folderRef.name}, Files: ${filesResult.items.length}`);

          // Search for files that might match this song
          for (const fileRef of filesResult.items) {
            const fileName = fileRef.name;
            console.log(`📄 Checking file: ${fileName}`);

            // Check if filename contains song title
            const songTitle = song.title.toLowerCase().replace(/[^a-z0-9]/g, '');
            const fileNameClean = fileName.toLowerCase().replace(/[^a-z0-9]/g, '');

            if (fileNameClean.includes(songTitle) || fileName.includes(song.title)) {
              console.log('✅ Found matching audio file:', fileName);
              const url = await getDownloadURL(fileRef);

              // Save this URL to artist-specific path for future use
              if (song.artistUID && song.id) {
                try {
                  const artistSongRef = ref(database, `/artist/${song.artistUID}/songs/${song.id}`);
                  await set(artistSongRef, {
                    ...song,
                    audioUrl: url,
                    audioFileName: fileName,
                    songId: song.id,
                    songName: song.title
                  });
                  console.log('✅ Saved audioUrl to artist database for future use');
                } catch (saveError) {
                  console.log('⚠️ Could not save to artist database:', saveError.message);
                }
              }

              return { url, fileName };
            }
          }
        }

        // OPTION 4: Check root audio folder
        for (const fileRef of result.items) {
          const fileName = fileRef.name;
          const songTitle = song.title.toLowerCase().replace(/[^a-z0-9]/g, '');
          const fileNameClean = fileName.toLowerCase().replace(/[^a-z0-9]/g, '');

          if (fileNameClean.includes(songTitle) || fileName.includes(song.title)) {
            console.log('✅ Found matching audio file in root:', fileName);
            const url = await getDownloadURL(fileRef);

            // Save this URL to artist-specific path for future use
            if (song.artistUID && song.id) {
              try {
                const artistSongRef = ref(database, `/artist/${song.artistUID}/songs/${song.id}`);
                await set(artistSongRef, {
                  ...song,
                  audioUrl: url,
                  audioFileName: fileName,
                  songId: song.id,
                  songName: song.title
                });
                console.log('✅ Saved audioUrl to artist database for future use');
              } catch (saveError) {
                console.log('⚠️ Could not save to artist database:', saveError.message);
              }
            }

            return { url, fileName };
          }
        }

        console.log('❌ No matching audio file found');
        return null;
      } catch (error) {
        console.error('Error searching for audio:', error);
        return null;
      }
    };

    // Handler for playing audio
    const handlePlayAudio = async (song) => {
      let audioURL = song.audioFileURL;

      // If no audioFileURL, try to find it in Storage
      if (!audioURL) {
        console.log('⚠️ No audioFileURL in database, searching Storage...');
        const result = await findAudioInStorage(song);
        if (result) {
          audioURL = result.url;
          console.log('✅ Found audio URL:', audioURL);

          // Update database with found URL
          try {
            const songRef = ref(database, `songs/${song.id}`);
            await update(songRef, { audioFileURL: audioURL, audioFileName: result.fileName });
            console.log('✅ Updated database with audioFileURL');
          } catch (error) {
            console.error('Error updating database:', error);
          }
        } else {
          alert('❌ No audio file available for this song\n\nPlease re-upload the song with an audio file.');
          return;
        }
      }

      // Stop current audio if playing
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }

      // Create new audio instance
      const audio = new Audio(audioURL);
      audio.play();
      setCurrentAudio(audio);
      setIsPlaying(true);

      // Handle audio end
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentAudio(null);
      };

      alert(`🎵 Playing: ${song.title}`);
    };

    // Handler for stopping audio
    const handleStopAudio = () => {
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        setCurrentAudio(null);
        setIsPlaying(false);
      }
    };

    // Handler for payment
    const handlePayment = (song) => {
      alert(`💰 Payment for "${song.title}"\n\nArtist: ${song.primaryArtist || song.artistName}\nEmail: ${song.artistEmail || song.uploadedBy}\n\nPayment feature coming soon!`);
    };

    // Handler for deleting pending payment
    const handleDeletePendingSong = async (song) => {
      const confirmDelete = window.confirm(
        `⚠️ Are you sure you want to permanently delete this pending payment?\n\nSong: ${song.title}\nArtist: ${song.primaryArtist || song.artistName}\n\nThis action cannot be undone!`
      );

      if (!confirmDelete) return;

      try {
        // Delete from Firebase
        const songRef = ref(database, `songs/${song.id}`);
        await remove(songRef);

        // Update local state
        const updated = pendingSongs.filter(s => s.id !== song.id);
        setPendingSongs(updated);

        alert(`✅ Successfully deleted "${song.title}" from pending payments`);
      } catch (error) {
        console.error('Error deleting pending song:', error);
        alert(`❌ Failed to delete song. Please try again.`);
      }
    };

    // Handler for downloading song
    const handleDownloadSong = async (song) => {
      let audioURL = song.audioFileURL;

      // If no audioFileURL, try to find it in Storage
      if (!audioURL) {
        console.log('⚠️ No audioFileURL in database, searching Storage...');
        const result = await findAudioInStorage(song);
        if (result) {
          audioURL = result.url;
          console.log('✅ Found audio URL:', audioURL);

          // Update database with found URL
          try {
            const songRef = ref(database, `songs/${song.id}`);
            await update(songRef, { audioFileURL: audioURL, audioFileName: result.fileName });
            console.log('✅ Updated database with audioFileURL');
          } catch (error) {
            console.error('Error updating database:', error);
          }
        } else {
          alert('❌ No audio file available for download\n\nPlease re-upload the song with an audio file.');
          return;
        }
      }

      try {
        console.log('🎵 Starting download for:', song.title);
        console.log('📂 Audio URL:', audioURL);

        // Increment download count first
        const songRef = ref(database, `songs/${song.id}`);
        const currentDownloads = song.downloads || 0;
        await update(songRef, {
          downloads: currentDownloads + 1,
          lastDownloaded: new Date().toISOString()
        });
        console.log('✅ Download count updated');

        // Determine file extension from filename or use default
        let extension = 'mp3';
        if (song.audioFileName) {
          const filenameParts = song.audioFileName.split('.');
          if (filenameParts.length > 1) {
            extension = filenameParts[filenameParts.length - 1];
          }
        }

        const fileName = `${song.title.replace(/[^a-zA-Z0-9\s]/g, '_')}.${extension}`;

        // Safari-friendly download using fetch and blob
        console.log('📥 Triggering automatic download...');

        try {
          // Fetch the audio file
          const response = await fetch(audioURL);
          const blob = await response.blob();

          // Create a blob URL
          const blobUrl = window.URL.createObjectURL(blob);

          // Create anchor element and trigger download
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = fileName;
          a.style.display = 'none';

          // Append to body for Safari compatibility
          document.body.appendChild(a);

          // Trigger download
          a.click();
          console.log('✅ Download triggered:', fileName);

          // Cleanup
          setTimeout(() => {
            if (document.body.contains(a)) {
              document.body.removeChild(a);
            }
            window.URL.revokeObjectURL(blobUrl);
            console.log('🧹 Cleanup completed');
          }, 100);
        } catch (downloadError) {
          console.error('Fetch download failed, trying direct link:', downloadError);
          // Fallback: direct link download
          const a = document.createElement('a');
          a.href = audioURL;
          a.download = fileName;
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          setTimeout(() => {
            if (document.body.contains(a)) {
              document.body.removeChild(a);
            }
          }, 100);
        }

      } catch (error) {
        console.error('❌ Error downloading audio file:', error);
        // Only show alert if there's an actual error
        alert(`❌ Download failed. Please try again.`);
      }
    };

    switch (activeCard) {
      case 'pending':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Pending Approvals</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Artist</th>
                    <th>Artist Email</th>
                    <th>Submitted</th>
                    <th>Label</th>
                    <th>Genre</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingSongs.length > 0 ? (
                    pendingSongs.map(song => (
                      <tr key={song.id} onClick={() => handleSongClick(song)} style={{ cursor: 'pointer' }}>
                        <td>{song.title}</td>
                        <td>{song.primaryArtist || song.artistName}</td>
                        <td>{song.artistEmail || song.uploadedBy}</td>
                        <td>{song.uploadDate ? new Date(song.uploadDate).toLocaleDateString() : 'N/A'}</td>
                        <td>{song.label || 'Independent'}</td>
                        <td>{song.genre}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => handleSongClick(song)}
                              title="View Details & Approve/Reject"
                            >
                              <Music size={16} />
                              View Details
                            </button>
                            <button
                              className="btn-icon danger"
                              onClick={() => handleDeletePendingSong(song)}
                              title="Delete Pending Payment"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                        No pending songs for approval
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'accepted':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Accepted Songs</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Artist</th>
                    <th>Label</th>
                    <th>Genre</th>
                    <th>Approved Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {acceptedSongs.length > 0 ? (
                    acceptedSongs.map(song => (
                      <tr key={song.id}>
                        <td
                          onClick={() => handleShowSongDetails(song)}
                          style={{ cursor: 'pointer', color: 'var(--color-primary)', textDecoration: 'underline' }}
                          title="Click to view details"
                        >
                          {song.title}
                        </td>
                        <td>{song.primaryArtist || song.artistName}</td>
                        <td>{song.label}</td>
                        <td>{song.genre}</td>
                        <td>{song.approvedDate ? new Date(song.approvedDate).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button
                              className="btn-icon success"
                              onClick={() => handlePlayAudio(song)}
                              title="Play Song"
                            >
                              <Play size={16} />
                            </button>
                            <button
                              className="btn-icon primary"
                              onClick={() => handlePayment(song)}
                              title="Payment"
                            >
                              <DollarSign size={16} />
                            </button>
                            <button
                              className="btn-icon info"
                              onClick={() => handleDownloadSong(song)}
                              title="Download Audio"
                            >
                              <Download size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                        No accepted songs yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'rejected':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Rejected Songs</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Artist</th>
                    <th>Label</th>
                    <th>Genre</th>
                    <th>Rejected Date</th>
                    <th>Reason</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rejectedSongs.length > 0 ? (
                    rejectedSongs.map(song => (
                      <tr key={song.id} onClick={() => handleSongClick(song)} style={{ cursor: 'pointer' }}>
                        <td>{song.title}</td>
                        <td>{song.artistName}</td>
                        <td>{song.label}</td>
                        <td>{song.genre}</td>
                        <td>{song.rejectedDate}</td>
                        <td>{song.rejectionReason}</td>
                        <td onClick={(e) => e.stopPropagation()}>
                          <button className="btn-icon" onClick={() => handleSongClick(song)}>
                            <XCircle size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                        No rejected songs yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'inquiries':
        return (
          <div className="card-content glass-card-elevated">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <h3>Inquiry Emails</h3>
              <div className="search-box" style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: '1', maxWidth: '400px', margin: '0 auto' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--color-text-secondary)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  style={{
                    padding: '8px 12px 8px 36px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--color-text)',
                    fontSize: '0.875rem',
                    width: '100%',
                    outline: 'none'
                  }}
                />
              </div>
              <div className="inquiry-tabs" style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                <button
                  className={`inquiry-tab-btn ${inquiryFilter === 'pending' ? 'active' : ''}`}
                  onClick={() => setInquiryFilter('pending')}
                  style={{
                    padding: '10px 24px',
                    borderRadius: '8px',
                    border: inquiryFilter === 'pending' ? '2px solid var(--color-primary)' : '1px solid rgba(255, 255, 255, 0.1)',
                    background: inquiryFilter === 'pending' ? 'var(--gradient-primary)' : 'rgba(255, 255, 255, 0.05)',
                    color: 'white',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                  }}
                >
                  Pending
                </button>
                <button
                  className={`inquiry-tab-btn ${inquiryFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setInquiryFilter('completed')}
                  style={{
                    padding: '10px 24px',
                    borderRadius: '8px',
                    border: inquiryFilter === 'completed' ? '2px solid var(--color-primary)' : '1px solid rgba(255, 255, 255, 0.1)',
                    background: inquiryFilter === 'completed' ? 'var(--gradient-primary)' : 'rgba(255, 255, 255, 0.05)',
                    color: 'white',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                  }}
                >
                  Complete
                </button>
              </div>
            </div>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(() => {
                    let filteredInquiries = inquiries.filter(inquiry => {
                      // Filter by status
                      if (inquiryFilter === 'pending') {
                        if (inquiry.status === 'completed') return false;
                      } else if (inquiryFilter === 'completed') {
                        if (inquiry.status !== 'completed') return false;
                      }

                      // Filter by search term
                      if (inquirySearch.trim()) {
                        const searchLower = inquirySearch.toLowerCase();
                        const nameMatch = (inquiry.fullName || '').toLowerCase().includes(searchLower);
                        const emailMatch = (inquiry.email || '').toLowerCase().includes(searchLower);
                        const phoneMatch = (inquiry.phone || '').toLowerCase().includes(searchLower);

                        if (!nameMatch && !emailMatch && !phoneMatch) return false;
                      }

                      return true;
                    });

                    // Sort: For completed, show latest first (reverse chronological)
                    if (inquiryFilter === 'completed') {
                      filteredInquiries = filteredInquiries.sort((a, b) => {
                        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                        return dateB - dateA; // Latest first
                      });
                    }

                    return filteredInquiries.length > 0 ? (
                      filteredInquiries.map(inquiry => (
                        <tr key={inquiry.id} onClick={() => handleInquiryClick(inquiry)} style={{ cursor: 'pointer' }}>
                          <td>{inquiry.fullName || 'N/A'}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                              <span style={{ fontSize: '0.875rem' }}>{inquiry.email}</span>
                              {inquiry.phone && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                                  📞 {inquiry.phone}
                                </span>
                              )}
                            </div>
                          </td>
                          <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {inquiry.message || 'N/A'}
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                              <span className={`status-badge ${inquiry.status === 'completed' ? 'status-completed' : 'status-pending'}`}>
                                {inquiry.status === 'completed' ? 'Completed' : 'Pending'}
                              </span>
                              {/* Show deactivated badge if artist is blocked */}
                              {(inquiry.isBlocked && inquiry.status === 'completed') && (
                                <span className="status-badge" style={{ background: '#dc2626', color: 'white', fontSize: '0.75rem' }}>
                                  🔴 DEACTIVATED
                                </span>
                              )}
                            </div>
                          </td>
                          <td onClick={(e) => e.stopPropagation()}>
                            {inquiry.status === 'completed' ? (
                              // Completed inquiry - show View icon
                              <button
                                className="btn-icon info"
                                onClick={() => handleViewInquiry(inquiry)}
                                title="View Details"
                              >
                                <Eye size={20} />
                              </button>
                            ) : (
                              // Pending inquiry - show Assign/Create Account icon
                              <button
                                className="btn-icon success"
                                onClick={() => handleAssignPassword(inquiry)}
                                title="Create Artist Account"
                              >
                                <UserPlus size={20} />
                              </button>
                            )}
                            <button
                              className="btn-icon info"
                              onClick={() => handleEditInquiry(inquiry)}
                              title="Edit Inquiry"
                            >
                              <Edit size={20} />
                            </button>
                            {inquiry.status === 'completed' && (
                              <>
                                <button
                                  className={`btn-icon ${inquiry.isBlocked ? 'danger' : 'success'}`}
                                  onClick={() => handleBlockArtist(inquiry)}
                                  title={inquiry.isBlocked ? 'Click to Activate Artist' : 'Click to Deactivate Artist'}
                                >
                                  {inquiry.isBlocked ? <XCircle size={20} /> : <CheckCircle size={20} />}
                                </button>
                                <button
                                  className="btn-icon danger"
                                  onClick={() => handleDeleteInquiry(inquiry)}
                                  title="Delete Inquiry"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                          {inquiries.length === 0
                            ? 'No inquiry emails yet'
                            : inquiryFilter === 'pending'
                              ? 'No pending inquiries'
                              : 'No completed inquiries'
                          }
                        </td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>
            </div>
          </div >
        );
      default:
        return null;
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="admin" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="text-secondary">Manage song approvals and content</p>
          </div>
        </div>

        <div className="stats-grid-4">
          {/* Pending Approvals Card */}
          <div
            className={`stat-card glass-card orange-gradient clickable ${activeCard === 'pending' ? 'active' : ''}`}
            onClick={() => handleCardClick('pending')}
          >
            <div className="stat-header">
              <h3>PENDING APPROVALS</h3>
              <Clock size={32} className="stat-icon" />
            </div>
            <div className="stat-number">{stats.pendingApprovals}</div>
          </div>

          {/* Accepted Songs Card */}
          <div
            className={`stat-card glass-card green-gradient clickable ${activeCard === 'accepted' ? 'active' : ''}`}
            onClick={() => handleCardClick('accepted')}
          >
            <div className="stat-header">
              <h3>ACCEPTED SONGS</h3>
              <CheckCircle size={32} className="stat-icon" />
            </div>
            <div className="stat-number">{stats.acceptedSongs}</div>
          </div>

          {/* Rejected Songs Card */}
          <div
            className={`stat-card glass-card pink-gradient clickable ${activeCard === 'rejected' ? 'active' : ''}`}
            onClick={() => handleCardClick('rejected')}
          >
            <div className="stat-header">
              <h3>REJECTED SONGS</h3>
              <XCircle size={32} className="stat-icon" />
            </div>
            <div className="stat-number">{stats.rejectedSongs}</div>
          </div>

          {/* Inquiry Emails Card */}
          <div
            className={`stat-card glass-card purple-gradient clickable ${activeCard === 'inquiries' ? 'active' : ''}`}
            onClick={() => handleCardClick('inquiries')}
          >
            <div className="stat-header">
              <h3>INQUIRY EMAILS</h3>
              <Mail size={32} className="stat-icon" />
            </div>
            <div className="stat-number">{stats.inquiries}</div>
          </div>
        </div>

        {/* Latest Inquiry Emails Section */}
        {!activeCard && (
          <div className="latest-inquiries-section">
            <h2 className="section-title">Latest Inquiry Emails</h2>
            {inquiries.filter(inquiry => inquiry.status !== 'completed').length > 0 ? (
              <div className="inquiry-table-container">
                <table className="inquiry-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries
                      .filter(inquiry => inquiry.status !== 'completed')
                      .slice(0, 5)
                      .map((inquiry) => (
                        <tr
                          key={inquiry.id}
                          onClick={() => {
                            setCurrentInquiry(inquiry);
                            setShowAssignModal(true);
                          }}
                          className="inquiry-row"
                        >
                          <td>{inquiry.fullName}</td>
                          <td>{inquiry.subject}</td>
                          <td>{inquiry.createdAt ? new Date(inquiry.createdAt).toLocaleDateString() : 'N/A'}</td>
                          <td>
                            <span className={`status-badge ${inquiry.status || 'pending'}`}>
                              {inquiry.status === 'completed' ? 'Completed' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="no-inquiries">
                <Mail size={48} />
                <p>No inquiry emails yet</p>
              </div>
            )}
          </div>
        )}

        {renderContent()}

        {/* Assign Password Modal */}
        {showAssignModal && currentInquiry && (
          <div className="modal-overlay" onClick={() => {
            setShowAssignModal(false);
            setIsEditMode(false);
            setShowPasswordForm(false);
          }}>
            <div className="inquiry-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  {currentInquiry?.status === 'completed'
                    ? 'View Artist Account Details'
                    : isEditMode
                      ? 'Edit & Create Artist Account'
                      : 'Create Artist Account from Inquiry'
                  }
                </h2>
                <button className="modal-close" onClick={() => {
                  setShowAssignModal(false);
                  setIsEditMode(false);
                }}>×</button>
              </div>

              <div className="modal-body">
                {/* Inquiry Details Section */}
                <div className="inquiry-info-section">
                  <h3 className="section-title">
                    <Mail size={18} />
                    {isEditMode ? 'Edit Inquiry Information' : 'Inquiry Information'}
                  </h3>

                  <div className="info-grid">
                    <div className="info-item">
                      <label>Full Name {isEditMode && <span className="required">*</span>}</label>
                      {isEditMode ? (
                        <input
                          type="text"
                          className="editable-input"
                          value={editableData.fullName}
                          onChange={(e) => setEditableData({ ...editableData, fullName: e.target.value })}
                          placeholder="Enter full name"
                        />
                      ) : (
                        <div className="info-value">{currentInquiry.fullName || 'Not Provided'}</div>
                      )}
                    </div>

                    <div className="info-item">
                      <label>Email Address {isEditMode && <span className="required">*</span>}</label>
                      {isEditMode ? (
                        <input
                          type="email"
                          className="editable-input"
                          value={editableData.email}
                          onChange={(e) => setEditableData({ ...editableData, email: e.target.value })}
                          placeholder="Enter email address"
                        />
                      ) : (
                        <div className="info-value">{currentInquiry.email}</div>
                      )}
                    </div>

                    <div className="info-item">
                      <label>Phone Number</label>
                      {isEditMode ? (
                        <input
                          type="tel"
                          className="editable-input"
                          value={editableData.phone}
                          onChange={(e) => setEditableData({ ...editableData, phone: e.target.value })}
                          placeholder="Enter phone number"
                        />
                      ) : (
                        <div className="info-value">{currentInquiry.phone || 'Not Provided'}</div>
                      )}
                    </div>

                    <div className="info-item full-width">
                      <label>Message</label>
                      {isEditMode ? (
                        <textarea
                          className="editable-textarea"
                          value={editableData.message}
                          onChange={(e) => setEditableData({ ...editableData, message: e.target.value })}
                          placeholder="Enter message"
                          rows="4"
                        />
                      ) : (
                        <div className="info-value message-value">{currentInquiry.message || 'No message provided'}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Password Assignment Section */}
                <div className="password-section">
                  <h3 className="section-title">
                    <CheckCircle size={18} />
                    {currentInquiry?.status === 'completed' ? 'Assigned Password' : 'Assign Password'}
                  </h3>

                  <div className="form-group">
                    <label htmlFor="artist-password">
                      {currentInquiry?.status === 'completed' ? 'Artist Password' : 'Create Password for Artist'}
                      <span className="required">*</span>
                    </label>
                    {currentInquiry?.status === 'completed' ? (
                      <input
                        id="artist-password"
                        type="text"
                        className="editable-input"
                        value={editableData.password}
                        onChange={(e) => setEditableData({ ...editableData, password: e.target.value })}
                        placeholder="Enter password"
                        style={{ fontFamily: 'monospace', letterSpacing: '1px' }}
                      />
                    ) : (
                      <input
                        id="artist-password"
                        type="password"
                        className="password-input"
                        value={isEditMode ? editableData.password : assignFormData.password}
                        onChange={(e) => isEditMode
                          ? setEditableData({ ...editableData, password: e.target.value })
                          : setAssignFormData({ ...assignFormData, password: e.target.value })
                        }
                        placeholder="Enter a secure password (min 6 characters)"
                        autoFocus={!isEditMode}
                      />
                    )}
                    <small className="input-hint">The artist will use this password to login with their email</small>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                {currentInquiry?.status === 'completed' && !isEditMode ? (
                  // View mode - show Back and Send Email buttons
                  <>
                    <button className="btn-cancel" onClick={() => {
                      setShowAssignModal(false);
                      setIsEditMode(false);
                      setCurrentInquiry(null);
                      setEditableData({ fullName: '', email: '', phone: '', message: '', password: '' });
                      setAssignFormData({ email: '', password: '' });
                    }}>
                      ← Back
                    </button>
                    <button
                      className="btn-send-email"
                      onClick={() => {
                        // Prepare email content
                        const subject = encodeURIComponent('Your LokSetu Music Artist Account - Login Credentials');
                        const body = encodeURIComponent(
                          `Dear ${editableData.fullName || currentInquiry.fullName},

Welcome to LokSetu Music Platform! Your artist account has been created successfully.

Here are your login credentials:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 Email: ${editableData.email || currentInquiry.email}
🔑 Password: ${editableData.password}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌐 Login URL: ${window.location.origin}/login

IMPORTANT SECURITY NOTES:
• Please keep these credentials safe and confidential
• We recommend changing your password after your first login
• Never share your password with anyone

You can now access your artist dashboard to:
✓ Upload your songs
✓ Track your earnings
✓ Manage your profile
✓ View analytics

If you have any questions or need assistance, please don't hesitate to contact our support team.

Best regards,
LokSetu Music Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an automated message. Please do not reply to this email.
`
                        );

                        // Open Gmail compose in new tab
                        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${editableData.email || currentInquiry.email}&su=${subject}&body=${body}`;
                        window.open(gmailUrl, '_blank');
                      }}
                      style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '12px 24px',
                        borderRadius: '8px',
                        fontSize: '14px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.3s ease'
                      }}
                    >
                      <Mail size={18} />
                      Send to Email
                    </button>
                  </>
                ) : (
                  // Create/Edit mode - show Cancel/Back and action buttons
                  <>
                    <button className="btn-cancel" onClick={() => {
                      setShowAssignModal(false);
                      setIsEditMode(false);
                      setCurrentInquiry(null);
                      setEditableData({ fullName: '', email: '', phone: '', message: '', password: '' });
                      setAssignFormData({ email: '', password: '' });
                    }}>
                      {isEditMode ? '← Back' : 'Cancel'}
                    </button>
                    {isEditMode ? (
                      <button
                        className="btn-create"
                        onClick={handleUpdateInquiry}
                      >
                        <CheckCircle size={16} />
                        Update
                      </button>
                    ) : (
                      <button
                        className="btn-create"
                        onClick={submitAssignPassword}
                        disabled={!assignFormData.password || assignFormData.password.length < 6}
                      >
                        <CheckCircle size={16} />
                        Create Artist Account
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="modal-overlay" onClick={() => setShowSuccessModal(false)}>
            <div className="success-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="success-icon-wrapper">
                <CheckCircle size={64} className="success-icon" />
              </div>
              <h2 className="success-title">Artist Account Created Successfully!</h2>
              <div className="success-details">
                <div className="success-item">
                  <span className="success-label">Name:</span>
                  <span className="success-value">{successMessage.name}</span>
                </div>
                <div className="success-item">
                  <span className="success-label">Email:</span>
                  <span className="success-value">{successMessage.email}</span>
                </div>
                <div className="success-item">
                  <span className="success-label">Password:</span>
                  <span className="success-value">{successMessage.password}</span>
                </div>
              </div>
              <p className="success-message">
                The artist can now login with these credentials to access their dashboard.
              </p>
              <div className="success-modal-buttons">
                <button className="btn-success-ok" onClick={() => setShowSuccessModal(false)}>
                  OK
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
            <div className="confirm-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="confirm-icon-wrapper">
                <XCircle size={64} className="warning-icon" />
              </div>
              <h2 className="confirm-title">Delete Account?</h2>
              <p className="confirm-message">
                Are you sure you want to delete this account? This action cannot be undone.
              </p>
              <div className="confirm-modal-buttons">
                <button className="btn-cancel" onClick={() => {
                  setShowDeleteConfirm(false);
                  setInquiryToDelete(null);
                }}>
                  Cancel
                </button>
                <button className="btn-delete" onClick={confirmDeleteInquiry}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Song Details Modal */}
        {showSongDetailsModal && selectedSongDetails && (
          <div className="modal-overlay" onClick={() => setShowSongDetailsModal(false)}>
            <div className="song-details-modal glass-card-elevated" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Music size={28} style={{ color: 'var(--color-primary)' }} />
                    {selectedSongDetails.title}
                  </h2>
                  <p style={{ color: 'var(--color-text-secondary)', marginTop: '8px' }}>
                    by {selectedSongDetails.primaryArtist || selectedSongDetails.artistName}
                  </p>
                </div>
                <button className="modal-close" onClick={() => setShowSongDetailsModal(false)}>×</button>
              </div>

              <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {/* Cover Image */}
                {selectedSongDetails.coverImageURL && (
                  <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <img
                      src={selectedSongDetails.coverImageURL}
                      alt={selectedSongDetails.title}
                      style={{
                        maxWidth: '300px',
                        width: '100%',
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
                      }}
                    />
                  </div>
                )}

                {/* Song Information Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                  gap: '16px',
                  marginBottom: '24px'
                }}>
                  <div className="detail-card glass-card">
                    <h4 style={{ marginBottom: '12px', color: 'var(--color-primary)' }}>Basic Info</h4>
                    <div className="detail-item">
                      <span className="detail-label">Title:</span>
                      <span className="detail-value">{selectedSongDetails.title}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Artist:</span>
                      <span className="detail-value">{selectedSongDetails.primaryArtist || selectedSongDetails.artistName}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{selectedSongDetails.artistEmail || selectedSongDetails.uploadedBy}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Genre:</span>
                      <span className="detail-value">{selectedSongDetails.genre}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Language:</span>
                      <span className="detail-value">{selectedSongDetails.trackLanguage}</span>
                    </div>
                  </div>

                  <div className="detail-card glass-card">
                    <h4 style={{ marginBottom: '12px', color: 'var(--color-primary)' }}>Release Info</h4>
                    <div className="detail-item">
                      <span className="detail-label">Label:</span>
                      <span className="detail-value">{selectedSongDetails.label || 'Independent'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Production Year:</span>
                      <span className="detail-value">{selectedSongDetails.productionYear || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Release Date:</span>
                      <span className="detail-value">{selectedSongDetails.releaseDate || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Upload Date:</span>
                      <span className="detail-value">
                        {selectedSongDetails.uploadDate ? new Date(selectedSongDetails.uploadDate).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Approved Date:</span>
                      <span className="detail-value">
                        {selectedSongDetails.approvedDate ? new Date(selectedSongDetails.approvedDate).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>

                  <div className="detail-card glass-card">
                    <h4 style={{ marginBottom: '12px', color: 'var(--color-primary)' }}>Credits</h4>
                    <div className="detail-item">
                      <span className="detail-label">Composer:</span>
                      <span className="detail-value">{selectedSongDetails.composer || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Lyricist:</span>
                      <span className="detail-value">{selectedSongDetails.author || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Producer:</span>
                      <span className="detail-value">{selectedSongDetails.producer || 'N/A'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Arranger:</span>
                      <span className="detail-value">{selectedSongDetails.arranger || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="detail-card glass-card">
                    <h4 style={{ marginBottom: '12px', color: 'var(--color-primary)' }}>Statistics</h4>
                    <div className="detail-item">
                      <span className="detail-label">Downloads:</span>
                      <span className="detail-value">{selectedSongDetails.downloads || 0}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Last Downloaded:</span>
                      <span className="detail-value">
                        {selectedSongDetails.lastDownloaded
                          ? new Date(selectedSongDetails.lastDownloaded).toLocaleDateString()
                          : 'Never'}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Status:</span>
                      <span className="detail-value" style={{
                        color: selectedSongDetails.status === 'approved' ? '#10b981' :
                          selectedSongDetails.status === 'rejected' ? '#ef4444' : '#f59e0b',
                        fontWeight: '600'
                      }}>
                        {selectedSongDetails.status?.toUpperCase() || 'PENDING'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{
                  display: 'flex',
                  gap: '12px',
                  justifyContent: 'center',
                  marginTop: '24px',
                  paddingTop: '24px',
                  borderTop: '1px solid rgba(255,255,255,0.1)'
                }}>
                  <button
                    className="btn btn-success"
                    onClick={() => {
                      handlePlayAudio(selectedSongDetails);
                      setShowSongDetailsModal(false);
                    }}
                  >
                    <Play size={18} />
                    Play Song
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      handlePayment(selectedSongDetails);
                      setShowSongDetailsModal(false);
                    }}
                  >
                    <DollarSign size={18} />
                    Payment
                  </button>
                  <button
                    className="btn btn-info"
                    onClick={() => {
                      handleDownloadSong(selectedSongDetails);
                      setShowSongDetailsModal(false);
                    }}
                  >
                    <Download size={18} />
                    Download Audio
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Notification Toast */}
        {showNotification && (
          <div className={`notification-toast notification-${notificationType}`}>
            {notificationType === 'success' && <CheckCircle size={20} />}
            {notificationType === 'error' && <XCircle size={20} />}
            {notificationType === 'warning' && <Clock size={20} />}
            <span>{notificationMessage}</span>
          </div>
        )}
      </main>

      <style>{`
        .dashboard-layout {
          display: flex;
        }

        .stats-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .stats-grid-4 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .latest-inquiries-section {
          margin: 2rem 0;
          padding: 2rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 1rem;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .section-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          color: white;
        }

        .inquiry-table-container {
          overflow-x: auto;
        }

        .inquiry-table {
          width: 100%;
          border-collapse: collapse;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 0.5rem;
          overflow: hidden;
        }

        .inquiry-table thead {
          background: rgba(212, 76, 187, 0.1);
        }

        .inquiry-table th {
          padding: 1rem;
          text-align: left;
          font-weight: 600;
          font-size: 0.875rem;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 2px solid rgba(212, 76, 187, 0.3);
        }

        .inquiry-table tbody tr {
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .inquiry-row {
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .inquiry-row:hover {
          background: rgba(212, 76, 187, 0.05);
        }

        .inquiry-table td {
          padding: 1rem;
          font-size: 0.9375rem;
          color: rgba(255, 255, 255, 0.9);
        }

        .email-cell {
          color: rgba(255, 255, 255, 0.7);
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 0.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          display: inline-block;
        }

        .status-badge.pending {
          background: rgba(251, 191, 36, 0.2);
          color: #FBBF24;
        }

        .status-badge.completed {
          background: rgba(34, 197, 94, 0.2);
          color: #22C55E;
        }

        .no-inquiries {
          text-align: center;
          padding: 3rem;
          color: rgba(255, 255, 255, 0.5);
        }

        .no-inquiries svg {
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .stat-card {
          padding: var(--space-2xl);
          border-radius: var(--radius-xl);
          position: relative;
          overflow: hidden;
          transition: all var(--transition-base);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          opacity: 0.1;
          z-index: 0;
        }

        .stat-card.orange-gradient::before {
          background: linear-gradient(135deg, hsl(38, 92%, 50%), hsl(24, 95%, 53%));
        }

        .stat-card.pink-gradient::before {
          background: linear-gradient(135deg, hsl(330, 85%, 60%), hsl(350, 89%, 60%));
        }

        .stat-card.purple-gradient::before {
          background: linear-gradient(135deg, hsl(280, 85%, 60%), hsl(290, 70%, 65%));
        }

        .stat-card.green-gradient::before {
          background: linear-gradient(135deg, hsl(160, 84%, 39%), hsl(142, 76%, 56%));
        }

        .stat-card.clickable {
          cursor: pointer;
        }

        .stat-card.clickable:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .stat-card.clickable:hover::before {
          opacity: 0.15;
        }

        .stat-card.active {
          box-shadow: 0 0 0 2px var(--color-primary);
          border-color: var(--color-primary);
        }

        .stat-card.active::before {
          opacity: 0.2;
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-lg);
          position: relative;
          z-index: 1;
        }

        .stat-header h3 {
          font-size: 0.875rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin: 0;
          color: var(--color-text-primary);
        }

        .stat-header svg {
          opacity: 0.9;
        }

        .orange-gradient .stat-header svg {
          color: #FB923C;
        }

        .pink-gradient .stat-header svg {
          color: #F472B6;
        }

        .purple-gradient .stat-header svg {
          color: #C084FC;
        }

        .green-gradient .stat-header svg {
          color: #4ADE80;
        }

        .stat-number {
          font-size: 3rem;
          font-weight: 700;
          position: relative;
          z-index: 1;
          color: hsl(280, 85%, 60%);
          line-height: 1;
        }

        .card-content {
          padding: var(--space-2xl);
          margin-top: var(--space-xl);
          animation: fadeIn 0.3s ease-out;
        }

        .card-content h3 {
          font-size: 1.5rem;
          margin-bottom: var(--space-lg);
        }

        .content-table {
          overflow-x: auto;
        }

        .content-table table {
          width: 100%;
          border-collapse: collapse;
        }

        .content-table th {
          text-align: left;
          padding: var(--space-md);
          background: rgba(255, 255, 255, 0.05);
          border-bottom: 2px solid rgba(255, 255, 255, 0.1);
          font-weight: 600;
          color: var(--color-text-secondary);
          font-size: 0.875rem;
        }

        .content-table td {
          padding: var(--space-md);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .content-table tr:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .filter-dropdown {
          display: flex;
          align-items: center;
        }

        .filter-select {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: var(--color-text-primary);
          padding: var(--space-sm) var(--space-md);
          border-radius: var(--radius-lg);
          font-size: 0.875rem;
          cursor: pointer;
          transition: all var(--transition-base);
          font-family: inherit;
          min-width: 150px;
        }

        .filter-select:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .filter-select:focus {
          outline: none;
          border-color: var(--color-primary);
          box-shadow: 0 0 0 3px rgba(192, 132, 252, 0.1);
        }

        .filter-select option {
          background: rgba(30, 20, 50, 1);
          color: var(--color-text-primary);
        }

        .status-badge {
          display: inline-block;
          padding: var(--space-xs) var(--space-md);
          border-radius: var(--radius-lg);
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .status-pending {
          background: rgba(251, 146, 60, 0.15);
          color: #FB923C;
          border: 1px solid rgba(251, 146, 60, 0.3);
        }

        .status-completed {
          background: rgba(16, 185, 129, 0.15);
          color: #10B981;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .btn-icon {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: var(--color-text-primary);
          padding: var(--space-xs);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--transition-base);
          margin-right: var(--space-xs);
        }

        .btn-icon:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .btn-icon.success {
          background: linear-gradient(135deg, #10b981, #059669);
          border-color: #10b981;
          color: white;
        }

        .btn-icon.success:hover {
          background: linear-gradient(135deg, #059669, #047857);
          border-color: rgb(34, 197, 94);
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }

        .btn-icon.danger {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          border-color: #ef4444;
          color: white;
        }

        .btn-icon.danger:hover {
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          border-color: rgb(239, 68, 68);
          color: white;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
        }

        .btn-icon.info:hover {
          background: rgba(59, 130, 246, 0.2);
          border-color: rgb(59, 130, 246);
          color: rgb(59, 130, 246);
        }

        .badge-success {
          background: rgba(34, 197, 94, 0.2);
          color: rgb(74, 222, 128);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
        }

        .song-details-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .detail-card {
          background: rgba(255, 255, 255, 0.03);
          padding: var(--space-lg);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .detail-card h4 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: var(--space-md);
          color: var(--color-primary);
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: var(--space-xs) 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .detail-item:last-child {
          border-bottom: none;
        }

        .detail-item label {
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          font-weight: 500;
        }

        .detail-item span {
          color: var(--color-text-primary);
          font-size: 0.875rem;
        }

        .approval-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: center;
          margin-top: var(--space-xl);
        }

        .btn-success {
          background: linear-gradient(135deg, hsl(160, 84%, 39%), hsl(142, 76%, 56%));
          color: white;
          border: none;
          padding: var(--space-md) var(--space-2xl);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
          display: flex;
          align-items: center;
          gap: var(--space-xs);
        }

        .btn-success:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(34, 197, 94, 0.3);
        }

        .btn-danger {
          background: linear-gradient(135deg, hsl(0, 84%, 60%), hsl(350, 89%, 60%));
          color: white;
          border: none;
          padding: var(--space-md) var(--space-2xl);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
          display: flex;
          align-items: center;
          gap: var(--space-xs);
        }

        .btn-danger:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(239, 68, 68, 0.3);
        }

        .clickable-row {
          cursor: pointer;
        }

        .clickable-row:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(8px);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          padding: var(--space-xl);
          animation: fadeIn 0.2s ease-out;
        }

        .inquiry-modal-content {
          background: linear-gradient(135deg, 
            rgba(30, 20, 50, 0.98) 0%, 
            rgba(20, 15, 35, 0.98) 100%);
          border-radius: var(--radius-xl);
          width: 100%;
          max-width: 700px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          animation: slideUp 0.3s ease-out;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          padding: var(--space-2xl);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          background: rgba(30, 20, 50, 0.95);
          backdrop-filter: blur(10px);
          z-index: 10;
        }

        .modal-header h2 {
          margin: 0;
          font-size: 1.5rem;
          background: linear-gradient(135deg, #C084FC, #F472B6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .modal-close {
          background: transparent;
          border: none;
          color: var(--color-text-secondary);
          font-size: 2rem;
          cursor: pointer;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all var(--transition-base);
        }

        .modal-close:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
          transform: rotate(90deg);
        }

        .modal-body {
          padding: var(--space-2xl);
        }

        .inquiry-info-section,
        .password-section {
          margin-bottom: var(--space-2xl);
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: var(--space-lg);
          color: var(--color-primary);
          padding-bottom: var(--space-sm);
          border-bottom: 2px solid rgba(192, 132, 252, 0.3);
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-lg);
        }

        .info-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
        }

        .info-item.full-width {
          grid-column: 1 / -1;
        }

        .info-item label {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--color-text-secondary);
        }

        .info-value {
          background: rgba(255, 255, 255, 0.05);
          padding: var(--space-md);
          border-radius: var(--radius-lg);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
          font-size: 0.95rem;
          min-height: 44px;
          display: flex;
          align-items: center;
        }

        .info-value.message-value {
          min-height: 80px;
          align-items: flex-start;
          line-height: 1.5;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
        }

        .form-group label {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .required {
          color: #F87171;
          margin-left: 4px;
        }

        .password-input {
          background: rgba(255, 255, 255, 0.05);
          border: 2px solid rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
          padding: var(--space-md);
          border-radius: var(--radius-lg);
          font-size: 1rem;
          transition: all var(--transition-base);
          font-family: inherit;
        }

        .password-input:focus {
          outline: none;
          border-color: var(--color-primary);
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 0 0 4px rgba(192, 132, 252, 0.1);
        }

        .password-input::placeholder {
          color: var(--color-text-secondary);
          opacity: 0.5;
        }

        .editable-input,
        .editable-textarea {
          background: rgba(255, 255, 255, 0.08);
          border: 2px solid rgba(192, 132, 252, 0.3);
          color: var(--color-text-primary);
          padding: var(--space-md);
          border-radius: var(--radius-lg);
          font-size: 0.95rem;
          transition: all var(--transition-base);
          font-family: inherit;
          width: 100%;
        }

        .editable-input:focus,
        .editable-textarea:focus {
          outline: none;
          border-color: var(--color-primary);
          background: rgba(255, 255, 255, 0.12);
          box-shadow: 0 0 0 4px rgba(192, 132, 252, 0.15);
        }

        .editable-input::placeholder,
        .editable-textarea::placeholder {
          color: var(--color-text-secondary);
          opacity: 0.6;
        }

        .editable-textarea {
          resize: vertical;
          min-height: 80px;
          line-height: 1.5;
        }

        .input-hint {
          font-size: 0.75rem;
          color: var(--color-text-secondary);
          font-style: italic;
        }

        .warning-box {
          background: rgba(251, 146, 60, 0.1);
          border: 1px solid rgba(251, 146, 60, 0.3);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          display: flex;
          gap: var(--space-md);
          margin-top: var(--space-lg);
        }

        .warning-icon {
          font-size: 1.5rem;
          line-height: 1;
        }

        .warning-content {
          flex: 1;
        }

        .warning-content strong {
          display: block;
          margin-bottom: var(--space-xs);
          color: #FB923C;
        }

        .warning-content ul {
          margin: var(--space-sm) 0 0 0;
          padding-left: var(--space-lg);
          color: var(--color-text-secondary);
          font-size: 0.875rem;
        }

        .warning-content li {
          margin-bottom: var(--space-xs);
        }

        .modal-footer {
          padding: var(--space-xl) var(--space-2xl);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: flex-end;
          gap: var(--space-md);
          position: sticky;
          bottom: 0;
          background: rgba(30, 20, 50, 0.95);
          backdrop-filter: blur(10px);
        }

        .btn-cancel {
          background: transparent;
          border: 2px solid rgba(255, 255, 255, 0.2);
          color: var(--color-text-primary);
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
          font-size: 1rem;
          width: 150px;
          height: 44px;
        }

        .btn-cancel:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
        }

        .btn-create {
          background: linear-gradient(135deg, #10B981, #059669);
          color: white;
          border: none;
          padding: var(--space-md) var(--space-2xl);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 0.95rem;
        }

        .btn-create:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
        }

        .btn-create:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Success Modal Styles */
        .success-modal-content {
          background: linear-gradient(135deg, 
            rgba(30, 20, 50, 0.98) 0%, 
            rgba(20, 15, 35, 0.98) 100%);
          border-radius: var(--radius-xl);
          width: 100%;
          max-width: 500px;
          padding: var(--space-3xl);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(16, 185, 129, 0.3);
          animation: slideUp 0.3s ease-out;
          text-align: center;
        }

        .success-icon-wrapper {
          margin-bottom: var(--space-xl);
          animation: scaleIn 0.5s ease-out;
        }

        @keyframes scaleIn {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        .success-icon {
          color: #10B981;
          filter: drop-shadow(0 0 20px rgba(16, 185, 129, 0.5));
        }

        .success-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: var(--space-xl);
          background: linear-gradient(135deg, #10B981, #059669);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .success-details {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-lg);
          padding: var(--space-lg);
          margin-bottom: var(--space-lg);
          text-align: left;
        }

        .success-item {
          display: flex;
          justify-content: space-between;
          padding: var(--space-sm) 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .success-item:last-child {
          border-bottom: none;
        }

        .success-label {
          font-weight: 600;
          color: var(--color-text-secondary);
          font-size: 0.875rem;
        }

        .success-value {
          font-weight: 600;
          color: var(--color-text-primary);
          font-size: 0.875rem;
        }

        .success-message {
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          margin-bottom: var(--space-xl);
          line-height: 1.5;
        }

        .success-modal-buttons {
          display: flex;
          gap: var(--space-md);
          justify-content: center;
          flex-wrap: nowrap;
          align-items: center;
        }

        .btn-send-email {
          background: linear-gradient(135deg, #6366F1, #4F46E5);
          color: white;
          border: none;
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
          font-size: 1rem;
          width: 150px;
          height: 44px;
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          justify-content: center;
        }

        .btn-send-email:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(99, 102, 241, 0.4);
        }

        .btn-send-email:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-success-ok {
          background: linear-gradient(135deg, #10B981, #059669);
          color: white;
          border: none;
          padding: var(--space-md) var(--space-lg);
          border-radius: var(--radius-lg);
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-base);
          font-size: 1rem;
          width: 150px;
          height: 44px;
        }

        .btn-success-ok:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
        }

        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .stats-grid-3,
          .stats-grid-4 {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          /* Force proper width containment */
          .dashboard-layout {
            overflow-x: hidden !important;
            width: 100% !important;
            max-width: 100vw !important;
          }

          .dashboard-main {
            margin-left: 0 !important;
            padding: var(--space-md) !important;
            padding-top: 5rem !important;
            width: 100% !important;
            max-width: 100vw !important;
            overflow-x: hidden !important;
            box-sizing: border-box !important;
          }

          /* Stats grid - single column on mobile */
          .stats-grid,
          .stats-grid-3,
          .stats-grid-4 {
            grid-template-columns: 1fr !important;
            gap: var(--space-md) !important;
            width: 100% !important;
          }

          /* Stat cards - proper mobile sizing */
          .stat-card {
            padding: var(--space-lg) !important;
            margin: 0 !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }

          .stat-number {
            font-size: 2rem !important;
          }

          .stat-header h3 {
            font-size: 0.875rem !important;
          }

          /* Cards and containers - no overflow */
          .glass-card {
            width: 100% !important;
            max-width: 100% !important;
            padding: var(--space-md) !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }

          /* Table containers - horizontal scroll */
          .table-container {
            width: 100% !important;
            max-width: 100% !important;
            overflow-x: auto !important;
            -webkit-overflow-scrolling: touch !important;
            border-radius: var(--radius-lg) !important;
          }

          .table {
            min-width: 600px !important;
          }

          /* Inquiry modal - mobile friendly */
          .inquiry-modal-content {
            max-width: 100% !important;
            width: 100% !important;
            max-height: 95vh !important;
            border-radius: var(--radius-lg) !important;
            margin: var(--space-sm) !important;
            padding: var(--space-md) !important;
          }

          .info-grid {
            grid-template-columns: 1fr !important;
            gap: var(--space-md) !important;
          }

          /* Modal sections */
          .modal-header,
          .modal-body,
          .modal-footer {
            padding: var(--space-md) !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }

          .modal-header h2 {
            font-size: 1.25rem !important;
          }

          .modal-footer {
            flex-direction: column-reverse !important;
            gap: var(--space-sm) !important;
          }

          /* Buttons - full width on mobile */
          .btn-cancel,
          .btn-create,
          .btn-primary,
          .btn-success,
          .btn-danger {
            width: 100% !important;
            justify-content: center !important;
            padding: 0.875rem 1.5rem !important;
            font-size: 0.9375rem !important;
          }

          /* Action buttons - touch friendly */
          .action-btn {
            min-width: 40px !important;
            min-height: 40px !important;
            padding: 0.625rem !important;
          }

          /* Search and filters - stack properly */
          .search-box {
            width: 100% !important;
            max-width: 100% !important;
            margin-bottom: var(--space-md) !important;
          }

          .filter-buttons {
            flex-wrap: wrap !important;
            gap: var(--space-sm) !important;
          }

          .filter-btn {
            flex: 1 1 calc(50% - var(--space-sm)) !important;
            min-width: 120px !important;
          }

          /* Dashboard header */
          .dashboard-header {
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: var(--space-md) !important;
            margin-bottom: var(--space-lg) !important;
            padding-bottom: var(--space-md) !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
          }

          .dashboard-header h1 {
            font-size: 1.75rem !important;
          }

          .text-secondary {
            font-size: 0.875rem !important;
          }

          /* Song details cards - proper spacing */
          .song-details {
            gap: var(--space-sm) !important;
          }

          .song-icon {
            width: 40px !important;
            height: 40px !important;
            min-width: 40px !important;
          }

          /* Form groups */
          .form-group {
            margin-bottom: var(--space-md) !important;
          }

          .form-grid {
            grid-template-columns: 1fr !important;
          }

          /* No horizontal scroll */
          * {
            max-width: 100% !important;
          }

          /* Ensure images don't overflow */
          img {
            max-width: 100% !important;
            height: auto !important;
          }

          /* Badge sizing */
          .badge {
            font-size: 0.6875rem !important;
            padding: 0.25rem 0.625rem !important;
          }

          /* Notice banners */
          .notice-banner {
            font-size: 0.875rem !important;
            padding: var(--space-md) !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }

          /* Notification toast - mobile position */
          .notification-toast {
            top: 1rem !important;
            right: 1rem !important;
            left: 1rem !important;
            max-width: calc(100vw - 2rem) !important;
          }
        }

        /* Notification Toast Styles */
        .notification-toast {
          position: fixed;
          top: 24px;
          right: 24px;
          padding: 16px 24px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.875rem;
          font-weight: 500;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
          backdrop-filter: blur(10px);
          z-index: 10000;
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .notification-success {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.2) 100%);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #10b981;
        }

        .notification-error {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(220, 38, 38, 0.2) 100%);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
        }

        .notification-warning {
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(217, 119, 6, 0.2) 100%);
          border: 1px solid rgba(245, 158, 11, 0.3);
          color: #f59e0b;
        }

        /* Confirm Modal Styles */
        .confirm-modal-content {
          background: rgba(17, 24, 39, 0.7);
          backdrop-filter: blur(24px) saturate(180%);
          -webkit-backdrop-filter: blur(24px) saturate(180%);
          border-radius: 24px;
          padding: 48px;
          max-width: 480px;
          width: 90%;
          text-align: center;
          box-shadow: 
            0 25px 50px -12px rgba(0, 0, 0, 0.8),
            inset 0 1px 0 0 rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.1);
          position: relative;
          overflow: hidden;
        }

        .confirm-modal-content::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(139, 92, 246, 0.05) 0%, rgba(236, 72, 153, 0.05) 100%);
          opacity: 1;
          z-index: 0;
        }

        .confirm-modal-content > * {
          position: relative;
          z-index: 1;
        }

        .confirm-icon-wrapper {
          margin-bottom: 28px;
          display: flex;
          justify-content: center;
        }

        .warning-icon {
          color: #ef4444;
          filter: drop-shadow(0 0 20px rgba(239, 68, 68, 0.4));
          animation: pulseGlow 2s ease-in-out infinite;
        }

        @keyframes pulseGlow {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
            filter: drop-shadow(0 0 20px rgba(239, 68, 68, 0.4));
          }
          50% {
            opacity: 0.85;
            transform: scale(1.08);
            filter: drop-shadow(0 0 30px rgba(239, 68, 68, 0.6));
          }
        }

        .confirm-title {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 16px;
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.02em;
        }

        .confirm-message {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.875rem;
          line-height: 1.6;
          margin-bottom: 32px;
        }

        .confirm-modal-buttons {
          display: flex;
          gap: 16px;
          justify-content: center;
        }

        .btn-delete {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          border: none;
          padding: 14px 36px;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);
        }

        .btn-delete:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(239, 68, 68, 0.5);
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
        }

        .btn-delete:active {
          transform: translateY(0);
        }

        /* Song Details Modal Styles */
        .song-details-modal {
          width: 90%;
          max-width: 900px;
          max-height: 85vh;
          overflow: hidden;
          border-radius: 16px;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .song-details-modal .modal-header {
          padding: 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .song-details-modal .modal-body {
          padding: 24px;
        }

        .detail-card {
          padding: 16px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .detail-card h4 {
          margin: 0 0 12px 0;
          font-size: 1rem;
          font-weight: 600;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .detail-item:last-child {
          border-bottom: none;
        }

        .detail-label {
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          font-weight: 500;
        }

        .detail-value {
          color: var(--color-text-primary);
          font-size: 0.875rem;
          font-weight: 600;
          text-align: right;
        }

        /* Action Button Styles */
        .btn-icon.primary {
          background: linear-gradient(135deg, #8b5cf6, #6d28d9);
          color: white;
        }

        .btn-icon.primary:hover {
          background: linear-gradient(135deg, #7c3aed, #5b21b6);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
        }

        .btn-icon.info {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
        }

        .btn-icon.info:hover {
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }

        .btn.btn-success {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn.btn-success:hover {
          background: linear-gradient(135deg, #059669, #047857);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
          transform: translateY(-2px);
        }

        .btn.btn-primary {
          background: linear-gradient(135deg, #8b5cf6, #6d28d9);
          color: white;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn.btn-primary:hover {
          background: linear-gradient(135deg, #7c3aed, #5b21b6);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
          transform: translateY(-2px);
        }

        .btn.btn-info {
          background: linear-gradient(135deg, #3b82f6, #2563eb);
          color: white;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          border: none;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn.btn-info:hover {
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
