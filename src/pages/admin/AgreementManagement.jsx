import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { FileText, Plus, Search, Eye, Edit2, Trash2, Download, Calendar, User, Mail, Phone, CheckCircle } from 'lucide-react';
import { database } from '../../firebase';
import { ref, get, set, remove, push } from 'firebase/database';
import jsPDF from 'jspdf';

const PREMIUM_TEMPLATE = `Music Agreement

This Agreement is entered into on _____________ 

BETWEEN

Company Name: ______________________________
Registered Address: __________________________________
Contact Email: _______________________________________



AND

Artist Name: ______________________________________
Phone Number: _____________________________________
Emial : ___________________________________________
PAN : _______________________



The Label and the Artist shall individually be referred to as a “Party” and collectively as the “Parties.”

1. PURPOSE & ENGAGEMENT

The Artist agrees to onboard with the Label under a Premium & Dedicated Artist Program, where the Label shall exclusively manage the distribution, promotion, branding, monetization, and growth of the Artist’s music content across digital platforms worldwide.

2. CONTENT OWNERSHIP & WARRANTY

2.1 The Artist represents and warrants that:

All content (audio, video, lyrics, compositions, artwork) is 100% original.

No third-party rights, samples, beats, or copyrighted material are used without proper authorization.

2.2 The Artist shall be solely responsible for any copyright claim, legal notice, strike, or dispute and agrees to indemnify and hold harmless the Label against any losses, damages, or legal expenses.

3. EXCLUSIVE RIGHTS GRANTED TO LABEL

The Artist hereby grants the Label exclusive, worldwide, royalty-based rights to:

Distribute and monetize the content on all current and future digital platforms including but not limited to:

Spotify

Apple Music

YouTube (Content ID, Official Artist Channel)

Amazon Music

JioSaavn, Gaana, Wynk

Instagram / Facebook / Shorts / Reels

Run paid promotions, ad campaigns, playlist pitching, influencer marketing, and PR activities.

Create promotional materials including posters, thumbnails, reels, shorts, trailers, and teasers.

Register content with digital rights management and monetization systems.

4. PREMIUM DEDICATED SUPPORT

Under this Agreement, the Artist shall receive:

Dedicated Label Support & Artist Management

Release Strategy & Branding Guidance

Priority Distribution & Faster Releases

Marketing & Promotion Planning

Revenue Transparency & Reporting

5. REVENUE SHARING & PAYMENTS

5.1 Net revenue generated from all platforms shall be shared as follows:

Artist Share: ____%
Label Share: ____%

5.2 Revenue calculation shall be done after:

Platform commissions

Taxes (GST/TDS if applicable)

Distribution or service charges

5.3 Payments shall be made every ___ months via Bank Transfer / UPI.

6. EXCLUSIVITY & DEDICATION

During the Agreement term, the Artist shall not distribute the same content through any other label, distributor, or third party.

The Artist may promote the content on personal social media accounts with proper credit to the Label.

7. AGREEMENT TERM

This Agreement shall remain valid for a period of 20 years from the Effective Date.

Rights granted to the Label shall continue for content released during the term, even after termination, unless mutually agreed otherwise in writing.

8. TERMINATION

8.1 Either Party may terminate this Agreement in case of:

Breach of terms

Fraud, misrepresentation, or illegal activity

8.2 Upon termination:

Already released content shall remain live and monetized by the Label.

Pending revenues shall be settled as per reporting cycle.

9. CONFIDENTIALITY

Both Parties agree to keep all financial terms, strategies, and internal communications strictly confidential.

10. GOVERNING LAW & JURISDICTION

This Agreement shall be governed by the laws of India.

Any dispute shall be subject to the exclusive jurisdiction of Sangli Courts.

11. ENTIRE AGREEMENT

This document constitutes the entire and final agreement between the Parties and supersedes all prior discussions or understandings.
Any amendment must be in writing and signed by both Parties.

`;

const AgreementManagement = () => {
    const [agreements, setAgreements] = useState([]);
    const [artists, setArtists] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedAgreement, setSelectedAgreement] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all'); // all, active, expired, terminated
    const [showNotification, setShowNotification] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [notificationType, setNotificationType] = useState('success');

    const [formData, setFormData] = useState({
        artistId: '',
        artistName: '',
        artistEmail: '',
        artistPhone: '',
        agreementType: 'premium_dedicated', // premium_dedicated, music_distribution, exclusive_rights, revenue_share
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0],
        revenueShare: '70', // Default 70% to artist, 30% to platform
        paymentMonths: '1', // Default payment every 1 month
        terms: PREMIUM_TEMPLATE,
        specialClauses: '',
        status: 'active', // active, expired, terminated
        artistAddress: '',
        artistPan: '',
        companyName: 'Loksetu Music Platfrom',
        companyAddress: 'Sangli',
        companyEmail: 'Loksetumedia@gmail.com',
        adminSignature: '',
        artistSignature: ''
    });

    // Load agreements and artists on mount
    useEffect(() => {
        loadAgreements();
        loadArtists();
    }, []);

    const loadAgreements = async () => {
        try {
            const agreementsRef = ref(database, 'agreements');
            const snapshot = await get(agreementsRef);

            if (snapshot.exists()) {
                const data = snapshot.val();
                const agreementsArray = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                }));
                setAgreements(agreementsArray);
            } else {
                setAgreements([]);
            }
        } catch (error) {
            console.error('Error loading agreements:', error);
            showNotif('Error loading agreements', 'error');
        }
    };

    const loadArtists = async () => {
        try {
            const artistsRef = ref(database, 'artist');
            const snapshot = await get(artistsRef);

            if (snapshot.exists()) {
                const data = snapshot.val();
                const artistsArray = Object.keys(data).map(key => ({
                    id: key,
                    ...data[key]
                })).filter(artist => artist.profileCompleted === true);
                setArtists(artistsArray);
            } else {
                setArtists([]);
            }
        } catch (error) {
            console.error('Error loading artists:', error);
        }
    };

    const showNotif = (message, type = 'success') => {
        setNotificationMessage(message);
        setNotificationType(type);
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
    };

    const handleArtistSelect = (e) => {
        const artistId = e.target.value;
        const selectedArtist = artists.find(artist => artist.id === artistId);

        if (selectedArtist) {
            // Auto-fill details in the template
            let updatedTerms = PREMIUM_TEMPLATE;

            // 1. Platform Details (Remove "Label / " prefix)
            updatedTerms = updatedTerms.replace('Company Name: ______________________________', `Company Name: ${formData.companyName}`);
            updatedTerms = updatedTerms.replace('Registered Address: __________________________________', `Registered Address: ${formData.companyAddress}`);
            updatedTerms = updatedTerms.replace('Contact Email: _______________________________________', `Contact Email: ${formData.companyEmail}`);

            // 2. Artist Details (Phone Number instead of Address)
            updatedTerms = updatedTerms.replace('Artist Name: ______________________________________', `Artist Name: ${selectedArtist.name || ''}`);
            updatedTerms = updatedTerms.replace('Phone Number: _____________________________________', `Phone Number: ${selectedArtist.phone || ''}`);
            updatedTerms = updatedTerms.replace('Emial : ___________________________________________', `Emial : ${selectedArtist.email || ''}`);
            updatedTerms = updatedTerms.replace('PAN : _______________________', `PAN : ${selectedArtist.pan || ''}`);

            // 3. Dates and Payment Terms
            const today = new Date().toLocaleDateString('en-IN');
            updatedTerms = updatedTerms.replace('entered into on _____________', `entered into on ${today}`);

            // Fill revenue shares from form input
            const artistShare = formData.revenueShare || '70';
            const labelShare = 100 - parseInt(artistShare);
            updatedTerms = updatedTerms.replace('Artist Share: ____%', `Artist Share: ${artistShare}%`);
            updatedTerms = updatedTerms.replace('Label Share: ____%', `Label Share: ${labelShare}%`);

            // Fill payment frequency from form input
            const paymentMonths = formData.paymentMonths || '1';
            updatedTerms = updatedTerms.replace('Payments shall be made every ___ months', `Payments shall be made every ${paymentMonths} months`);

            setFormData({
                ...formData,
                artistId: artistId,
                artistName: selectedArtist.name || '',
                artistEmail: selectedArtist.email || '',
                artistPhone: selectedArtist.phone || '',
                artistAddress: selectedArtist.address || '',
                artistPan: selectedArtist.pan || '',
                terms: updatedTerms
            });
        } else {
            setFormData({
                ...formData,
                artistId: '',
                artistName: '',
                artistEmail: '',
                artistPhone: '',
                artistAddress: '',
                artistPan: '',
                terms: PREMIUM_TEMPLATE
            });
        }
    };

    const handleAdminSignatureUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                showNotif('Please upload an image file (JPG, PNG, etc.), not a PDF', 'error');
                e.target.value = ''; // Clear the input
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    adminSignature: reader.result
                }));
                showNotif('Signature uploaded successfully!', 'success');
            };
            reader.onerror = () => {
                showNotif('Error reading file. Please try again.', 'error');
            };
            reader.readAsDataURL(file);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        // Update formData
        setFormData(prev => {
            const newFormData = {
                ...prev,
                [name]: value
            };

            // If revenue share or payment months changed and artist is selected, update agreement preview
            if ((name === 'revenueShare' || name === 'paymentMonths') && prev.artistId) {
                const selectedArtist = artists.find(artist => artist.id === prev.artistId);
                if (selectedArtist) {
                    let updatedTerms = PREMIUM_TEMPLATE;

                    // Platform Details
                    updatedTerms = updatedTerms.replace('Company Name: ______________________________', `Company Name: ${prev.companyName}`);
                    updatedTerms = updatedTerms.replace('Registered Address: __________________________________', `Registered Address: ${prev.companyAddress}`);
                    updatedTerms = updatedTerms.replace('Contact Email: _______________________________________', `Contact Email: ${prev.companyEmail}`);

                    // Artist Details
                    updatedTerms = updatedTerms.replace('Artist Name: ______________________________________', `Artist Name: ${selectedArtist.name || ''}`);
                    updatedTerms = updatedTerms.replace('Phone Number: _____________________________________', `Phone Number: ${selectedArtist.phone || ''}`);
                    updatedTerms = updatedTerms.replace('Emial : ___________________________________________', `Emial : ${selectedArtist.email || ''}`);
                    updatedTerms = updatedTerms.replace('PAN : _______________________', `PAN : ${selectedArtist.pan || ''}`);

                    // Dates and Payment Terms - use NEW values
                    const today = new Date().toLocaleDateString('en-IN');
                    updatedTerms = updatedTerms.replace('entered into on _____________', `entered into on ${today}`);

                    const artistShare = name === 'revenueShare' ? value : (prev.revenueShare || '70');
                    const labelShare = 100 - parseInt(artistShare);
                    updatedTerms = updatedTerms.replace('Artist Share: ____%', `Artist Share: ${artistShare}%`);
                    updatedTerms = updatedTerms.replace('Label Share: ____%', `Label Share: ${labelShare}%`);

                    const paymentMonths = name === 'paymentMonths' ? value : (prev.paymentMonths || '1');
                    updatedTerms = updatedTerms.replace('Payments shall be made every ___ months', `Payments shall be made every ${paymentMonths} months`);

                    // Signatures
                    const labelSigIndex = updatedTerms.indexOf('For the Label');
                    if (labelSigIndex !== -1) {
                        const beforeLabel = updatedTerms.substring(0, labelSigIndex);
                        let afterLabel = updatedTerms.substring(labelSigIndex);

                        afterLabel = afterLabel.replace('Name: ___________________________', `Name: ${prev.companyName}`);
                        afterLabel = afterLabel.replace('Date: ___________________________', `Date: ${today}`);

                        const artistSigIndex = afterLabel.indexOf('Artist', 20);
                        if (artistSigIndex !== -1) {
                            const beforeArtist = afterLabel.substring(0, artistSigIndex);
                            let afterArtist = afterLabel.substring(artistSigIndex);

                            afterArtist = afterArtist.replace('Name: ___________________________', `Name: ${selectedArtist.name || ''}`);
                            afterArtist = afterArtist.replace('Date: ___________________________', `Date: ${today}`);

                            updatedTerms = beforeLabel + beforeArtist + afterArtist;
                        } else {
                            updatedTerms = beforeLabel + afterLabel;
                        }
                    }

                    newFormData.terms = updatedTerms;
                }
            }

            if (name === 'agreementType' && value === 'premium_dedicated') {
                newFormData.terms = PREMIUM_TEMPLATE;
            }

            return newFormData;
        });
    };

    const handleCreateAgreement = async () => {
        // Validation
        if (!formData.artistId || !formData.startDate || !formData.endDate) {
            showNotif('Please fill all required fields', 'error');
            return;
        }

        if (new Date(formData.endDate) <= new Date(formData.startDate)) {
            showNotif('End date must be after start date', 'error');
            return;
        }

        try {
            const agreementsRef = ref(database, 'agreements');
            const newAgreementRef = push(agreementsRef);

            const agreementData = {
                ...formData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                createdBy: 'admin',
                agreementNumber: `AGR-${Date.now()}`,
            };

            await set(newAgreementRef, agreementData);

            showNotif('Agreement created successfully!', 'success');

            // Generate PDF and send email
            setTimeout(() => {
                sendAgreementEmail(agreementData);
            }, 500);

            setShowCreateModal(false);
            resetForm();
            loadAgreements();
        } catch (error) {
            console.error('Error creating agreement:', error);
            showNotif('Error creating agreement', 'error');
        }
    };

    const handleDeleteAgreement = async (agreementId) => {
        if (!window.confirm('Are you sure you want to delete this agreement?')) {
            return;
        }

        try {
            const agreementRef = ref(database, `agreements/${agreementId}`);
            await remove(agreementRef);

            showNotif('Agreement deleted successfully!', 'success');
            loadAgreements();
        } catch (error) {
            console.error('Error deleting agreement:', error);
            showNotif('Error deleting agreement', 'error');
        }
    };

    const handleUpdateStatus = async (agreementId, newStatus) => {
        try {
            const agreementRef = ref(database, `agreements/${agreementId}`);
            const agreement = agreements.find(a => a.id === agreementId);

            await set(agreementRef, {
                ...agreement,
                status: newStatus,
                updatedAt: new Date().toISOString()
            });

            showNotif(`Agreement ${newStatus} successfully!`, 'success');
            loadAgreements();
        } catch (error) {
            console.error('Error updating agreement:', error);
            showNotif('Error updating agreement', 'error');
        }
    };

    const handleViewAgreement = (agreement) => {
        setSelectedAgreement(agreement);
        setShowViewModal(true);
    };


    const generateAgreementPDF = (agreement) => {
        const doc = new jsPDF();

        // Set document properties
        doc.setProperties({
            title: agreement.agreementType === 'premium_dedicated' ? `Premium Artist Agreement - ${agreement.agreementNumber}` : `Agreement - ${agreement.agreementNumber}`,
            subject: 'Artist Agreement',
            author: 'LokSetu Music Platform',
            keywords: 'agreement, artist, music, premium',
            creator: 'LokSetu Music Admin'
        });

        if (agreement.agreementType === 'premium_dedicated') {
            // --- PREMIUM TEMPLATE LOGIC ---

            // Add Blue Border
            doc.setDrawColor(33, 33, 33); // soft black color
            doc.setLineWidth(1.5);
            doc.rect(10, 10, 190, 277); // Page border
            doc.setDrawColor(0, 0, 0); // Reset draw color

            // Use Times font for formal look
            doc.setFont('times', 'bold');

            // Title
            doc.setFontSize(20);
            doc.text('PREMIUM & DEDICATED', 105, 30, { align: 'center' });
            doc.text('MUSIC ARTIST ONBOARDING AGREEMENT', 105, 40, { align: 'center' });

            doc.setFontSize(12);
            doc.setFont('times', 'italic');
            doc.text('(Label to Artist Exclusive Agreement)', 105, 50, { align: 'center' });

            let yPos = 70;
            doc.setFont('times', 'normal');
            doc.setFontSize(11);

            // Content from Terms field
            const splitText = doc.splitTextToSize(agreement.terms, 170);

            // Print terms line by line
            splitText.forEach(line => {
                // Check for page breaks
                if (yPos > 270) {
                    doc.addPage();
                    // Re-draw border on new page (same as first page)
                    doc.setDrawColor(33, 33, 33); // soft black color
                    doc.setLineWidth(1.5);
                    doc.rect(10, 10, 190, 277);
                    doc.setDrawColor(0, 0, 0);
                    yPos = 30;
                }

                // Bold headers detection (simple heuristic)
                if (line.match(/^\d+\./) || line === 'BETWEEN' || line === 'AND' || line === 'Signatures:') {
                    doc.setFont('times', 'bold');
                } else {
                    doc.setFont('times', 'normal');
                }

                doc.text(line, 20, yPos);
                yPos += 6;
            });

            // Signatures Images (if available) - Append at the end with bottom margin
            if (agreement.adminSignature || agreement.artistSignature) {
                // Check if we need new page (leave more space at bottom for signatures)
                if (yPos > 210) {
                    doc.addPage();
                    doc.setDrawColor(33, 33, 33); // soft black color
                    doc.setLineWidth(1.5);
                    doc.rect(10, 10, 190, 277);
                    doc.setDrawColor(0, 0, 0);
                    yPos = 30;
                }
                yPos += 15; // Add more top margin for signature section

                // Signature Section
                doc.setFontSize(11);
                doc.setFont('times', 'bold');
                doc.text('Signatures:', 20, yPos);
                yPos += 8;

                // Admin/Label Signature (Left side)
                doc.setFontSize(10);
                doc.setFont('times', 'normal');
                doc.text('For the Label', 20, yPos);
                yPos += 5;
                doc.text(`Name: ${agreement.companyName || 'Loksetu Music Platfrom'}`, 20, yPos);
                yPos += 5;

                if (agreement.adminSignature) {
                    try {
                        doc.text('Signature:', 20, yPos);
                        yPos += 2;
                        doc.addImage(agreement.adminSignature, 'PNG', 20, yPos, 50, 15);
                        yPos += 20; // Increased spacing after signature
                    } catch (e) {
                        console.error('Error adding admin signature', e);
                        doc.text('Signature: ______________________', 20, yPos);
                        yPos += 5;
                    }
                } else {
                    doc.text('Signature: ______________________', 20, yPos);
                    yPos += 5;
                }

                doc.text(`Date: ${new Date(agreement.createdAt).toLocaleDateString('en-IN')}`, 20, yPos);

                // Artist Signature (Right side - same level)
                const artistYStart = yPos - 37; // Adjust to align with Label section start
                doc.text('Artist', 120, artistYStart);
                doc.text(`Name: ${agreement.artistName}`, 120, artistYStart + 5);

                if (agreement.artistSignature) {
                    try {
                        doc.text('Signature:', 120, artistYStart + 10);
                        doc.addImage(agreement.artistSignature, 'PNG', 120, artistYStart + 12, 50, 15);
                    } catch (e) {
                        console.error('Error adding artist signature', e);
                        doc.text('Signature: ______________________', 120, artistYStart + 10);
                    }
                } else {
                    doc.text('Signature: ______________________', 120, artistYStart + 10);
                }

                doc.text(`Date: ${new Date(agreement.updatedAt || agreement.createdAt).toLocaleDateString('en-IN')}`, 120, artistYStart + 27);
            }

        } else {
            // --- STANDARD TEMPLATE LOGIC ---

            // Header - Company Name
            doc.setFillColor(182, 66, 239); // Purple color
            doc.rect(0, 0, 210, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('LOKSETU MUSIC PLATFORM', 105, 12, { align: 'center' });
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.text('Artist Agreement Document', 105, 19, { align: 'center' });

            // Reset text color
            doc.setTextColor(0, 0, 0);

            // Agreement Number and Status
            let yPos = 35;
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text(`Agreement #: ${agreement.agreementNumber}`, 20, yPos);

            // Status badge
            const statusColor = agreement.status === 'active' ? [16, 185, 129] :
                agreement.status === 'expired' ? [245, 158, 11] : [239, 68, 68];
            doc.setFillColor(...statusColor);
            doc.roundedRect(150, yPos - 4, 40, 7, 2, 2, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(10);
            doc.text(agreement.status.toUpperCase(), 170, yPos, { align: 'center' });
            doc.setTextColor(0, 0, 0);

            // Divider line
            yPos += 8;
            doc.setDrawColor(200, 200, 200);
            doc.line(20, yPos, 190, yPos);
            yPos += 10;

            // Agreement Type
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text('Agreement Type:', 20, yPos);
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(12);
            doc.text(agreement.agreementType.replace(/_/g, ' ').toUpperCase(), 70, yPos);
            yPos += 12;

            // Artist Information Section
            doc.setFillColor(240, 240, 240);
            doc.rect(20, yPos, 170, 8, 'F');
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('ARTIST INFORMATION', 22, yPos + 5);
            yPos += 15;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.text(`Name:`, 25, yPos);
            doc.text(agreement.artistName, 60, yPos);
            yPos += 7;

            doc.text(`Email:`, 25, yPos);
            doc.text(agreement.artistEmail, 60, yPos);
            yPos += 7;

            doc.text(`Phone:`, 25, yPos);
            doc.text(agreement.artistPhone || 'Not provided', 60, yPos);
            yPos += 12;

            // Agreement Terms Section
            doc.setFillColor(240, 240, 240);
            doc.rect(20, yPos, 170, 8, 'F');
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('AGREEMENT TERMS', 22, yPos + 5);
            yPos += 15;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(11);
            doc.text(`Start Date:`, 25, yPos);
            doc.text(new Date(agreement.startDate).toLocaleDateString('en-IN'), 60, yPos);
            yPos += 7;

            doc.text(`End Date:`, 25, yPos);
            doc.text(new Date(agreement.endDate).toLocaleDateString('en-IN'), 60, yPos);
            yPos += 7;

            doc.text(`Revenue Share:`, 25, yPos);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(16, 185, 129);
            doc.text(`${agreement.revenueShare}% to Artist`, 60, yPos);
            doc.setTextColor(0, 0, 0);
            doc.setFont('helvetica', 'normal');
            yPos += 12;

            // Terms & Conditions
            if (agreement.terms && agreement.terms.trim()) {
                doc.setFillColor(240, 240, 240);
                doc.rect(20, yPos, 170, 8, 'F');
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                doc.text('TERMS & CONDITIONS', 22, yPos + 5);
                yPos += 12;

                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                const termsLines = doc.splitTextToSize(agreement.terms, 160);
                doc.text(termsLines, 25, yPos);
                yPos += (termsLines.length * 5) + 8;
            }

            // Special Clauses
            if (agreement.specialClauses && agreement.specialClauses.trim()) {
                // Add new page if needed
                if (yPos > 250) {
                    doc.addPage();
                    yPos = 20;
                }

                doc.setFillColor(240, 240, 240);
                doc.rect(20, yPos, 170, 8, 'F');
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                doc.text('SPECIAL CLAUSES', 22, yPos + 5);
                yPos += 12;

                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                const clausesLines = doc.splitTextToSize(agreement.specialClauses, 160);
                doc.text(clausesLines, 25, yPos);
                yPos += (clausesLines.length * 5) + 8;
            }

            // Signature Section
            if (yPos > 230) {
                doc.addPage();
                yPos = 20;
            }

            yPos += 10;
            doc.setDrawColor(0, 0, 0);
            doc.line(25, yPos, 90, yPos);
            doc.line(120, yPos, 185, yPos);
            yPos += 5;

            doc.setFontSize(10);
            doc.text('Artist Signature', 25, yPos);
            doc.text('Admin Signature', 120, yPos);
            yPos += 10;

            doc.setFontSize(9);
            doc.setTextColor(100, 100, 100);
            doc.text(`Date: ${new Date(agreement.startDate).toLocaleDateString('en-IN')}`, 25, yPos);
            doc.text(`Date: ${new Date(agreement.createdAt).toLocaleDateString('en-IN')}`, 120, yPos);
        }

        // Footer (Common for both)
        const pageCount = doc.internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);

        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, 20, 285);
            doc.text(`Page ${i} of ${pageCount}`, 170, 285);
            doc.text('© 2026 LokSetu Music Platform', 105, 290, { align: 'center' });
        }

        return doc;
    };

    const downloadAgreementPDF = (agreement) => {
        const doc = generateAgreementPDF(agreement);
        // Save PDF with artist's name instead of agreement number
        const artistName = agreement.artistName.replace(/\s+/g, '_'); // Replace spaces with underscores
        doc.save(`Agreement_${artistName}.pdf`);
    };

    const sendAgreementEmail = (agreement) => {
        // Generate PDF
        const doc = generateAgreementPDF(agreement);
        const pdfBlob = doc.output('blob');

        // Create download link for PDF (since we can't directly attach in Gmail)
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const tempLink = document.createElement('a');
        tempLink.href = pdfUrl;
        const artistName = agreement.artistName.replace(/\s+/g, '_'); // Replace spaces with underscores
        tempLink.download = `Agreement_${artistName}.pdf`;
        tempLink.click();
        URL.revokeObjectURL(pdfUrl);

        // Prepare email content
        const subject = encodeURIComponent(`Artist Agreement`);
        const body = encodeURIComponent(`Dear ${agreement.artistName},

Please find attached your Artist Agreement with LokSetu Music Platform.

Kindly download the attached PDF, thoroughly review the agreement, execute the document by signing it, convert the signed version into PDF format, and submit it to the platform's official email address for formal acknowledgment.

Best regards,
LokSetu Music Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 Email: Loksetumedia@gmail.com
📞 Phone: 7020650501
🌐 Website: LokSetu Music Platform
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

This is an automated message from LokSetu Music Platform.
`);

        // Open Gmail compose
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${agreement.artistEmail}&su=${subject}&body=${body}`;
        window.open(gmailUrl, '_blank');

        showNotif('PDF downloaded! Email compose opened. Please attach the downloaded PDF.', 'success');
    };

    const resetForm = () => {
        setFormData({
            artistId: '',
            artistName: '',
            artistEmail: '',
            artistPhone: '',
            agreementType: 'premium_dedicated',
            startDate: new Date().toISOString().split('T')[0],
            endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 2)).toISOString().split('T')[0],
            revenueShare: '70',
            terms: PREMIUM_TEMPLATE,
            specialClauses: '',
            status: 'active',
            artistAddress: '',
            artistPan: '',
            companyName: 'Loksetu Music Platfrom',
            companyAddress: 'Sangli',
            companyEmail: 'Loksetumedia@gmail.com',
            adminSignature: '',
            artistSignature: ''
        });
    };

    // Filter agreements
    const filteredAgreements = agreements.filter(agreement => {
        const matchesSearch =
            agreement.artistName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            agreement.artistEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            agreement.agreementNumber?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'all' || agreement.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const stats = {
        total: agreements.length,
        active: agreements.filter(a => a.status === 'active').length,
        expired: agreements.filter(a => a.status === 'expired').length
    };

    return (
        <div className="dashboard-layout">
            <Sidebar role="admin" />

            <main className="dashboard-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">
                            <FileText size={32} />
                            Agreement Management
                        </h1>
                        <p className="page-subtitle">Create and manage artist agreements</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                        <Plus size={20} />
                        Create Agreement
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon">
                            <FileText size={24} />
                        </div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.total}</div>
                            <div className="stat-label">Total Agreements</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon success">
                            <CheckCircle size={24} />
                        </div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.active}</div>
                            <div className="stat-label">Active</div>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon warning">
                            <Calendar size={24} />
                        </div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.expired}</div>
                            <div className="stat-label">Expired</div>
                        </div>
                    </div>

                </div>

                {/* Search and Filter */}
                <div className="search-filter-bar">
                    <div className="search-box">
                        <Search size={20} />
                        <input
                            type="text"
                            placeholder="Search by artist name, email, or agreement number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Agreements Table */}
                <div className="card">
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Agreement #</th>
                                    <th>Artist</th>
                                    <th>Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Revenue Share</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAgreements.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" style={{ textAlign: 'center', padding: '2rem' }}>
                                            No agreements found
                                        </td>
                                    </tr>
                                ) : (
                                    filteredAgreements.map((agreement) => (
                                        <tr key={agreement.id}>
                                            <td>
                                                <span className="agreement-number">{agreement.agreementNumber}</span>
                                            </td>
                                            <td>
                                                <div className="artist-cell">
                                                    <div className="artist-name">{agreement.artistName}</div>
                                                    <div className="artist-email">{agreement.artistEmail}</div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="type-badge">
                                                    {agreement.agreementType.replace(/_/g, ' ')}
                                                </span>
                                            </td>
                                            <td>{new Date(agreement.startDate).toLocaleDateString()}</td>
                                            <td>{new Date(agreement.endDate).toLocaleDateString()}</td>
                                            <td>
                                                <span className="revenue-share">{agreement.revenueShare}%</span>
                                            </td>
                                            <td>
                                                <span className={`status-badge status-${agreement.status}`}>
                                                    {agreement.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        className="btn-icon"
                                                        onClick={() => handleViewAgreement(agreement)}
                                                        title="View Details"
                                                    >
                                                        <Eye size={18} />
                                                    </button>
                                                    <button
                                                        className="btn-icon"
                                                        onClick={() => downloadAgreementPDF(agreement)}
                                                        title="Download PDF"
                                                    >
                                                        <Download size={18} />
                                                    </button>
                                                    <button
                                                        className="btn-icon"
                                                        onClick={() => sendAgreementEmail(agreement)}
                                                        title="Send via Email"
                                                    >
                                                        <Mail size={18} />
                                                    </button>
                                                    <button
                                                        className="btn-icon danger"
                                                        onClick={() => handleDeleteAgreement(agreement.id)}
                                                        title="Delete"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Create Agreement Modal */}
                {showCreateModal && (
                    <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                        <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Create New Agreement</h2>
                                <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
                            </div>

                            <div className="modal-body">
                                <div className="form-grid">
                                    {/* Artist Selection */}
                                    <div className="form-group full-width">
                                        <label>Select Artist *</label>
                                        <select
                                            name="artistId"
                                            value={formData.artistId}
                                            onChange={handleArtistSelect}
                                            required
                                        >
                                            <option value="">-- Select Artist --</option>
                                            {artists.map((artist) => (
                                                <option key={artist.id} value={artist.id}>
                                                    {artist.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Artist Details, Company Details, Agreement Type, Dates, Revenue Share - HIDDEN as per user request */}

                                    {/* Revenue Share & Payment Frequency */}
                                    <div className="form-group">
                                        <label>Artist Revenue Share (%) *</label>
                                        <input
                                            type="number"
                                            name="revenueShare"
                                            value={formData.revenueShare}
                                            onChange={handleInputChange}
                                            min="0"
                                            max="100"
                                            required
                                            placeholder="e.g., 70"
                                        />
                                        <small style={{ color: '#999', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                                            Label will receive: {100 - parseInt(formData.revenueShare || 0)}%
                                        </small>
                                    </div>

                                    <div className="form-group">
                                        <label>Payment Frequency (Months) *</label>
                                        <input
                                            type="number"
                                            name="paymentMonths"
                                            value={formData.paymentMonths || '1'}
                                            onChange={handleInputChange}
                                            min="1"
                                            max="12"
                                            required
                                            placeholder="e.g., 1"
                                        />
                                        <small style={{ color: '#999', fontSize: '12px', display: 'block', marginTop: '5px' }}>
                                            Payments every {formData.paymentMonths || 1} month(s)
                                        </small>
                                    </div>

                                    {/* Terms Display (Read-Only) */}
                                    <div className="form-group full-width">
                                        <label>Agreement Preview</label>
                                        <div
                                            className="agreement-preview"
                                            style={{
                                                whiteSpace: 'pre-wrap',
                                                fontFamily: 'Times New Roman, serif',
                                                padding: '20px',
                                                background: '#f9f9f9',
                                                border: '1px solid #ddd',
                                                borderRadius: '8px',
                                                color: '#000',
                                                maxHeight: '85vh',
                                                overflowY: 'auto',
                                                fontSize: '14px',
                                                lineHeight: '1.6'
                                            }}
                                        >
                                            {formData.terms}
                                        </div>
                                    </div>

                                    {/* Special Clauses - HIDDEN */}

                                    {/* Admin Signature Upload */}
                                    <div className="form-group full-width">
                                        <label>📝 Admin Signature (Upload Image)</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAdminSignatureUpload}
                                            style={{
                                                padding: '10px',
                                                border: '2px dashed #b642ef',
                                                borderRadius: '8px',
                                                background: 'rgba(182, 66, 239, 0.05)',
                                                cursor: 'pointer'
                                            }}
                                        />
                                        {formData.adminSignature && (
                                            <div style={{ marginTop: '15px', padding: '10px', background: '#f0f0f0', borderRadius: '8px', textAlign: 'center' }}>
                                                <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#666' }}>Signature Preview:</p>
                                                <img
                                                    src={formData.adminSignature}
                                                    alt="Admin Signature"
                                                    style={{
                                                        maxHeight: '100px',
                                                        maxWidth: '300px',
                                                        border: '1px solid #ddd',
                                                        padding: '10px',
                                                        borderRadius: '4px',
                                                        background: 'white'
                                                    }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                                    Cancel
                                </button>
                                <button className="btn btn-primary" onClick={handleCreateAgreement}>
                                    Create Agreement
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* View Agreement Modal */}
                {showViewModal && selectedAgreement && (
                    <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
                        <div className="modal-content large" onClick={(e) => e.stopPropagation()}>
                            <div className="modal-header">
                                <h2>Agreement Details</h2>
                                <button className="modal-close" onClick={() => setShowViewModal(false)}>×</button>
                            </div>

                            <div className="modal-body">
                                <div className="agreement-details">
                                    <div className="detail-section">
                                        <h3>Agreement Information</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Agreement Number:</span>
                                                <span className="detail-value">{selectedAgreement.agreementNumber}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="detail-section">
                                        <h3>Artist Information</h3>
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <User size={16} />
                                                <span className="detail-value">{selectedAgreement.artistName}</span>
                                            </div>
                                            <div className="detail-item">
                                                <Mail size={16} />
                                                <span className="detail-value">{selectedAgreement.artistEmail}</span>
                                            </div>
                                            <div className="detail-item">
                                                <Phone size={16} />
                                                <span className="detail-value">{selectedAgreement.artistPhone}</span>
                                            </div>
                                            {selectedAgreement.artistAddress && (
                                                <div className="detail-item">
                                                    <span className="detail-label">Address:</span>
                                                    <span className="detail-value">{selectedAgreement.artistAddress}</span>
                                                </div>
                                            )}

                                        </div>
                                    </div>



                                    {selectedAgreement.terms && (
                                        <div className="detail-section">
                                            <h3>Terms & Conditions</h3>
                                            <div className="detail-text">{selectedAgreement.terms}</div>
                                        </div>
                                    )}

                                    {selectedAgreement.specialClauses && (
                                        <div className="detail-section">
                                            <h3>Special Clauses</h3>
                                            <div className="detail-text">{selectedAgreement.specialClauses}</div>
                                        </div>
                                    )}

                                    <div className="detail-section">
                                        <div className="detail-grid">
                                            <div className="detail-item">
                                                <span className="detail-label">Created:</span>
                                                <span className="detail-value">
                                                    {new Date(selectedAgreement.createdAt).toLocaleString()}
                                                </span>
                                            </div>
                                            <div className="detail-item">
                                                <span className="detail-label">Last Updated:</span>
                                                <span className="detail-value">
                                                    {new Date(selectedAgreement.updatedAt).toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <div className="status-actions">
                                    {selectedAgreement.status === 'active' && (
                                        <>
                                            <button
                                                className="btn btn-warning"
                                                onClick={() => {
                                                    handleUpdateStatus(selectedAgreement.id, 'expired');
                                                    setShowViewModal(false);
                                                }}
                                            >
                                                Mark as Expired
                                            </button>
                                        </>
                                    )}
                                    {selectedAgreement.status !== 'active' && (
                                        <button
                                            className="btn btn-success"
                                            onClick={() => {
                                                handleUpdateStatus(selectedAgreement.id, 'active');
                                                setShowViewModal(false);
                                            }}
                                        >
                                            Reactivate
                                        </button>
                                    )}
                                </div>
                                <button
                                    className="btn btn-outline"
                                    onClick={() => sendAgreementEmail(selectedAgreement)}
                                >
                                    <Mail size={18} />
                                    Send via Email
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => downloadAgreementPDF(selectedAgreement)}
                                >
                                    <Download size={18} />
                                    Download PDF
                                </button>
                                <button className="btn btn-outline" onClick={() => setShowViewModal(false)}>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Notification Toast */}
                {showNotification && (
                    <div className={`notification ${notificationType}`}>
                        {notificationMessage}
                    </div>
                )}

                <style>{`
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: var(--space-lg);
            margin-bottom: var(--space-xl);
          }

          .stat-card {
            background: var(--color-bg-secondary);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: var(--radius-lg);
            padding: var(--space-lg);
            display: flex;
            align-items: center;
            gap: var(--space-lg);
          }

          .stat-icon {
            width: 60px;
            height: 60px;
            border-radius: var(--radius-md);
            background: linear-gradient(135deg, rgb(182, 66, 239) 0%, rgb(147, 51, 234) 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
          }

          .stat-icon.success {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          }

          .stat-icon.warning {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          }

          .stat-icon.danger {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          }

          .stat-info {
            flex: 1;
          }

          .stat-value {
            font-size: 2rem;
            font-weight: 700;
            color: var(--color-text-primary);
            line-height: 1;
            margin-bottom: 0.5rem;
          }

          .stat-label {
            font-size: 0.875rem;
            color: var(--color-text-secondary);
          }

          .search-filter-bar {
            display: flex;
            gap: var(--space-lg);
            margin-bottom: var(--space-xl);
            flex-wrap: wrap;
          }

          .search-box {
            flex: 1;
            min-width: 300px;
            position: relative;
            display: flex;
            align-items: center;
            gap: var(--space-sm);
            background: var(--color-bg-secondary);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: var(--radius-md);
            padding: 0 var(--space-md);
          }

          .search-box svg {
            color: var(--color-text-tertiary);
          }

          .search-box input {
            flex: 1;
            background: transparent;
            border: none;
            padding: var(--space-md) 0;
            color: var(--color-text-primary);
            font-size: 0.9375rem;
          }

          .search-box input:focus {
            outline: none;
          }

          .filter-buttons {
            display: flex;
            gap: var(--space-sm);
          }

          .agreement-number {
            font-family: 'Courier New', monospace;
            font-weight: 600;
            color: var(--color-primary);
          }

          .artist-cell {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
          }

          .artist-name {
            font-weight: 600;
            color: var(--color-text-primary);
          }

          .artist-email {
            font-size: 0.875rem;
            color: var(--color-text-secondary);
          }

          .type-badge {
            display: inline-block;
            padding: 0.375rem 0.75rem;
            background: rgba(182, 66, 239, 0.1);
            color: rgb(182, 66, 239);
            border-radius: var(--radius-sm);
            font-size: 0.875rem;
            font-weight: 500;
            text-transform: capitalize;
          }

          .revenue-share {
            font-weight: 600;
            color: #10b981;
          }

          .status-badge {
            display: inline-block;
            padding: 0.375rem 0.75rem;
            border-radius: var(--radius-sm);
            font-size: 0.875rem;
            font-weight: 500;
            text-transform: capitalize;
          }

          .status-active {
            background: rgba(16, 185, 129, 0.1);
            color: #10b981;
          }

          .status-expired {
            background: rgba(245, 158, 11, 0.1);
            color: #f59e0b;
          }

          .status-terminated {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
          }

          .action-buttons {
            display: flex;
            gap: var(--space-sm);
          }

          .btn-icon {
            background: transparent;
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: var(--color-text-secondary);
            padding: 0.5rem;
            border-radius: var(--radius-sm);
            cursor: pointer;
            transition: all var(--transition-base);
          }

          .btn-icon:hover {
            background: rgba(182, 66, 239, 0.1);
            border-color: rgb(182, 66, 239);
            color: rgb(182, 66, 239);
          }

          .btn-icon.danger:hover {
            background: rgba(239, 68, 68, 0.1);
            border-color: #ef4444;
            color: #ef4444;
          }

          .form-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: var(--space-lg);
          }

          .form-group.full-width {
            grid-column: 1 / -1;
          }

          .form-group label {
            display: block;
            margin-bottom: var(--space-sm);
            font-weight: 500;
            color: var(--color-text-primary);
          }

          .form-group input,
          .form-group select,
          .form-group textarea {
            width: 100%;
            padding: var(--space-md);
            background: var(--color-bg-tertiary);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: var(--radius-md);
            color: var(--color-text-primary);
            font-size: 0.9375rem;
          }

          .form-group input:focus,
          .form-group select:focus,
          .form-group textarea:focus {
            outline: none;
            border-color: rgb(182, 66, 239);
          }

          .input-disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .agreement-details {
            display: flex;
            flex-direction: column;
            gap: var(--space-xl);
          }

          .detail-section h3 {
            font-size: 1.125rem;
            font-weight: 600;
            color: var(--color-text-primary);
            margin-bottom: var(--space-md);
            padding-bottom: var(--space-sm);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: var(--space-md);
          }

          .detail-item {
            display: flex;
            align-items: center;
            gap: var(--space-sm);
          }

          .detail-label {
            font-weight: 500;
            color: var(--color-text-secondary);
          }

          .detail-value {
            color: var(--color-text-primary);
          }

          .detail-text {
            padding: var(--space-md);
            background: var(--color-bg-tertiary);
            border-radius: var(--radius-md);
            color: var(--color-text-primary);
            line-height: 1.6;
            white-space: pre-wrap;
          }

          .status-actions {
            display: flex;
            gap: var(--space-sm);
            margin-right: auto;
          }

          .modal-content.large {
            max-width: 900px;
            width: 95%;
            max-height: 98vh;
            display: flex;
            flex-direction: column;
          }

          .modal-body {
            padding: var(--space-xl);
            overflow-y: auto;
            flex: 1;
          }

          .modal-footer {
            padding: var(--space-lg) var(--space-xl);
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            display: flex;
            justify-content: flex-end;
            gap: var(--space-md);
            background: var(--color-bg-secondary);
            border-bottom-left-radius: var(--radius-lg);
            border-bottom-right-radius: var(--radius-lg);
          }

          @media (max-width: 768px) {
            .form-grid {
              grid-template-columns: 1fr;
            }

            .search-filter-bar {
              flex-direction: column;
            }

            .filter-buttons {
              flex-wrap: wrap;
            }
          }
        `}</style>
            </main>
        </div>
    );
};

export default AgreementManagement;
