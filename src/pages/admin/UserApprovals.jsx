import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { CheckCircle, XCircle, Eye, FileText, User } from 'lucide-react';

const UserApprovals = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // const initialDemoUsers = [
  //   {
  //     id: 1,
  //     name: 'Rahul Sharma',
  //     email: 'rahul@example.com',
  //     phone: '+91 98765 43210',
  //     pan: 'ABCDE1234F',
  //     aadhar: '1234 5678 9012',
  //     bankAccount: '1234567890',
  //     ifsc: 'SBIN0001234',
  //     status: 'pending',
  //     registeredDate: '2024-02-15'
  //   },
  //   {
  //     id: 2,
  //     name: 'Priya Patel',
  //     email: 'priya@example.com',
  //     phone: '+91 98765 43211',
  //     pan: 'BCDEF2345G',
  //     aadhar: '2345 6789 0123',
  //     bankAccount: '2345678901',
  //     ifsc: 'HDFC0001234',
  //     status: 'pending',
  //     registeredDate: '2024-02-14'
  //   },
  // ];

  const [users, setUsers] = useState(() => {
    // Load pending users from localStorage on initial mount
    const pendingUsers = JSON.parse(localStorage.getItem('loksetu_pending_users') || '[]');
    const allUsers = [...initialDemoUsers];

    pendingUsers.forEach(newUser => {
      // Check if user already exists
      if (!allUsers.find(u => u.email === newUser.email)) {
        allUsers.push({
          ...newUser,
          status: newUser.status || 'pending'
        });
      }
    });

    return allUsers;
  });

  // Refresh users list when component mounts or becomes visible
  useEffect(() => {
    const refreshUsers = () => {
      const pendingUsers = JSON.parse(localStorage.getItem('loksetu_pending_users') || '[]');
      const allUsers = [...initialDemoUsers];

      pendingUsers.forEach(newUser => {
        if (!allUsers.find(u => u.email === newUser.email)) {
          allUsers.push({
            ...newUser,
            status: newUser.status || 'pending'
          });
        }
      });

      setUsers(allUsers);
    };

    // Refresh immediately
    refreshUsers();

    // Also refresh when window gets focus (user comes back to the tab)
    window.addEventListener('focus', refreshUsers);

    return () => {
      window.removeEventListener('focus', refreshUsers);
    };
  }, []);

  const handleApprove = (userId) => {
    // Update user status
    const updatedUsers = users.map(user =>
      user.id === userId ? { ...user, status: 'approved', verified: true } : user
    );
    setUsers(updatedUsers);

    // Update localStorage
    const pendingUsers = updatedUsers.filter(u => u.status === 'pending');
    localStorage.setItem('loksetu_pending_users', JSON.stringify(pendingUsers));

    setSelectedUser(null);
    alert('User approved successfully!');
  };

  const handleReject = (userId) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    // Update user status
    const updatedUsers = users.map(user =>
      user.id === userId ? { ...user, status: 'rejected', rejectionReason } : user
    );
    setUsers(updatedUsers);

    // Update localStorage
    const pendingUsers = updatedUsers.filter(u => u.status === 'pending');
    localStorage.setItem('loksetu_pending_users', JSON.stringify(pendingUsers));

    setSelectedUser(null);
    setRejectionReason('');
    alert('User rejected with remarks');
  };

  const pendingUsers = users.filter(u => u.status === 'pending');

  return (
    <div className="dashboard-layout">
      <Sidebar role="admin" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>User Approvals</h1>
            <p className="text-secondary">Review and approve artist registrations</p>
          </div>
          <div className="header-badge">
            <span className="badge badge-warning">{pendingUsers.length} Pending</span>
          </div>
        </div>

        <div className="users-grid">
          {pendingUsers.map(user => (
            <div key={user.id} className="user-card glass-card">
              <div className="user-header">
                <div className="user-avatar">{user.name.charAt(0)}</div>
                <div className="user-info">
                  <h3 className="user-name">{user.name}</h3>
                  <p className="user-email">{user.email}</p>
                  <p className="user-date">Registered: {new Date(user.registeredDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="user-details">
                <div className="detail-row">
                  <span className="detail-label">Phone:</span>
                  <span className="detail-value">{user.phone}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">PAN:</span>
                  <span className="detail-value">{user.pan}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Aadhar:</span>
                  <span className="detail-value">{user.aadhar}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Bank Account:</span>
                  <span className="detail-value">{user.bankAccount}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">IFSC:</span>
                  <span className="detail-value">{user.ifsc}</span>
                </div>
              </div>

              <div className="user-actions">
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => setSelectedUser(user)}
                >
                  <Eye size={16} />
                  Review
                </button>
                <button
                  className="btn btn-sm btn-success"
                  onClick={() => handleApprove(user.id)}
                >
                  <CheckCircle size={16} />
                  Approve
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => setSelectedUser(user)}
                >
                  <XCircle size={16} />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Review Modal */}
        {selectedUser && (
          <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
            <div className="modal-content glass-card-elevated" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Review User: {selectedUser.name}</h2>

              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Rejection Reason (if rejecting)</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Enter reason for rejection..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setSelectedUser(null)}>
                  Cancel
                </button>
                <button className="btn btn-success" onClick={() => handleApprove(selectedUser.id)}>
                  <CheckCircle size={18} />
                  Approve
                </button>
                <button className="btn btn-danger" onClick={() => handleReject(selectedUser.id)}>
                  <XCircle size={18} />
                  Reject
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <style jsx>{`
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: var(--space-2xl);
        }

        .header-badge {
          padding: var(--space-sm);
        }

        .users-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-lg);
        }

        .user-card {
          padding: var(--space-md);
        }

        .user-header {
          display: flex;
          gap: var(--space-sm);
          margin-bottom: var(--space-md);
          padding-bottom: var(--space-md);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .user-avatar {
          width: 48px;
          height: 48px;
          background: var(--gradient-primary);
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.125rem;
          font-weight: 700;
          color: white;
          flex-shrink: 0;
        }

        .user-info {
          flex: 1;
        }

        .user-name {
          font-size: 1rem;
          margin-bottom: var(--space-xs);
        }

        .user-email {
          color: var(--color-text-secondary);
          font-size: 0.8rem;
          margin-bottom: var(--space-xs);
        }

        .user-date {
          color: var(--color-text-tertiary);
          font-size: 0.7rem;
        }

        .user-details {
          margin-bottom: var(--space-md);
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: var(--space-xs) 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .detail-label {
          color: var(--color-text-tertiary);
          font-size: 0.75rem;
        }

        .detail-value {
          color: var(--color-text-primary);
          font-weight: 500;
          font-size: 0.75rem;
        }

        .user-actions {
          display: flex;
          gap: var(--space-xs);
        }

        .user-actions .btn {
          font-size: 0.75rem;
          padding: var(--space-xs) var(--space-sm);
        }

        .user-actions .btn svg {
          width: 14px;
          height: 14px;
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
          width: 100%;
          max-width: 600px;
          padding: var(--space-2xl);
        }

        .modal-title {
          font-size: 1.75rem;
          margin-bottom: var(--space-xl);
        }

        .modal-body {
          margin-bottom: var(--space-xl);
        }

        .modal-actions {
          display: flex;
          gap: var(--space-md);
          justify-content: flex-end;
        }

        @media (max-width: 1200px) {
          .users-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .users-grid {
            grid-template-columns: 1fr;
          }

          .user-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default UserApprovals;
