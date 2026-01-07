import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { AlertCircle, Plus, Upload, CheckCircle, Clock, XCircle, ArrowLeft, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { submitClaim, getClaimsByArtist } from '../../utils/claimsFirebase';

const Claims = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showNewClaim, setShowNewClaim] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [claims, setClaims] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [claimForm, setClaimForm] = useState({
    songTitle: '',
    infringementUrl: '',
    description: '',
    proofFile: null
  });

  // Fetch claims from Firebase
  useEffect(() => {
    if (!user?.email) {
      console.log('User email not available yet');
      return;
    }

    const emailToUse = user.email.trim();
    console.log('Fetching claims for:', `"${emailToUse}"`);
    const unsubscribe = getClaimsByArtist(emailToUse, (result) => {
      if (result.success) {
        console.log(`Found ${result.claims.length} claims for ${user.email}`);
        setClaims(result.claims);
      } else {
        console.error('Error fetching claims:', result.error);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleSubmitClaim = async (e) => {
    e.preventDefault();

    if (!claimForm.songTitle || !claimForm.infringementUrl || !claimForm.description) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitClaim(claimForm);

      if (result.success) {
        alert('Claim submitted successfully!');
        setShowNewClaim(false);
        setClaimForm({ songTitle: '', infringementUrl: '', description: '', proofFile: null });
      } else {
        alert('Failed to submit claim: ' + result.message);
      }
    } catch (error) {
      console.error('Error submitting claim:', error);
      alert('An error occurred while submitting the claim');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: { class: 'badge-warning', icon: Clock, text: 'Pending Review' },
      under_review: { class: 'badge-warning', icon: Clock, text: 'Under Review' },
      approved: { class: 'badge-success', icon: CheckCircle, text: 'Approved' },
      rejected: { class: 'badge-danger', icon: XCircle, text: 'Rejected' }
    };
    const badge = badges[status] || badges['pending'];
    return (
      <span className={`badge ${badge.class}`}>
        <badge.icon size={14} />
        {badge.text}
      </span>
    );
  };

  // Filter claims based on search and status
  const filteredClaims = claims.filter(claim => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      (claim.songTitle && claim.songTitle.toLowerCase().includes(searchLower)) ||
      (claim.description && claim.description.toLowerCase().includes(searchLower));

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'pending' && (claim.status === 'pending' || claim.status === 'under_review')) ||
      (statusFilter === 'approved' && claim.status === 'approved') ||
      (statusFilter === 'rejected' && claim.status === 'rejected');

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar role="artist" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <button
              className="back-button"
              onClick={() => navigate('/artist/dashboard')}
              title="Back to Dashboard"
            >
              <ArrowLeft size={20} />
              Back
            </button>
            <h1>Copyright Claims</h1>
            <p className="text-secondary">Report and track copyright infringement claims</p>
          </div>
          <button
            className="btn"
            onClick={() => setShowNewClaim(true)}
            style={{
              background: 'rgb(182, 66, 239)',
              color: 'white',
              border: 'none'
            }}
          >
            <Plus size={20} />
            File New Claim
          </button>
        </div>

        {/* Search and Filter Section */}
        <div className="glass-card search-filter-container" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-xl)', display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-wrapper-claims" style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
            <input
              type="text"
              placeholder="Search claims..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.5rem' }}
            />
            <div style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            </div>
          </div>

          <div className="filter-buttons-container" style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <button
              className="btn filter-btn"
              onClick={() => setStatusFilter('all')}
              style={{
                background: statusFilter === 'all' ? 'rgb(182,66,239)' : 'transparent',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              All
            </button>
            <button
              className="btn filter-btn"
              onClick={() => setStatusFilter('pending')}
              style={{
                background: statusFilter === 'pending' ? 'rgb(182,66,239)' : 'transparent',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              Pending
            </button>
            <button
              className="btn filter-btn"
              onClick={() => setStatusFilter('approved')}
              style={{
                background: statusFilter === 'approved' ? 'rgb(182,66,239)' : 'transparent',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              Approved
            </button>
            <button
              className="btn filter-btn"
              onClick={() => setStatusFilter('rejected')}
              style={{
                background: statusFilter === 'rejected' ? 'rgb(182,66,239)' : 'transparent',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              Rejected
            </button>
          </div>
        </div>

        {/* New Claim Form */}
        {showNewClaim && (
          <div className="modal-overlay" onClick={() => setShowNewClaim(false)}>
            <div className="modal-content glass-card-elevated" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">File Copyright Claim</h2>

              <form onSubmit={handleSubmitClaim}>
                <div className="form-group">
                  <label className="form-label">Your Song Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter song title"
                    value={claimForm.songTitle}
                    onChange={(e) => setClaimForm({ ...claimForm, songTitle: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Infringement URL *</label>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://example.com/copied-song"
                    value={claimForm.infringementUrl}
                    onChange={(e) => setClaimForm({ ...claimForm, infringementUrl: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe the infringement..."
                    value={claimForm.description}
                    onChange={(e) => setClaimForm({ ...claimForm, description: e.target.value })}
                    required
                    rows={4}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Upload Proof (Optional)</label>
                  <input
                    type="file"
                    id="proofFile"
                    className="form-file"
                    onChange={(e) => setClaimForm({ ...claimForm, proofFile: e.target.files[0] })}
                  />
                  <label htmlFor="proofFile" className="form-file-label">
                    <Upload size={20} />
                    {claimForm.proofFile ? claimForm.proofFile.name : 'Choose file (screenshots, documents)'}
                  </label>
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowNewClaim(false)} disabled={submitting}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader className="animate-spin" size={20} />
                        Submitting...
                      </>
                    ) : (
                      'Submit Claim'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Claims List */}
        <div className="content-section glass-card-elevated">
          <h2 className="section-title">Your Claims</h2>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' }}>
              <Loader className="animate-spin" size={32} />
              <p style={{ marginTop: '1rem' }}>Loading claims...</p>
            </div>
          ) : filteredClaims.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
              <p>{claims.length === 0 ? "No claims submitted yet." : "No claims match your search."}</p>
            </div>
          ) : (
            <div className="claims-list">
              {filteredClaims.map(claim => (
                <div key={claim.id} className="claim-card">
                  <div className="claim-header">
                    <div>
                      <h3 className="claim-song">{claim.songTitle}</h3>
                      <a href={claim.infringementUrl} target="_blank" rel="noopener noreferrer" className="claim-url">
                        {claim.infringementUrl}
                      </a>
                    </div>
                    {getStatusBadge(claim.status)}
                  </div>

                  <div className="claim-meta">
                    <span>Submitted: {new Date(claim.submittedDate).toLocaleDateString()}</span>
                  </div>

                  {claim.adminResponse && (
                    <div className="claim-response">
                      <strong>Admin Response:</strong>
                      <p>{claim.adminResponse}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: var(--space-xl);
        }

        .modal-content {
          width: 100%;
          max-width: 600px;
          padding: var(--space-2xl);
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-title {
          font-size: 1.75rem;
          margin-bottom: var(--space-xl);
        }

        .modal-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
          margin-top: var(--space-xl);
        }

        .content-section {
          padding: var(--space-xl);
        }

        .section-title {
          font-size: 1.5rem;
          margin-bottom: var(--space-xl);
        }

        .claims-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
        }

        .claim-card {
          padding: var(--space-lg);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          transition: all var(--transition-base);
        }

        .claim-card:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.12);
        }

        .claim-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-md);
        }

        .claim-song {
          font-size: 1.125rem;
          margin-bottom: var(--space-xs);
        }

        .claim-url {
          color: var(--color-primary);
          text-decoration: none;
          font-size: 0.875rem;
        }

        .claim-url:hover {
          text-decoration: underline;
        }

        .claim-meta {
          color: var(--color-text-tertiary);
          font-size: 0.875rem;
          margin-bottom: var(--space-md);
        }

        .claim-response {
          padding: var(--space-md);
          background: rgba(59, 130, 246, 0.1);
          border-left: 3px solid var(--color-info);
          border-radius: var(--radius-sm);
        }

        .claim-response strong {
          display: block;
          margin-bottom: var(--space-xs);
          color: var(--color-info);
        }

        .claim-response p {
          color: var(--color-text-secondary);
          margin: 0;
        }

        @media (max-width: 768px) {
          .dashboard-main {
            width: 100%;
            max-width: 100vw;
            overflow-x: hidden;
            box-sizing: border-box;
            padding: 1rem;
          }

          .dashboard-header {
            flex-direction: column;
            gap: var(--space-md);
          }

          .search-filter-container {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 1rem !important;
            padding: 1rem !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }

          .search-wrapper-claims {
            width: 100% !important;
            max-width: 100% !important;
            min-width: auto !important;
            flex: none !important;
          }

          .filter-buttons-container {
            width: 100% !important;
            max-width: 100% !important;
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 0.5rem !important;
          }

          .filter-btn {
            width: 100% !important;
            max-width: 100% !important;
            padding: 0.75rem 1rem !important;
            font-size: 0.875rem !important;
            box-sizing: border-box !important;
            justify-content: center !important;
          }

          .claim-header {
            flex-direction: column;
            gap: var(--space-sm);
          }

          .content-section {
            padding: 1rem;
          }

          .section-title {
            font-size: 1.25rem;
          }

          .claim-card {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Claims;
