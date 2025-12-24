import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { AlertCircle, CheckCircle, XCircle, FileText, Search, Eye, Loader, Send, ExternalLink, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllClaims, updateClaimStatus } from '../../utils/claimsFirebase';

const ClaimsManagement = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedClaimId, setExpandedClaimId] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch all claims from Firebase in real-time
  useEffect(() => {
    console.log('🔥 [Admin] Setting up Firebase listener for all claims...');

    // Subscribe to real-time updates
    const unsubscribe = getAllClaims((result) => {
      if (result.success) {
        console.log('✅ [Admin] Claims loaded:', result.claims.length);
        setClaims(result.claims);
      } else {
        console.error('❌ [Admin] Error loading claims:', result.error);
      }
      setLoading(false);
    });

    // Cleanup listener on unmount
    return () => {
      console.log('🔥 [Admin] Cleaning up Firebase listener');
      unsubscribe();
    };
  }, []);

  // Handle toggling claim details
  const handleToggleClaim = (claimId) => {
    if (expandedClaimId === claimId) {
      setExpandedClaimId(null);
      setAdminResponse('');
    } else {
      setExpandedClaimId(claimId);
      setAdminResponse('');
    }
  };

  // Handle submitting review (approve or reject)
  const handleSubmitReview = async (claimId, action) => {
    if (!adminResponse.trim()) {
      alert('Please provide a response message');
      return;
    }

    setSubmitting(true);
    try {
      const newStatus = action === 'approve' ? 'approved' : 'rejected';
      const result = await updateClaimStatus(claimId, newStatus, adminResponse);

      if (result.success) {
        console.log(`✅ Claim ${newStatus}:`, claimId);
        alert(`✅ Claim ${newStatus} successfully!`);
        setExpandedClaimId(null);
        setAdminResponse('');
      } else {
        console.error('❌ Failed to update claim:', result.message);
        alert('❌ Failed to update claim: ' + result.message);
      }
    } catch (error) {
      console.error('❌ Error updating claim:', error);
      alert('❌ Error: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter claims based on search and status
  const filteredClaims = claims.filter(claim => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      (claim.songTitle && claim.songTitle.toLowerCase().includes(searchLower)) ||
      (claim.artistEmail && claim.artistEmail.toLowerCase().includes(searchLower)) ||
      (claim.description && claim.description.toLowerCase().includes(searchLower));

    const matchesStatus = statusFilter === 'all' || claim.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="dashboard-layout">
      <Sidebar role="admin" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>Claims Management</h1>
            <p className="text-secondary">Review and manage copyright claims</p>
          </div>
        </div>

        {/* Search Bar and Filters */}
        <div className="search-filter-container glass-card" style={{
          padding: 'var(--space-lg)',
          marginBottom: 'var(--space-xl)',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 'var(--space-lg)',
          flexWrap: 'wrap'
        }}>
          {/* Search Bar */}
          <div className="search-bar" style={{
            position: 'relative',
            flex: '1',
            minWidth: '300px'
          }}>
            <Search
              size={20}
              style={{
                position: 'absolute',
                left: 'var(--space-md)',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                pointerEvents: 'none'
              }}
            />
            <input
              type="text"
              placeholder="Search claims by song, artist, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: 'var(--space-md) var(--space-md) var(--space-md) calc(var(--space-md) * 3)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-primary)',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontSize: '1rem',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
            />
          </div>

          {/* Status Filter Buttons */}
          <div className="status-filters" style={{
            display: 'flex',
            gap: 'var(--space-md)',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => setStatusFilter('all')}
              className={`filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
              style={{
                padding: 'var(--space-sm) var(--space-lg)',
                borderRadius: 'var(--radius-md)',
                border: statusFilter === 'all' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                backgroundColor: statusFilter === 'all' ? 'var(--primary)' : 'transparent',
                color: statusFilter === 'all' ? 'white' : 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`filter-btn ${statusFilter === 'pending' ? 'active' : ''}`}
              style={{
                padding: 'var(--space-sm) var(--space-lg)',
                borderRadius: 'var(--radius-md)',
                border: statusFilter === 'pending' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                backgroundColor: statusFilter === 'pending' ? 'var(--primary)' : 'transparent',
                color: statusFilter === 'pending' ? 'white' : 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}
            >
              Pending
            </button>
            <button
              onClick={() => setStatusFilter('approved')}
              className={`filter-btn ${statusFilter === 'approved' ? 'active' : ''}`}
              style={{
                padding: 'var(--space-sm) var(--space-lg)',
                borderRadius: 'var(--radius-md)',
                border: statusFilter === 'approved' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                backgroundColor: statusFilter === 'approved' ? 'var(--primary)' : 'transparent',
                color: statusFilter === 'approved' ? 'white' : 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}
            >
              Approved
            </button>
            <button
              onClick={() => setStatusFilter('rejected')}
              className={`filter-btn ${statusFilter === 'rejected' ? 'active' : ''}`}
              style={{
                padding: 'var(--space-sm) var(--space-lg)',
                borderRadius: 'var(--radius-md)',
                border: statusFilter === 'rejected' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                backgroundColor: statusFilter === 'rejected' ? 'var(--primary)' : 'transparent',
                color: statusFilter === 'rejected' ? 'white' : 'var(--text-primary)',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '500',
                transition: 'all 0.3s ease'
              }}
            >
              Rejected
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="loading-state glass-card" style={{
            padding: 'var(--space-3xl)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--space-md)'
          }}>
            <Loader size={48} className="spinner" />
            <p style={{ color: 'var(--text-secondary)' }}>Loading claims...</p>
          </div>
        ) : (
          <div className="claims-list">
            {filteredClaims.length === 0 ? (
              <div className="glass-card" style={{
                padding: 'var(--space-xl)',
                textAlign: 'center',
                color: 'var(--text-secondary)'
              }}>
                <AlertCircle size={48} style={{ margin: '0 auto var(--space-md)' }} />
                <p>No claims found matching your search criteria.</p>
              </div>
            ) : (
              filteredClaims.map(claim => (
                <div key={claim.id} className="claim-item glass-card">
                  {/* Claim Header - Clickable */}
                  <div
                    className="claim-header-clickable"
                    onClick={() => handleToggleClaim(claim.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{ flex: 1 }}>
                      <h3 className="claim-title" style={{
                        color: 'var(--primary)',
                        marginBottom: 'var(--space-xs)',
                        fontSize: '1.25rem'
                      }}>
                        {claim.songTitle}
                      </h3>
                      <p className="claim-artist" style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem',
                        margin: 0
                      }}>
                        by {claim.artistEmail}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                      <span className={`badge ${claim.status === 'pending' ? 'badge-warning' :
                          claim.status === 'approved' ? 'badge-success' :
                            'badge-danger'
                        }`}>
                        {claim.status === 'pending' && <Clock size={16} />}
                        {claim.status === 'approved' && <CheckCircle size={16} />}
                        {claim.status === 'rejected' && <XCircle size={16} />}
                        {claim.status === 'pending' ? 'PENDING REVIEW' :
                          claim.status === 'approved' ? 'Approved' :
                            'Rejected'}
                      </span>
                      <span style={{
                        fontSize: '1.5rem',
                        transform: expandedClaimId === claim.id ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease'
                      }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {expandedClaimId === claim.id && (
                    <div className="claim-expanded-details" style={{
                      marginTop: 'var(--space-lg)',
                      paddingTop: 'var(--space-lg)',
                      borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                      {/* Details Grid */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 'var(--space-lg)',
                        marginBottom: 'var(--space-xl)'
                      }}>
                        <div>
                          <label style={{
                            display: 'block',
                            fontWeight: '600',
                            color: 'var(--text-secondary)',
                            marginBottom: 'var(--space-xs)',
                            fontSize: '0.875rem'
                          }}>Infringement URL:</label>
                          <a href={claim.infringementUrl} target="_blank" rel="noopener noreferrer" style={{
                            color: 'var(--primary)',
                            textDecoration: 'none',
                            wordBreak: 'break-all'
                          }}>
                            {claim.infringementUrl}
                          </a>
                        </div>

                        <div>
                          <label style={{
                            display: 'block',
                            fontWeight: '600',
                            color: 'var(--text-secondary)',
                            marginBottom: 'var(--space-xs)',
                            fontSize: '0.875rem'
                          }}>Submitted Date:</label>
                          <p style={{ margin: 0, color: 'var(--text-primary)' }}>
                            {new Date(claim.submittedDate).toLocaleDateString()}
                          </p>
                        </div>

                        <div style={{ gridColumn: '1 / -1' }}>
                          <label style={{
                            display: 'block',
                            fontWeight: '600',
                            color: 'var(--text-secondary)',
                            marginBottom: 'var(--space-xs)',
                            fontSize: '0.875rem'
                          }}>Description:</label>
                          <p style={{ margin: 0, color: 'var(--text-primary)' }}>
                            {claim.description}
                          </p>
                        </div>

                        {claim.proofFileUrl && (
                          <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{
                              display: 'block',
                              fontWeight: '600',
                              color: 'var(--text-secondary)',
                              marginBottom: 'var(--space-xs)',
                              fontSize: '0.875rem'
                            }}>Proof File:</label>
                            <a href={claim.proofFileUrl} target="_blank" rel="noopener noreferrer" style={{
                              color: 'var(--primary)',
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 'var(--space-xs)'
                            }}>
                              <ExternalLink size={16} />
                              {claim.proofFileName || 'View Proof File'}
                            </a>
                          </div>
                        )}

                        {claim.adminResponse && (
                          <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{
                              display: 'block',
                              fontWeight: '600',
                              color: 'var(--text-secondary)',
                              marginBottom: 'var(--space-xs)',
                              fontSize: '0.875rem'
                            }}>Admin Response:</label>
                            <div style={{
                              padding: 'var(--space-md)',
                              background: 'rgba(59, 130, 246, 0.1)',
                              borderLeft: '3px solid var(--info)',
                              borderRadius: 'var(--radius-sm)',
                              color: 'var(--text-primary)'
                            }}>
                              {claim.adminResponse}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Review Form - Only for Pending Claims */}
                      {claim.status === 'pending' && (
                        <div style={{
                          padding: 'var(--space-lg)',
                          background: 'rgba(255, 255, 255, 0.03)',
                          borderRadius: 'var(--radius-md)',
                          marginTop: 'var(--space-lg)'
                        }}>
                          <label style={{
                            display: 'block',
                            fontWeight: '600',
                            marginBottom: 'var(--space-md)',
                            fontSize: '1rem'
                          }}>Admin Response *</label>
                          <textarea
                            value={adminResponse}
                            onChange={(e) => setAdminResponse(e.target.value)}
                            placeholder="Write your response to the artist..."
                            rows={4}
                            style={{
                              width: '100%',
                              padding: 'var(--space-md)',
                              borderRadius: 'var(--radius-md)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              background: 'rgba(255, 255, 255, 0.05)',
                              color: 'var(--text-primary)',
                              fontSize: '1rem',
                              resize: 'vertical',
                              marginBottom: 'var(--space-md)'
                            }}
                          />

                          <div style={{
                            display: 'flex',
                            gap: 'var(--space-md)',
                            justifyContent: 'flex-end'
                          }}>
                            <button
                              onClick={() => handleSubmitReview(claim.id, 'approve')}
                              disabled={submitting}
                              style={{
                                padding: 'var(--space-sm) var(--space-lg)',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                background: 'var(--success)',
                                color: 'white',
                                cursor: submitting ? 'not-allowed' : 'pointer',
                                opacity: submitting ? 0.5 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-xs)',
                                fontWeight: '600',
                                fontSize: '1rem'
                              }}
                            >
                              {submitting ? (
                                <>
                                  <Loader size={18} className="spinner" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  <CheckCircle size={18} />
                                  Approve
                                </>
                              )}
                            </button>

                            <button
                              onClick={() => handleSubmitReview(claim.id, 'reject')}
                              disabled={submitting}
                              style={{
                                padding: 'var(--space-sm) var(--space-lg)',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                background: 'var(--danger)',
                                color: 'white',
                                cursor: submitting ? 'not-allowed' : 'pointer',
                                opacity: submitting ? 0.5 : 1,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-xs)',
                                fontWeight: '600',
                                fontSize: '1rem'
                              }}
                            >
                              {submitting ? (
                                <>
                                  <Loader size={18} className="spinner" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  <XCircle size={18} />
                                  Reject
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <style jsx>{`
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

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .claims-list {
          display: flex;
          flex-direction: column;
          gap: var(--space-lg);
        }

        .claim-item {
          padding: var(--space-xl);
          transition: all 0.3s ease;
        }

        .claim-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 32px rgba(139, 92, 246, 0.15);
        }

        .claim-header-clickable {
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: all 0.3s ease;
        }

        .claim-header-clickable:hover h3 {
          color: var(--primary-light);
        }

        .claim-card {
          padding: var(--space-xl);
        }

        .claim-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-lg);
          padding-bottom: var(--space-lg);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .claim-title {
          font-size: 1.25rem;
          margin-bottom: var(--space-xs);
        }

        .claim-artist {
          color: var(--color-text-secondary);
        }

        .claim-details {
          margin-bottom: var(--space-lg);
        }

        .detail-row {
          display: flex;
          flex-direction: column;
          gap: var(--space-xs);
          padding: var(--space-sm) 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .detail-label {
          color: var(--color-text-tertiary);
          font-size: 0.875rem;
          font-weight: 600;
        }

        .detail-value {
          color: var(--color-text-primary);
        }

        .detail-link {
          color: var(--color-primary);
          text-decoration: none;
        }

        .detail-link:hover {
          text-decoration: underline;
        }

        .claim-actions {
          display: flex;
          gap: var(--space-sm);
        }

        .filter-btn {
          transition: all 0.3s ease;
        }

        .filter-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
        }

        .filter-btn.active {
          background-color: var(--primary) !important;
          border-color: var(--primary) !important;
          color: white !important;
          box-shadow: 0 4px 16px rgba(139, 92, 246, 0.4);
        }
      `}</style>
    </div>
  );
};

export default ClaimsManagement;
