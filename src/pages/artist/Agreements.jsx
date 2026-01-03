import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { FileSignature, Download, Eye, Upload, CheckCircle, Clock } from 'lucide-react';
import { database } from '../../firebase';
import { ref, get, update } from 'firebase/database';
import jsPDF from 'jspdf';

const Agreements = () => {
    const { user } = useAuth();
    const [agreements, setAgreements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedAgreement, setSelectedAgreement] = useState(null);
    const [showSignModal, setShowSignModal] = useState(false);
    const [artistSignature, setArtistSignature] = useState('');

    useEffect(() => {
        if (user?.email) {
            loadAgreements();
        }
    }, [user]);

    const loadAgreements = async () => {
        try {
            setLoading(true);
            const agreementsRef = ref(database, 'agreements');
            const snapshot = await get(agreementsRef);
            if (snapshot.exists()) {
                const data = snapshot.val();
                const artistAgreements = Object.keys(data)
                    .map(key => ({ id: key, ...data[key] }))
                    .filter(agreement => agreement.artistEmail === user.email);
                setAgreements(artistAgreements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
            }
        } catch (error) {
            console.error('Error loading agreements:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSignatureUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setArtistSignature(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSignAgreement = async () => {
        if (!artistSignature) {
            alert('Please upload your signature image.');
            return;
        }

        try {
            const agreementRef = ref(database, `agreements/${selectedAgreement.id}`);
            await update(agreementRef, {
                artistSignature: artistSignature,
                status: 'active',
                signedAt: new Date().toISOString()
            });

            alert('Agreement signed successfully!');
            setShowSignModal(false);
            setArtistSignature('');
            loadAgreements();
        } catch (error) {
            console.error('Error signing agreement:', error);
            alert('Failed to sign agreement. Please try again.');
        }
    };

    const generatePDF = (agreement) => {
        const doc = new jsPDF();
        const isPremium = agreement.agreementType === 'premium_dedicated';

        // Header
        if (isPremium) {
            doc.setFillColor(20, 20, 20);
            doc.rect(0, 0, 210, 35, 'F');
            doc.setTextColor(255, 215, 0);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text('PREMIUM & DEDICATED', 105, 15, { align: 'center' });
            doc.setFontSize(16);
            doc.text('MUSIC ARTIST ONBOARDING AGREEMENT', 105, 25, { align: 'center' });
        } else {
            doc.setFillColor(182, 66, 239);
            doc.rect(0, 0, 210, 25, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('LOKSETU MUSIC PLATFORM', 105, 12, { align: 'center' });
        }

        doc.setTextColor(0, 0, 0);
        let yPos = 45;

        // Content (Simplified for preview/download)
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Agreement #: ${agreement.agreementNumber}`, 20, yPos);
        yPos += 15;

        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(agreement.terms || '', 170);
        doc.text(lines, 20, yPos);
        yPos += (lines.length * 5) + 20;

        // Signatures
        if (yPos > 230) {
            doc.addPage();
            yPos = 20;
        }

        doc.setFont('helvetica', 'bold');
        doc.text('For the Label', 20, yPos);
        doc.text('Artist', 120, yPos);
        yPos += 10;

        if (agreement.adminSignature) {
            doc.addImage(agreement.adminSignature, 'PNG', 20, yPos, 40, 15);
        } else {
            doc.text('Signature: ________________', 20, yPos + 10);
        }

        if (agreement.artistSignature) {
            doc.addImage(agreement.artistSignature, 'PNG', 120, yPos, 40, 15);
        } else {
            doc.text('Signature: ________________', 120, yPos + 10);
        }

        doc.save(`Agreement_${agreement.agreementNumber}.pdf`);
    };

    return (
        <div className="dashboard-layout">
            <Sidebar role="artist" />
            <main className="dashboard-main">
                <div className="dashboard-header">
                    <div>
                        <h1>My Agreements</h1>
                        <p className="text-secondary">View and sign your artist agreements</p>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">Loading agreements...</div>
                ) : agreements.length === 0 ? (
                    <div className="empty-state glass-card">
                        <FileSignature size={48} />
                        <h3>No Agreements Found</h3>
                        <p>You don't have any agreements yet.</p>
                    </div>
                ) : (
                    <div className="agreements-list">
                        {agreements.map(agreement => (
                            <div key={agreement.id} className="agreement-card glass-card">
                                <div className="agreement-info">
                                    <div className="agreement-main">
                                        <h3>{agreement.agreementType.replace(/_/g, ' ').toUpperCase()}</h3>
                                        <p className="agreement-number">#{agreement.agreementNumber}</p>
                                    </div>
                                    <div className="agreement-status">
                                        {agreement.artistSignature ? (
                                            <span className="badge badge-success">
                                                <CheckCircle size={14} /> Signed
                                            </span>
                                        ) : (
                                            <span className="badge badge-warning">
                                                <Clock size={14} /> Pending Signature
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="agreement-details">
                                    <div className="detail">
                                        <span className="label">Date:</span>
                                        <span className="value">{new Date(agreement.startDate).toLocaleDateString()}</span>
                                    </div>
                                    <div className="detail">
                                        <span className="label">Revenue Share:</span>
                                        <span className="value">{agreement.revenueShare}%</span>
                                    </div>
                                </div>
                                <div className="agreement-actions">
                                    <button
                                        className="btn btn-sm btn-ghost"
                                        onClick={() => {
                                            setSelectedAgreement(agreement);
                                            setShowSignModal(true);
                                        }}
                                    >
                                        <Eye size={16} /> {agreement.artistSignature ? 'View' : 'Review & Sign'}
                                    </button>
                                    <button
                                        className="btn btn-sm btn-outline"
                                        onClick={() => generatePDF(agreement)}
                                    >
                                        <Download size={16} /> Download PDF
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showSignModal && selectedAgreement && (
                    <div className="modal-overlay" onClick={() => setShowSignModal(false)}>
                        <div className="modal-content glass-card-elevated" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
                            <h2 className="modal-title">Agreement Details</h2>
                            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                                <div className="agreement-preview-text">
                                    {selectedAgreement.terms.split('\n').map((line, i) => (
                                        <p key={i}>{line}</p>
                                    ))}
                                </div>

                                {!selectedAgreement.artistSignature && (
                                    <div className="signature-upload-section">
                                        <h3>Upload Your Signature</h3>
                                        <p className="text-secondary">Please upload a clear image of your signature (PNG/JPG)</p>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleSignatureUpload}
                                            className="form-input"
                                        />
                                        {artistSignature && (
                                            <div className="signature-preview">
                                                <img src={artistSignature} alt="Your Signature" style={{ maxHeight: '100px', marginTop: '10px' }} />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="modal-actions">
                                <button className="btn btn-ghost" onClick={() => setShowSignModal(false)}>Close</button>
                                {!selectedAgreement.artistSignature && (
                                    <button
                                        className="btn btn-primary"
                                        onClick={handleSignAgreement}
                                        disabled={!artistSignature}
                                    >
                                        <FileSignature size={18} /> Sign Agreement
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <style jsx>{`
                .agreements-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                    gap: var(--space-lg);
                }
                .agreement-card {
                    padding: var(--space-lg);
                    display: flex;
                    flex-direction: column;
                    gap: var(--space-md);
                }
                .agreement-info {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                }
                .agreement-main h3 {
                    font-size: 1.1rem;
                    margin-bottom: 4px;
                }
                .agreement-number {
                    font-size: 0.85rem;
                    color: var(--color-text-tertiary);
                }
                .agreement-details {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: var(--space-md);
                    padding: var(--space-md);
                    background: rgba(255, 255, 255, 0.03);
                    border-radius: var(--radius-md);
                }
                .detail {
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }
                .detail .label {
                    font-size: 0.75rem;
                    color: var(--color-text-tertiary);
                }
                .detail .value {
                    font-size: 0.9rem;
                    font-weight: 500;
                }
                .agreement-actions {
                    display: flex;
                    gap: var(--space-sm);
                }
                .agreement-preview-text {
                    background: rgba(0, 0, 0, 0.2);
                    padding: var(--space-xl);
                    border-radius: var(--radius-md);
                    font-family: 'Courier New', Courier, monospace;
                    font-size: 0.9rem;
                    line-height: 1.6;
                    margin-bottom: var(--space-xl);
                    white-space: pre-wrap;
                }
                .signature-upload-section {
                    padding: var(--space-lg);
                    border: 1px dashed rgba(255, 255, 255, 0.2);
                    border-radius: var(--radius-md);
                    text-align: center;
                }
                .signature-upload-section h3 {
                    margin-bottom: 8px;
                }
                .empty-state {
                    text-align: center;
                    padding: var(--space-3xl);
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: var(--space-md);
                    color: var(--color-text-tertiary);
                }
            `}</style>
        </div>
    );
};

export default Agreements;
