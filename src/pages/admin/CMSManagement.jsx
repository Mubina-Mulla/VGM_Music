import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Search, Eye, CheckCircle, XCircle, Clock, Youtube, Trash2 } from 'lucide-react';
import { database } from '../../firebase';
import { ref, onValue, update } from 'firebase/database';

const CMSManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const statusTabs = [
    { value: 'all', label: 'All' },
    { value: 'in_review', label: 'In Review' },
    { value: 'approved', label: 'Approved' },
    { value: 'joined', label: 'Joined' },
    { value: 'rejected', label: 'Rejected' }
  ];

  // Fetch all CMS requests from Firebase
  useEffect(() => {
    console.log('🔥 [Admin CMS] Setting up Firebase listener...');

    const channelsRef = ref(database, 'cms_requests');
    const unsubscribe = onValue(channelsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const channelsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        console.log('✅ [Admin CMS] Loaded channels:', channelsArray.length);
        setChannels(channelsArray);
      } else {
        console.log('📭 [Admin CMS] No channels found');
        setChannels([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter channels
  const filteredChannels = channels.filter(channel => {
    const matchesSearch =
      channel.channelName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      channel.channelId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      channel.artistEmail?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = activeStatus === 'all' || channel.status === activeStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const badges = {
      in_review: { class: 'in-review', label: 'IN REVIEW' },
      approved: { class: 'approved', label: 'APPROVED' },
      joined: { class: 'joined', label: 'JOINED' },
      rejected: { class: 'rejected', label: 'REJECTED' }
    };
    return badges[status] || badges['in_review'];
  };

  const handleUpdateStatus = async (channelId, newStatus) => {
    if (!window.confirm(`Are you sure you want to ${newStatus} this channel request?`)) {
      return;
    }

    setSubmitting(true);
    try {
      const channelRef = ref(database, `cms_requests/${channelId}`);
      await update(channelRef, {
        status: newStatus,
        adminResponse: adminResponse || `Channel request ${newStatus}`,
        reviewedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      alert(`✅ Channel request ${newStatus} successfully!`);
      setSelectedChannel(null);
      setAdminResponse('');
    } catch (error) {
      console.error('❌ Error updating channel:', error);
      alert('Failed to update channel request: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this request? This action cannot be undone.')) {
      return;
    }

    try {
      const { remove } = await import('firebase/database');
      const requestRef = ref(database, `cms_requests/${requestId}`);
      await remove(requestRef);
      alert('✅ Request deleted successfully!');
    } catch (error) {
      console.error('❌ Error deleting request:', error);
      alert('Failed to delete request: ' + error.message);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="admin" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>CMS Management</h1>
            <p className="text-secondary">Manage YouTube channel requests from all artists</p>
          </div>
        </div>

        {/* Content Card */}
        <div className="content-card">
          {/* Search and Status Filters */}
          <div className="filters-section">
            <div className="search-container">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="Search by channel name, ID, or artist email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            <div className="status-filters">
              {statusTabs.map(tab => (
                <button
                  key={tab.value}
                  className={`filter-btn ${activeStatus === tab.value ? 'active' : ''}`}
                  onClick={() => setActiveStatus(tab.value)}
                  style={{
                    background: activeStatus === tab.value ? 'rgb(182, 66, 239)' : 'transparent',
                    color: 'white',
                    border: '1px solid rgba(255, 255, 255, 0.1)'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="table-wrapper desktop-view">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                <Clock size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>Loading CMS requests...</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>CHANNEL NAME</th>
                    <th>CHANNEL ID</th>
                    <th>SUBSCRIBERS</th>
                    <th>ARTIST EMAIL</th>
                    <th>STATUS</th>
                    <th>CREATED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredChannels.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="no-data">
                        No CMS requests found
                      </td>
                    </tr>
                  ) : (
                    filteredChannels.map((channel, index) => {
                      const badge = getStatusBadge(channel.status);
                      return (
                        <tr key={channel.id}>
                          <td className="channel-name">{channel.channelName || 'N/A'}</td>
                          <td>
                            <code className="channel-id">{channel.channelId || 'N/A'}</code>
                          </td>
                          <td>{channel.subscribers?.toLocaleString() || '0'}</td>
                          <td>{channel.artistEmail || 'N/A'}</td>
                          <td>
                            <span className={`status-badge ${badge.class}`}>
                              {badge.label}
                            </span>
                          </td>
                          <td>{channel.createdAt ? new Date(channel.createdAt).toLocaleDateString() : 'N/A'}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button
                                className="action-btn"
                                title="View Details"
                                onClick={() => setSelectedChannel(channel)}
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                className="action-btn"
                                title="Delete Request"
                                onClick={() => handleDeleteRequest(channel.id)}
                                style={{ color: 'rgb(239, 68, 68)' }}
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Mobile Card View */}
          <div className="mobile-view">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                <Clock size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>Loading CMS requests...</p>
              </div>
            ) : filteredChannels.length === 0 ? (
              <div className="no-records">No CMS requests found</div>
            ) : (
              filteredChannels.map(channel => {
                const badge = getStatusBadge(channel.status);
                return (
                  <div key={channel.id} className="cms-card-mobile glass-card">
                    <div className="cms-card-header">
                      <div className="cms-channel-info">
                        <div className="cms-channel-name">{channel.channelName || 'N/A'}</div>
                        <span className={`status-badge ${badge.class}`} style={{ fontSize: '0.65rem', padding: '0.25rem 0.5rem' }}>
                          {badge.label}
                        </span>
                      </div>
                    </div>

                    <div className="cms-card-body">
                      <div className="info-row">
                        <span className="label">Channel ID:</span>
                        <code className="value channel-id-mobile">{channel.channelId || 'N/A'}</code>
                      </div>
                      <div className="info-row">
                        <span className="label">Subscribers:</span>
                        <span className="value">{channel.subscribers?.toLocaleString() || '0'}</span>
                      </div>
                      <div className="info-row">
                        <span className="label">Artist Email:</span>
                        <span className="value email-value">{channel.artistEmail || 'N/A'}</span>
                      </div>
                      <div className="info-row">
                        <span className="label">Created:</span>
                        <span className="value">{channel.createdAt ? new Date(channel.createdAt).toLocaleDateString() : 'N/A'}</span>
                      </div>
                    </div>

                    <div className="cms-card-actions">
                      <button
                        className="action-btn-mobile primary"
                        onClick={() => setSelectedChannel(channel)}
                      >
                        <Eye size={16} /> View Details
                      </button>
                      <button
                        className="action-btn-mobile danger"
                        onClick={() => handleDeleteRequest(channel.id)}
                      >
                        <Trash2 size={16} /> Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Channel Details Modal */}
        {selectedChannel && (
          <div className="modal-overlay" onClick={() => setSelectedChannel(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">
                <Youtube size={24} />
                Channel Request Details
              </h2>

              <div className="channel-details">
                <div className="detail-row">
                  <span className="detail-label">Channel Name:</span>
                  <span className="detail-value">{selectedChannel.channelName}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Channel ID:</span>
                  <code className="detail-value">{selectedChannel.channelId}</code>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Subscribers:</span>
                  <span className="detail-value">{selectedChannel.subscribers?.toLocaleString()}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Artist Email:</span>
                  <span className="detail-value">{selectedChannel.artistEmail}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Current Status:</span>
                  <span className={`status-badge ${getStatusBadge(selectedChannel.status).class}`}>
                    {getStatusBadge(selectedChannel.status).label}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Submitted:</span>
                  <span className="detail-value">
                    {selectedChannel.createdAt ? new Date(selectedChannel.createdAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
                {selectedChannel.adminResponse && (
                  <div className="detail-row">
                    <span className="detail-label">Admin Response:</span>
                    <span className="detail-value">{selectedChannel.adminResponse}</span>
                  </div>
                )}
              </div>

              {selectedChannel.status === 'in_review' && (
                <>
                  <div className="form-group" style={{ marginTop: '1.5rem' }}>
                    <label className="form-label">Admin Response (Optional)</label>
                    <textarea
                      className="form-textarea"
                      placeholder="Add a response message for the artist..."
                      value={adminResponse}
                      onChange={(e) => setAdminResponse(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="modal-actions">
                    <button
                      className="btn btn-ghost"
                      onClick={() => setSelectedChannel(null)}
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button
                      className="btn"
                      onClick={() => handleUpdateStatus(selectedChannel.id, 'rejected')}
                      disabled={submitting}
                      style={{
                        background: 'rgb(239, 68, 68)',
                        color: 'white',
                        border: 'none'
                      }}
                    >
                      <XCircle size={18} />
                      Reject
                    </button>
                    <button
                      className="btn"
                      onClick={() => handleUpdateStatus(selectedChannel.id, 'approved')}
                      disabled={submitting}
                      style={{
                        background: 'rgb(34, 197, 94)',
                        color: 'white',
                        border: 'none'
                      }}
                    >
                      <CheckCircle size={18} />
                      Approve
                    </button>
                  </div>
                </>
              )}

              {selectedChannel.status !== 'in_review' && (
                <div className="modal-actions">
                  <button
                    className="btn"
                    onClick={() => setSelectedChannel(null)}
                    style={{
                      background: 'rgb(182, 66, 239)',
                      color: 'white',
                      border: 'none'
                    }}
                  >
                    Close
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      <style>{`
        .content-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: var(--radius-xl);
          padding: var(--space-2xl);
        }

        .filters-section {
          display: flex;
          gap: var(--space-lg);
          margin-bottom: var(--space-2xl);
          flex-wrap: wrap;
        }

        .search-container {
          flex: 1;
          min-width: 300px;
          position: relative;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
        }

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 3rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-size: 1rem;
        }

        .search-input:focus {
          outline: none;
          border-color: var(--color-primary);
        }

        .status-filters {
          display: flex;
          gap: var(--space-sm);
          flex-wrap: wrap;
        }

        .filter-btn {
          padding: 0.75rem 1.5rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .filter-btn:hover {
          transform: translateY(-2px);
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table thead {
          background: rgba(255, 255, 255, 0.03);
        }

        .data-table th {
          padding: 1rem;
          text-align: left;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .data-table td {
          padding: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          color: var(--text-primary);
        }

        .data-table tbody tr {
          transition: background 0.2s ease;
        }

        .data-table tbody tr:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .channel-name {
          font-weight: 600;
          color: var(--text-primary);
        }

        .channel-id {
          font-family: 'Courier New', monospace;
          font-size: 0.875rem;
          background: rgba(255, 255, 255, 0.05);
          padding: 0.25rem 0.5rem;
          border-radius: var(--radius-sm);
          color: var(--color-info);
        }

        .status-badge {
          display: inline-block;
          padding: 0.375rem 0.75rem;
          border-radius: var(--radius-md);
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .status-badge.in-review {
          background: rgba(251, 191, 36, 0.2);
          color: rgb(251, 191, 36);
        }

        .status-badge.approved {
          background: rgba(34, 197, 94, 0.2);
          color: rgb(34, 197, 94);
        }

        .status-badge.joined {
          background: rgba(59, 130, 246, 0.2);
          color: rgb(59, 130, 246);
        }

        .status-badge.rejected {
          background: rgba(239, 68, 68, 0.2);
          color: rgb(239, 68, 68);
        }

        .action-btn {
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: translateY(-2px);
        }

        .no-data {
          text-align: center;
          padding: 3rem !important;
          color: var(--text-secondary);
        }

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
          background: var(--color-bg-primary);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-xl);
          padding: var(--space-2xl);
          max-width: 600px;
          width: 100%;
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-title {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-size: 1.5rem;
          margin-bottom: var(--space-xl);
          color: var(--text-primary);
        }

        .channel-details {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: var(--space-md);
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-md);
        }

        .detail-label {
          font-weight: 600;
          color: var(--text-secondary);
          font-size: 0.875rem;
        }

        .detail-value {
          color: var(--text-primary);
          font-size: 0.875rem;
        }

        .modal-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
          margin-top: var(--space-xl);
        }

        .form-group {
          margin-bottom: var(--space-lg);
        }

        .form-label {
          display: block;
          margin-bottom: var(--space-sm);
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-textarea {
          width: 100%;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-family: inherit;
          resize: vertical;
        }

        .form-textarea:focus {
          outline: none;
          border-color: var(--color-primary);
        }

        @media (min-width: 769px) {
          .mobile-view { display: none; }
          .desktop-view { display: block; }
        }

        @media (max-width: 768px) {
          .dashboard-main {
            width: 100% !important;
            max-width: 100vw !important;
            overflow-x: hidden !important;
            box-sizing: border-box !important;
            padding: 1rem !important;
            margin: 0 !important;
          }

          .filters-section {
            flex-direction: column !important;
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            gap: 1rem !important;
            padding: 1rem !important;
            margin: 0 !important;
          }

          .search-wrapper {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }

          .search-input {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
            font-size: 16px !important; /* Prevent iOS zoom */
          }

          .status-filters {
            width: 100% !important;
            max-width: 100% !important;
            justify-content: center;
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 0.5rem !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          
          .status-filters button:first-child {
             grid-column: span 2;
          }

          .status-filters button {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            box-sizing: border-box !important;
            padding: 0.875rem 1rem !important;
            font-size: 0.9375rem !important;
            white-space: nowrap !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }

          .mobile-view { 
            display: flex; 
            flex-direction: column; 
            gap: 1rem; 
            width: 100%;
          }
          .desktop-view { display: none; }
          
          .cms-card-mobile {
            width: 100%;
            box-sizing: border-box;
            padding: 1.25rem;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            margin: 0 auto;
          }
          
          .cms-card-header {
            margin-bottom: 1rem;
            padding-bottom: 0.75rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          }
          
          .cms-channel-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 0.5rem;
          }
          
          .cms-channel-name {
            font-weight: 600;
            color: var(--text-primary);
            font-size: 1rem;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            flex: 1;
          }
          
          .cms-card-body {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            margin-bottom: 1.25rem;
          }
          
          .info-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.875rem;
          }
          
          .info-row .label {
            color: rgba(255, 255, 255, 0.5);
          }
          
          .info-row .value {
            color: var(--text-primary);
            font-weight: 500;
            text-align: right;
          }
          
          .channel-id-mobile {
            font-family: 'Courier New', monospace;
            background: rgba(255, 255, 255, 0.05);
            padding: 0.1rem 0.4rem;
            border-radius: 4px;
            font-size: 0.75rem;
          }
          
          .email-value {
            font-size: 0.75rem;
            word-break: break-all;
            max-width: 60%;
          }
          
          .cms-card-actions {
            display: flex;
            gap: 0.75rem;
          }
          
          .action-btn-mobile {
            flex: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            padding: 0.75rem;
            border-radius: 8px;
            font-size: 0.875rem;
            font-weight: 500;
            cursor: pointer;
            border: none;
            transition: all 0.2s;
          }
          
          .action-btn-mobile.primary {
            background: rgba(255, 255, 255, 0.1);
            color: white;
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
          
          .action-btn-mobile.danger {
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444;
            border: 1px solid rgba(239, 68, 68, 0.2);
          }
          
          .no-records {
            text-align: center;
            padding: 2rem;
            color: rgba(255, 255, 255, 0.5);
            background: rgba(255, 255, 255, 0.03);
            border-radius: 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default CMSManagement;
