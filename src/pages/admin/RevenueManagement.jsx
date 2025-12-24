import { useState, useEffect } from 'react';
import Sidebar from '../../components/Sidebar';
import { Upload, DollarSign, Download, TrendingUp, Check, X, Clock, CreditCard, AlertCircle, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllPaymentRequests, updatePaymentStatus, getPaymentStatistics, searchArtistPayments } from '../../utils/paymentRequestsFirebase';

// Revenue Management Component - Artist-based Payment System
const RevenueManagement = () => {
  const { user } = useAuth();
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [paymentRequests, setPaymentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentStats, setPaymentStats] = useState(null);
  const [expandedArtist, setExpandedArtist] = useState(null);

  // Search functionality states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchedArtist, setSearchedArtist] = useState(null);

  // Internal styles object
  const styles = {
    // Layout styles
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: 'var(--space-lg)',
      marginBottom: 'var(--space-2xl)'
    },

    // Filter button styles
    filterBtn: {
      padding: 'var(--space-sm) var(--space-lg)',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-primary)',
      backgroundColor: 'transparent',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      fontSize: '0.9rem',
      fontWeight: '500',
      transition: 'all 0.3s ease'
    },

    filterBtnActive: {
      border: '2px solid var(--primary)',
      backgroundColor: 'var(--primary)',
      color: 'white',
      boxShadow: '0 4px 16px rgba(139, 92, 246, 0.4)'
    },

    filterBtnHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
    },

    // Spinner styles
    spinner: {
      width: '40px',
      height: '40px',
      border: '4px solid rgba(139, 92, 246, 0.1)',
      borderTopColor: 'var(--primary)',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },

    spinnerSmall: {
      width: '20px',
      height: '20px',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      borderTopColor: 'white',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },

    // Artist item styles
    artistItem: {
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      marginBottom: 'var(--space-lg)'
    },

    artistItemHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 32px rgba(139, 92, 246, 0.15)'
    },

    artistHeaderClickable: {
      cursor: 'pointer',
      padding: 'var(--space-lg)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      transition: 'all 0.3s ease'
    },

    artistHeaderHover: {
      background: 'rgba(139, 92, 246, 0.05)'
    },

    // Stat card styles
    statCard: {
      padding: 'var(--space-2xl)',
      borderRadius: 'var(--radius-xl)',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },

    statCardBefore: {
      content: '',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0.1,
      zIndex: 0
    },

    greenGradient: {
      background: 'linear-gradient(135deg, hsl(160, 84%, 39%), hsl(142, 76%, 56%))'
    },

    pinkGradient: {
      background: 'linear-gradient(135deg, hsl(330, 85%, 60%), hsl(350, 89%, 60%))'
    },

    purpleGradient: {
      background: 'linear-gradient(135deg, hsl(280, 85%, 60%), hsl(290, 70%, 65%))'
    },

    statIcon: {
      marginBottom: 'var(--space-md)',
      position: 'relative',
      zIndex: 1
    },

    statContent: {
      position: 'relative',
      zIndex: 1
    },

    statValue: {
      fontSize: '3rem',
      fontWeight: 700,
      color: 'hsl(280, 85%, 60%)',
      lineHeight: 1,
      marginBottom: 'var(--space-sm)'
    },

    statLabel: {
      fontSize: '0.875rem',
      fontWeight: 700,
      letterSpacing: '0.5px',
      color: 'var(--color-text-primary)',
      textTransform: 'uppercase'
    },

    amountPositive: {
      color: 'var(--color-success)',
      fontWeight: 600
    },

    // Responsive styles
    responsiveStatsGrid: {
      '@media (max-width: 1024px)': {
        gridTemplateColumns: 'repeat(2, 1fr)'
      },
      '@media (max-width: 768px)': {
        gridTemplateColumns: '1fr'
      }
    },

    responsiveStatValue: {
      '@media (max-width: 768px)': {
        fontSize: '2.5rem'
      }
    }
  };

  const monthlyRevenue = [
    { month: '2024-02', totalRevenue: 456780, artistPayouts: 320000, platformFee: 136780 },
    { month: '2024-01', totalRevenue: 423900, artistPayouts: 296730, platformFee: 127170 },
  ];

  // Group payment requests by artist
  const groupRequestsByArtist = (requests) => {
    if (!requests || requests.length === 0) return [];

    const grouped = {};

    requests.forEach(request => {
      const artistEmail = request.artistEmail || request.userEmail || 'unknown';
      const artistName = request.artistName || request.userName || 'Unknown Artist';

      if (!grouped[artistEmail]) {
        grouped[artistEmail] = {
          artistEmail,
          artistName,
          requests: [],
          totalAmount: 0,
          pendingAmount: 0,
          paidAmount: 0,
          pendingCount: 0,
          paidCount: 0,
          rejectedCount: 0
        };
      }

      grouped[artistEmail].requests.push(request);
      grouped[artistEmail].totalAmount += parseFloat(request.amount || 0);

      if (request.status === 'pending') {
        grouped[artistEmail].pendingAmount += parseFloat(request.amount || 0);
        grouped[artistEmail].pendingCount++;
      } else if (request.status === 'paid') {
        grouped[artistEmail].paidAmount += parseFloat(request.amount || 0);
        grouped[artistEmail].paidCount++;
      } else if (request.status === 'rejected') {
        grouped[artistEmail].rejectedCount++;
      }
    });

    return Object.values(grouped);
  };

  const handleToggleArtist = (artistEmail) => {
    if (expandedArtist === artistEmail) {
      setExpandedArtist(null);
    } else {
      setExpandedArtist(artistEmail);
    }
  };

  // Search for specific artist payments
  const handleSearchArtist = async () => {
    if (!searchQuery.trim()) {
      alert('Please enter an artist email to search');
      return;
    }

    setSearchLoading(true);
    try {
      const result = await searchArtistPayments(searchQuery);

      if (result.success && result.data.length > 0) {
        // Format the searched data to match our structure
        const formattedData = {
          artistEmail: result.data[0].artistEmail || searchQuery,
          artistName: result.data[0].artistName || searchQuery.split('@')[0],
          requests: result.data,
          totalAmount: result.data.reduce((sum, req) => sum + parseFloat(req.amount || 0), 0),
          pendingAmount: result.data
            .filter(req => req.status === 'pending')
            .reduce((sum, req) => sum + parseFloat(req.amount || 0), 0),
          paidAmount: result.data
            .filter(req => req.status === 'paid')
            .reduce((sum, req) => sum + parseFloat(req.amount || 0), 0),
          pendingCount: result.data.filter(req => req.status === 'pending').length,
          paidCount: result.data.filter(req => req.status === 'paid').length,
          rejectedCount: result.data.filter(req => req.status === 'rejected').length
        };

        setSearchedArtist(formattedData);
        // Auto-expand the searched artist
        setExpandedArtist(searchQuery);
      } else {
        alert(result.message || 'No payment requests found for this artist');
        setSearchedArtist(null);
      }
    } catch (error) {
      console.error('Error searching artist payments:', error);
      alert('Error searching for artist payments');
    } finally {
      setSearchLoading(false);
    }
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchedArtist(null);
  };

  // Fetch payment requests from Firebase
  useEffect(() => {
    console.log('🔥 [Revenue] Setting up Firebase listener for payment requests...');
    setLoading(true);

    const unsubscribe = getAllPaymentRequests((requests) => {
      console.log('📊 [Revenue] Received payment requests:', requests?.length || 0);
      setPaymentRequests(requests || []);
      setLoading(false);
    });

    // Fetch statistics
    getPaymentStatistics().then(result => {
      if (result.success) {
        setPaymentStats(result.data);
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Filter payment requests
  const filteredRequests = paymentRequests.filter(request => {
    if (filterStatus === 'all') return true;
    return request.status === filterStatus;
  });

  // Calculate artist groups AFTER filteredRequests is defined
  const artistGroups = groupRequestsByArtist(filteredRequests);

  // Display searched artist or all artists
  const displayArtists = searchedArtist ? [searchedArtist] : artistGroups;

  const handlePaymentClick = (request) => {
    setSelectedRequest(request);
    setTransactionId(`TXN-${Date.now()}`);
    setShowPaymentModal(true);
  };

  const handleProcessPayment = async (requestId, action) => {
    if (action === 'pay' && !transactionId.trim()) {
      alert('Please enter a transaction ID');
      return;
    }

    setProcessingPayment(requestId);

    try {
      const result = await updatePaymentStatus(
        requestId,
        action === 'pay' ? 'paid' : 'rejected',
        {
          adminEmail: user?.email,
          transactionId: transactionId,
          paymentMethod: paymentMethod,
          reason: action === 'reject' ? 'Rejected by admin' : undefined
        }
      );

      if (result.success) {
        alert(result.message);
        setShowPaymentModal(false);
        setSelectedRequest(null);
        setTransactionId('');

        // Refresh statistics
        const statsResult = await getPaymentStatistics();
        if (statsResult.success) {
          setPaymentStats(statsResult.data);
        }

        // Refresh search if in search mode
        if (searchedArtist) {
          handleSearchArtist();
        }
      } else {
        alert('Error: ' + result.message);
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Failed to process payment');
    } finally {
      setProcessingPayment(null);
    }
  };

  const handleUploadRevenue = (e) => {
    e.preventDefault();
    alert('Revenue sheet uploaded and processed!');
    setShowUploadForm(false);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="admin" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>Revenue Management</h1>
            <p className="text-secondary">Upload and manage monthly revenue distribution</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowUploadForm(true)}>
            <Upload size={20} />
            Upload Revenue Sheet
          </button>
        </div>

        <div style={styles.statsGrid}>
          <div style={{ ...styles.statCard, ...{ position: 'relative', overflow: 'hidden' } }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, hsl(160, 84%, 39%), hsl(142, 76%, 56%))', opacity: 0.1, zIndex: 0 }}></div>
            <div style={styles.statIcon}>
              <DollarSign size={32} color="#4ADE80" />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>₹{(monthlyRevenue[0].totalRevenue / 1000).toFixed(0)}K</div>
              <div style={styles.statLabel}>THIS MONTH REVENUE</div>
            </div>
          </div>

          <div style={{ ...styles.statCard, ...{ position: 'relative', overflow: 'hidden' } }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, hsl(330, 85%, 60%), hsl(350, 89%, 60%))', opacity: 0.1, zIndex: 0 }}></div>
            <div style={styles.statIcon}>
              <TrendingUp size={32} color="#F472B6" />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>₹{(monthlyRevenue[0].artistPayouts / 1000).toFixed(0)}K</div>
              <div style={styles.statLabel}>ARTIST PAYOUTS</div>
            </div>
          </div>

          <div style={{ ...styles.statCard, ...{ position: 'relative', overflow: 'hidden' } }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, hsl(280, 85%, 60%), hsl(290, 70%, 65%))', opacity: 0.1, zIndex: 0 }}></div>
            <div style={styles.statIcon}>
              <TrendingUp size={32} color="#C084FC" />
            </div>
            <div style={styles.statContent}>
              <div style={styles.statValue}>₹{(monthlyRevenue[0].platformFee / 1000).toFixed(0)}K</div>
              <div style={styles.statLabel}>TOTAL REVENUE GENERATED</div>
            </div>
          </div>
        </div>

        {/* Search Bar Section */}
        <div className="content-section glass-card-elevated" style={{ marginBottom: 'var(--space-2xl)' }}>
          <h2 className="section-title">Search Artist Payments</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>
            Search for specific artist payment requests by email
          </p>

          <div style={{
            display: 'flex',
            gap: 'var(--space-md)',
            marginBottom: 'var(--space-lg)'
          }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search
                size={20}
                style={{
                  position: 'absolute',
                  left: 'var(--space-lg)',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-secondary)'
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearchArtist()}
                placeholder="Enter artist email (e.g., pawartushar710@gmail.com)"
                style={{
                  width: '100%',
                  padding: 'var(--space-lg) var(--space-lg) var(--space-lg) calc(var(--space-lg) + 30px)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-primary)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: 'var(--text-primary)',
                  fontSize: '1rem'
                }}
              />
            </div>
            <button
              onClick={handleSearchArtist}
              disabled={searchLoading}
              className="btn btn-primary"
              style={{
                padding: 'var(--space-lg) var(--space-2xl)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)'
              }}
            >
              {searchLoading ? (
                <>
                  <div style={styles.spinnerSmall}></div>
                  Searching...
                </>
              ) : (
                <>
                  <Search size={20} />
                  Search
                </>
              )}
            </button>
            {searchedArtist && (
              <button
                onClick={handleClearSearch}
                className="btn btn-ghost"
                style={{
                  padding: 'var(--space-lg) var(--space-xl)'
                }}
              >
                Clear Search
              </button>
            )}
          </div>

          {searchedArtist && (
            <div style={{
              padding: 'var(--space-lg)',
              background: 'rgba(139, 92, 246, 0.1)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-lg)',
              border: '1px solid rgba(139, 92, 246, 0.3)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ marginBottom: 'var(--space-xs)', color: 'var(--primary)' }}>
                    Search Results for: {searchQuery}
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                    Found {searchedArtist.requests.length} payment request(s)
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--primary)' }}>
                      ₹{searchedArtist.totalAmount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Total Amount
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--warning)' }}>
                      {searchedArtist.pendingCount}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      Pending
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* All Payment Requests Section with Status Filters */}
        <div className="content-section glass-card-elevated" style={{ marginBottom: 'var(--space-2xl)' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-xl)'
          }}>
            <h2 className="section-title">
              All Payment Requests
            </h2>

            <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
              <button
                onClick={() => setFilterStatus('all')}
                style={{
                  ...styles.filterBtn,
                  border: filterStatus === 'all' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                  backgroundColor: filterStatus === 'all' ? 'var(--primary)' : 'transparent',
                  color: filterStatus === 'all' ? 'white' : 'var(--text-primary)'
                }}
                onMouseEnter={(e) => {
                  if (filterStatus !== 'all') {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (filterStatus !== 'all') {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                All ({paymentRequests.length})
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                style={{
                  ...styles.filterBtn,
                  border: filterStatus === 'pending' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                  backgroundColor: filterStatus === 'pending' ? 'var(--primary)' : 'transparent',
                  color: filterStatus === 'pending' ? 'white' : 'var(--text-primary)'
                }}
                onMouseEnter={(e) => {
                  if (filterStatus !== 'pending') {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (filterStatus !== 'pending') {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                Pending ({paymentRequests.filter(r => r.status === 'pending').length})
              </button>
              <button
                onClick={() => setFilterStatus('paid')}
                style={{
                  ...styles.filterBtn,
                  border: filterStatus === 'paid' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                  backgroundColor: filterStatus === 'paid' ? 'var(--primary)' : 'transparent',
                  color: filterStatus === 'paid' ? 'white' : 'var(--text-primary)'
                }}
                onMouseEnter={(e) => {
                  if (filterStatus !== 'paid') {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (filterStatus !== 'paid') {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                Paid ({paymentRequests.filter(r => r.status === 'paid').length})
              </button>
              <button
                onClick={() => setFilterStatus('rejected')}
                style={{
                  ...styles.filterBtn,
                  border: filterStatus === 'rejected' ? '2px solid var(--primary)' : '1px solid var(--border-primary)',
                  backgroundColor: filterStatus === 'rejected' ? 'var(--primary)' : 'transparent',
                  color: filterStatus === 'rejected' ? 'white' : 'var(--text-primary)'
                }}
                onMouseEnter={(e) => {
                  if (filterStatus !== 'rejected') {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (filterStatus !== 'rejected') {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                Rejected ({paymentRequests.filter(r => r.status === 'rejected').length})
              </button>
            </div>
          </div>

          {loading ? (
            <div style={{
              padding: 'var(--space-3xl)',
              textAlign: 'center',
              color: 'var(--text-secondary)'
            }}>
              <div style={styles.spinner}></div>
              <p>Loading payment requests...</p>
            </div>
          ) : filteredRequests.length === 0 ? (
            <div style={{
              padding: 'var(--space-3xl)',
              textAlign: 'center',
              color: 'var(--text-secondary)'
            }}>
              <AlertCircle size={48} style={{ margin: '0 auto var(--space-md)' }} />
              <p>No payment requests found</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Artist/User</th>
                    <th>Song Title</th>
                    <th>Amount</th>
                    <th>Request Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map(request => (
                    <tr key={request.id}>
                      <td>
                        <div>
                          <div style={{ fontWeight: '500' }}>
                            {request.artistName || request.userName || 'Unknown'}
                          </div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            {request.artistEmail || request.userEmail}
                          </div>
                        </div>
                      </td>
                      <td>{request.songTitle || 'N/A'}</td>
                      <td style={styles.amountPositive}>
                        ₹{parseFloat(request.amount || 0).toLocaleString()}
                      </td>
                      <td>
                        {request.requestDate || request.createdAt ?
                          new Date(request.requestDate || request.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          }) :
                          'Invalid Date'
                        }
                      </td>
                      <td>
                        <span className={`badge ${request.status === 'pending' ? 'badge-warning' :
                            request.status === 'paid' ? 'badge-success' :
                              'badge-danger'
                          }`}>
                          {request.status === 'pending' && <Clock size={14} />}
                          {request.status === 'paid' && <Check size={14} />}
                          {request.status === 'rejected' && <X size={14} />}
                          {request.status?.toUpperCase() || 'PENDING'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Artist Payment Requests Section - Grouped by Artist */}
        <div className="content-section glass-card-elevated">
          <h2 className="section-title">Artist Payment Requests</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)' }}>
            Click on an artist to view their song payment requests
          </p>

          {loading ? (
            <div style={{
              padding: 'var(--space-3xl)',
              textAlign: 'center',
              color: 'var(--text-secondary)'
            }}>
              <div style={styles.spinner}></div>
              <p>Loading artists...</p>
            </div>
          ) : artistGroups.length === 0 ? (
            <div style={{
              padding: 'var(--space-3xl)',
              textAlign: 'center',
              color: 'var(--text-secondary)'
            }}>
              <AlertCircle size={48} style={{ margin: '0 auto var(--space-md)' }} />
              <p>No artists with payment requests found</p>
            </div>
          ) : (
            <div className="artists-list">
              {artistGroups.map(artist => (
                <div key={artist.artistEmail} style={styles.artistItem}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 32px rgba(139, 92, 246, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}>
                  {/* Artist Header - Clickable */}
                  <div
                    style={styles.artistHeaderClickable}
                    onClick={() => handleToggleArtist(artist.artistEmail)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(139, 92, 246, 0.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <h3 style={{
                        color: 'var(--primary)',
                        marginBottom: 'var(--space-xs)',
                        fontSize: '1.25rem'
                      }}>
                        {artist.artistName}
                      </h3>
                      <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.9rem',
                        margin: 0
                      }}>
                        {artist.artistEmail}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
                      {/* Statistics */}
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--primary)' }}>
                          ₹{artist.totalAmount.toLocaleString()}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          Total Amount
                        </div>
                      </div>

                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--warning)' }}>
                          {artist.pendingCount}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          Pending
                        </div>
                      </div>

                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--success)' }}>
                          {artist.paidCount}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                          Paid
                        </div>
                      </div>

                      {/* Arrow indicator */}
                      <span style={{
                        fontSize: '1.5rem',
                        transform: expandedArtist === artist.artistEmail ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease'
                      }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {/* Expanded Song Requests */}
                  {expandedArtist === artist.artistEmail && (
                    <div style={{
                      padding: 'var(--space-lg)',
                      paddingTop: 0,
                      borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                      <h4 style={{
                        marginTop: 'var(--space-lg)',
                        marginBottom: 'var(--space-md)',
                        color: 'var(--text-primary)'
                      }}>
                        Song Payment Requests ({artist.requests.length})
                      </h4>

                      <div className="table-container">
                        <table className="table">
                          <thead>
                            <tr>
                              <th>Song Title</th>
                              <th>Amount</th>
                              <th>Request Date</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {artist.requests.map(request => (
                              <tr key={request.id}>
                                <td style={{ fontWeight: '500' }}>
                                  {request.songTitle || 'N/A'}
                                </td>
                                <td style={styles.amountPositive}>
                                  ₹{parseFloat(request.amount || 0).toLocaleString()}
                                </td>
                                <td>
                                  {request.requestDate || request.createdAt ?
                                    new Date(request.requestDate || request.createdAt).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                      day: 'numeric'
                                    }) :
                                    'Invalid Date'
                                  }
                                </td>
                                <td>
                                  <span className={`badge ${request.status === 'pending' ? 'badge-warning' :
                                      request.status === 'paid' ? 'badge-success' :
                                        'badge-danger'
                                    }`}>
                                    {request.status === 'pending' && <Clock size={14} />}
                                    {request.status === 'paid' && <Check size={14} />}
                                    {request.status === 'rejected' && <X size={14} />}
                                    {request.status?.toUpperCase() || 'PENDING'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Artist Summary */}
                      <div style={{
                        marginTop: 'var(--space-lg)',
                        padding: 'var(--space-md)',
                        background: 'rgba(139, 92, 246, 0.1)',
                        borderRadius: 'var(--radius-md)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 'var(--space-md)'
                      }}>
                        <div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            Pending Amount
                          </div>
                          <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--warning)' }}>
                            ₹{artist.pendingAmount.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            Paid Amount
                          </div>
                          <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--success)' }}>
                            ₹{artist.paidAmount.toLocaleString()}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                            Total Songs
                          </div>
                          <div style={{ fontSize: '1.25rem', fontWeight: '600', color: 'var(--primary)' }}>
                            {artist.requests.length}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {showUploadForm && (
          <div className="modal-overlay" onClick={() => setShowUploadForm(false)}>
            <div className="modal-content glass-card-elevated" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Upload Monthly Revenue Sheet</h2>

              <form onSubmit={handleUploadRevenue}>
                <div className="form-group">
                  <label className="form-label">Month</label>
                  <input type="month" className="form-input" required />
                </div>

                <div className="form-group">
                  <label className="form-label">Revenue Excel File</label>
                  <input
                    type="file"
                    id="revenueFile"
                    className="form-file"
                    accept=".xlsx,.xls,.csv"
                    required
                  />
                  <label htmlFor="revenueFile" className="form-file-label">
                    <Upload size={20} />
                    Choose Excel file
                  </label>
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setShowUploadForm(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Upload & Process
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Payment Processing Modal - Opens when clicking Pay button */}
        {showPaymentModal && selectedRequest && (
          <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
            <div className="modal-content glass-card-elevated" onClick={(e) => e.stopPropagation()}>
              <h2 className="modal-title">Process Payment</h2>

              <div style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{
                  padding: 'var(--space-lg)',
                  background: 'rgba(139, 92, 246, 0.1)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: 'var(--space-lg)'
                }}>
                  <div style={{ marginBottom: 'var(--space-sm)' }}>
                    <strong>Artist:</strong> {selectedRequest.artistName || selectedRequest.userName}
                  </div>
                  <div style={{ marginBottom: 'var(--space-sm)' }}>
                    <strong>Email:</strong> {selectedRequest.artistEmail || selectedRequest.userEmail}
                  </div>
                  <div style={{ marginBottom: 'var(--space-sm)' }}>
                    <strong>Song:</strong> {selectedRequest.songTitle || 'N/A'}
                  </div>
                  <div style={{ fontSize: '1.5rem', color: 'var(--primary)', marginTop: 'var(--space-md)' }}>
                    <strong>Amount: ₹{parseFloat(selectedRequest.amount || 0).toLocaleString()}</strong>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Method</label>
                  <select
                    className="form-input"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="UPI">UPI</option>
                    <option value="PayPal">PayPal</option>
                    <option value="Cheque">Cheque</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Transaction ID</label>
                  <input
                    type="text"
                    className="form-input"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="Enter transaction/reference ID"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowPaymentModal(false)}
                  disabled={processingPayment}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleProcessPayment(selectedRequest.id, 'reject')}
                  disabled={processingPayment}
                >
                  <X size={18} />
                  {processingPayment ? 'Processing...' : 'Reject'}
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => handleProcessPayment(selectedRequest.id, 'pay')}
                  disabled={processingPayment || !transactionId.trim()}
                >
                  <Check size={18} />
                  {processingPayment ? 'Processing...' : 'Confirm Payment'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add CSS for animation */}
      <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                
                @media (max-width: 1024px) {
                    .stats-grid {
                        grid-template-columns: repeat(2, 1fr) !important;
                    }
                }
                
                @media (max-width: 768px) {
                    .stats-grid {
                        grid-template-columns: 1fr !important;
                    }
                    
                    .stat-value {
                        font-size: 2.5rem !important;
                    }
                }
            `}</style>
    </div>
  );
};

export default RevenueManagement;