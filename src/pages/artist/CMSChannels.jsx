import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { Youtube, Search, Plus, Eye, CheckCircle, XCircle, Clock, List, ArrowLeft, Loader, Trash2, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { database } from '../../firebase';
import { ref, push, set, onValue, query, orderByChild, equalTo } from 'firebase/database';

const CMSChannels = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeStatus, setActiveStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [channels, setChannels] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [formData, setFormData] = useState({
    channelName: '',
    channelId: '',
    subscribers: ''
  });

  // Fetch artist's submitted requests from Firebase
  useEffect(() => {
    if (!user?.email) {
      console.log('User email not available yet');
      return;
    }

    const requestsRef = ref(database, 'cms_requests');
    const unsubscribe = onValue(requestsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const requestsList = Object.keys(data)
          .map(key => ({
            id: key,
            ...data[key]
          }))
          .filter(request => request.artistEmail === user.email)
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        console.log(`Found ${requestsList.length} requests for ${user.email}`);
        setChannels(requestsList);
      } else {
        console.log('No CMS requests found');
        setChannels([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const statusTabs = [
    { value: 'all', label: 'All', icon: List },
    { value: 'in_review', label: 'In Review', icon: Clock },
    { value: 'approved', label: 'Approved', icon: CheckCircle },
    { value: 'rejected', label: 'Rejected', icon: XCircle }
  ];

  const filteredChannels = channels.filter(channel => {
    const matchesStatus = activeStatus === 'all' || channel.status === activeStatus;
    const matchesSearch = channel.channelName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      channel.channelId?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const badges = {
      'in_review': { label: 'IN REVIEW', class: 'status-warning' },
      'approved': { label: 'APPROVED', class: 'status-success' },
      'rejected': { label: 'REJECTED', class: 'status-error' }
    };
    return badges[status] || badges['in_review'];
  };

  const showSuccessToast = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleViewChannel = (channel) => {
    setSelectedChannel(channel);
    setShowViewModal(true);
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to delete this request?')) {
      return;
    }

    try {
      const { remove } = await import('firebase/database');
      const requestRef = ref(database, `cms_requests/${requestId}`);
      await remove(requestRef);
      showSuccessToast('✅ Request deleted successfully!');
    } catch (error) {
      console.error('Error deleting request:', error);
      showSuccessToast('❌ Failed to delete request');
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();

    if (!formData.channelName || !formData.channelId || !formData.subscribers) {
      showSuccessToast('⚠️ Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const requestsRef = ref(database, 'cms_requests');
      const newRequestRef = push(requestsRef);

      const requestData = {
        channelName: formData.channelName,
        channelId: formData.channelId,
        subscribers: parseInt(formData.subscribers),
        artistEmail: user.email,
        artistName: user.name,
        status: 'in_review',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await set(newRequestRef, requestData);

      showSuccessToast('✅ Channel request submitted successfully!');
      setShowCreateForm(false);
      setFormData({ channelName: '', channelId: '', subscribers: '' });
    } catch (error) {
      console.error('Error submitting request:', error);
      showSuccessToast('❌ Failed to submit request: ' + error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="artist" />

      <main className="dashboard-main">
        {/* Show form when button is clicked */}
        {showCreateForm ? (
          <div className="form-container">
            <div className="form-header">
              <button
                className="back-button"
                onClick={() => setShowCreateForm(false)}
                title="Back to Requests"
              >
                <ArrowLeft size={20} />
                Back
              </button>
              <h1>Create Channel Request</h1>
              <p className="text-secondary">Submit your YouTube channel for approval</p>
            </div>

            <div className="form-card">
              <form onSubmit={handleSubmitRequest}>
                <div className="form-group">
                  <label className="form-label">Channel Name *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter your YouTube channel name"
                    value={formData.channelName}
                    onChange={(e) => setFormData({ ...formData, channelName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Channel ID *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="UC1234567890..."
                    value={formData.channelId}
                    onChange={(e) => setFormData({ ...formData, channelId: e.target.value })}
                    required
                  />
                  <small className="form-hint">
                    Find your channel ID in YouTube Studio → Settings → Channel → Advanced settings
                  </small>
                </div>

                <div className="form-group">
                  <label className="form-label">Subscribers *</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Enter subscriber count"
                    value={formData.subscribers}
                    onChange={(e) => setFormData({ ...formData, subscribers: e.target.value })}
                    required
                    min="0"
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowCreateForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn"
                    disabled={submitting}
                    style={{
                      background: 'rgb(182, 66, 239)',
                      color: 'white',
                      border: 'none'
                    }}
                  >
                    {submitting ? (
                      <>
                        <Loader className="animate-spin" size={18} />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Submit Request
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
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
                <h1>CMS Channel Requests</h1>
                <p className="text-secondary">Manage your YouTube channel requests</p>
              </div>
              <button
                className="btn"
                onClick={() => setShowCreateForm(true)}
                style={{
                  background: 'rgb(182, 66, 239)',
                  color: 'white',
                  border: 'none'
                }}
              >
                <Plus size={20} />
                Create Request
              </button>
            </div>

            {/* Content Card */}
            <div className="content-card">
              {/* Search and Status Filters in One Row */}
              <div className="filters-section">
                <div className="search-container">
                  <Search size={20} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search title or channel ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>

                <div className="status-filters">
                  {statusTabs.map(tab => {
                    const TabIcon = tab.icon;
                    return (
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
                    );
                  })}
                </div>
              </div>

              {/* Table */}
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>CHANNEL</th>
                      <th>ID</th>
                      <th>SUBSCRIBERS</th>
                      <th>STATUS</th>
                      <th>USER</th>
                      <th>CREATED BY</th>
                      <th>CREATED</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan="8" className="no-data">
                          <Loader className="animate-spin" size={24} style={{ display: 'inline-block', marginRight: '8px' }} />
                          Loading requests...
                        </td>
                      </tr>
                    ) : filteredChannels.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="no-data">
                          {channels.length === 0 ? 'No requests submitted yet' : 'No records match your search'}
                        </td>
                      </tr>
                    ) : (
                      filteredChannels.map((channel, index) => {
                        const badge = getStatusBadge(channel.status);
                        return (
                          <tr key={channel.id}>
                            <td className="channel-name">{channel.channelName}</td>
                            <td>
                              <code className="channel-id">{channel.channelId}</code>
                            </td>
                            <td>{channel.subscribers?.toLocaleString() || 0}</td>
                            <td>
                              <span className={`status-badge ${badge.class}`}>
                                {badge.label}
                              </span>
                            </td>
                            <td>{channel.artistName}</td>
                            <td>Artist</td>
                            <td>{new Date(channel.createdAt).toLocaleDateString()}</td>
                            <td>
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                  className="action-btn"
                                  title="View Details"
                                  onClick={() => handleViewChannel(channel)}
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
              </div>
            </div>
          </>
        )}

        {/* View Channel Modal */}
        {showViewModal && selectedChannel && (
          <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Channel Details</h2>
                <button
                  className="modal-close"
                  onClick={() => setShowViewModal(false)}
                  title="Close"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="modal-body">
                <div className="detail-group">
                  <label className="detail-label">Channel Name</label>
                  <div className="detail-value">{selectedChannel.channelName}</div>
                </div>

                <div className="detail-group">
                  <label className="detail-label">Channel ID</label>
                  <code className="detail-value channel-id-display">{selectedChannel.channelId}</code>
                </div>

                <div className="detail-group">
                  <label className="detail-label">Subscribers</label>
                  <div className="detail-value">{selectedChannel.subscribers?.toLocaleString() || 0}</div>
                </div>

                <div className="detail-group">
                  <label className="detail-label">Status</label>
                  <div className="detail-value">
                    <span className={`status-badge ${getStatusBadge(selectedChannel.status).class}`}>
                      {getStatusBadge(selectedChannel.status).label}
                    </span>
                  </div>
                </div>

                <div className="detail-group">
                  <label className="detail-label">Artist Name</label>
                  <div className="detail-value">{selectedChannel.artistName}</div>
                </div>

                <div className="detail-group">
                  <label className="detail-label">Artist Email</label>
                  <div className="detail-value">{selectedChannel.artistEmail}</div>
                </div>

                <div className="detail-group">
                  <label className="detail-label">Created At</label>
                  <div className="detail-value">
                    {new Date(selectedChannel.createdAt).toLocaleString()}
                  </div>
                </div>

                {selectedChannel.updatedAt && (
                  <div className="detail-group">
                    <label className="detail-label">Last Updated</label>
                    <div className="detail-value">
                      {new Date(selectedChannel.updatedAt).toLocaleString()}
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-ghost"
                  onClick={() => setShowViewModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {showToast && (
          <div className="toast-notification">
            <div className="toast-content">
              <CheckCircle size={20} />
              <span>{toastMessage}</span>
            </div>
          </div>
        )}
      </main>

      <style>{`
        .toast-notification {
          position: fixed;
          top: 2rem;
          right: 2rem;
          z-index: 10000;
          animation: slideIn 0.3s ease-out;
        }

        .toast-content {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          background: rgba(30, 30, 45, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
          backdrop-filter: blur(20px);
          color: #ffffff;
          font-size: 0.95rem;
          font-weight: 500;
          min-width: 300px;
        }

        .toast-content svg {
          color: rgb(182, 66, 239);
          flex-shrink: 0;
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

        .form-container {
          width: 100%;
        }

        .form-header {
          margin-bottom: var(--space-xl);
        }

        .form-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-xl);
          padding: var(--space-2xl);
          max-width: 600px;
        }

        .form-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
          margin-top: var(--space-xl);
        }

        .content-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-xl);
          overflow: hidden;
          backdrop-filter: blur(10px);
        }

        .filters-section {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: var(--space-lg);
          padding: var(--space-xl);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .search-container {
          position: relative;
          flex: 1;
          max-width: 400px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-text-tertiary);
        }

        .search-input {
          width: 100%;
          padding: 0.875rem 1rem 0.875rem 3rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-lg);
          color: var(--color-text-primary);
          font-size: 0.9375rem;
          transition: all var(--transition-base);
        }

        .search-input:focus {
          outline: none;
          border-color: rgba(168, 85, 247, 0.5);
          background: rgba(255, 255, 255, 0.08);
        }

        .search-input::placeholder {
          color: var(--color-text-tertiary);
        }

        .status-filters {
          display: flex;
          gap: var(--space-sm);
        }

        .filter-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-xs);
          padding: 0.625rem 1.25rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-lg);
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-base);
          white-space: nowrap;
        }

        .filter-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
          color: var(--color-text-primary);
        }

        .filter-btn.active {
          background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%);
          border-color: transparent;
          color: white;
          box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table thead {
          background: rgba(255, 255, 255, 0.02);
        }

        .data-table th {
          padding: 1rem 1.5rem;
          text-align: left;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--color-text-tertiary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .data-table td {
          padding: 1.25rem 1.5rem;
          color: var(--color-text-secondary);
          font-size: 0.9375rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .data-table tbody tr {
          transition: all var(--transition-base);
        }

        .data-table tbody tr:hover {
          background: rgba(255, 255, 255, 0.03);
        }

        .channel-name {
          color: var(--color-text-primary);
          font-weight: 500;
        }

        .channel-id {
          display: inline-block;
          padding: 0.375rem 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          font-family: 'Courier New', monospace;
          font-size: 0.8125rem;
          color: var(--color-text-secondary);
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          padding: 0.375rem 0.875rem;
          border-radius: var(--radius-full);
          font-size: 0.6875rem;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        .status-warning {
          background: rgba(251, 191, 36, 0.15);
          color: rgb(251, 191, 36);
          border: 1px solid rgba(251, 191, 36, 0.3);
        }

        .status-success {
          background: rgba(34, 197, 94, 0.15);
          color: rgb(34, 197, 94);
          border: 1px solid rgba(34, 197, 94, 0.3);
        }

        .status-info {
          background: rgba(59, 130, 246, 0.15);
          color: rgb(59, 130, 246);
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        .status-error {
          background: rgba(239, 68, 68, 0.15);
          color: rgb(239, 68, 68);
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .action-btn {
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
          color: var(--color-text-primary);
        }

        .no-data {
          text-align: center;
          padding: 3rem !important;
          color: var(--color-text-tertiary);
        }

        .form-group {
          margin-bottom: var(--space-lg);
        }

        .form-label {
          display: block;
          margin-bottom: var(--space-sm);
          font-weight: 600;
          color: var(--text-primary);
          font-size: 0.875rem;
        }

        .form-input {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: rgb(182, 66, 239);
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 0 0 3px rgba(182, 66, 239, 0.15);
        }

        .form-input::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        .form-hint {
          display: block;
          margin-top: var(--space-xs);
          font-size: 0.75rem;
          color: var(--text-secondary);
          font-style: italic;
        }

        .btn-ghost {
          background: transparent;
          color: rgba(255, 255, 255, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.2);
          padding: 0.65rem 1.5rem;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-ghost:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.3);
          color: #ffffff;
        }

        .btn-ghost:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .page-header {
            flex-direction: column;
            gap: var(--space-lg);
          }

          .btn-create {
            width: 100%;
            justify-content: center;
          }

          .status-filters {
            flex-wrap: wrap;
          }

          .filter-btn {
            flex: 1;
            min-width: 120px;
          }

          .table-wrapper {
            overflow-x: scroll;
          }

          .data-table {
            min-width: 800px;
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
          align-items: center;
          justify-content: center;
          z-index: 10000;
          padding: var(--space-lg);
          animation: fadeIn 0.2s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            transform: translateY(30px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .modal-content {
          background: rgba(30, 30, 45, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: var(--radius-xl);
          width: 100%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
          animation: slideUp 0.3s ease-out;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-xl);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .modal-header h2 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .modal-close {
          padding: 0.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          color: var(--color-text-secondary);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .modal-close:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
        }

        .modal-body {
          padding: var(--space-xl);
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--space-lg);
        }

        .detail-group {
          margin-bottom: 0;
        }

        .detail-group:last-child {
          margin-bottom: 0;
        }

        .detail-label {
          display: block;
          margin-bottom: var(--space-sm);
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--color-text-tertiary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .detail-value {
          font-size: 1rem;
          color: var(--color-text-primary);
          font-weight: 500;
        }

        .channel-id-display {
          display: block;
          padding: 0.75rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          font-family: 'Courier New', monospace;
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          word-break: break-all;
        }

        .modal-footer {
          padding: var(--space-xl);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          justify-content: flex-end;
          gap: var(--space-md);
        }
      `}</style>
    </div>
  );
};

export default CMSChannels;
