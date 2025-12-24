import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { TrendingUp, Music, DollarSign, Eye, Download, Heart, MapPin, Smartphone, CheckCircle, Clock, XCircle, Users, Play, Pause } from 'lucide-react';
import { database } from '../../firebase';
import { ref, onValue } from 'firebase/database';

const ArtistDashboard = () => {
  const navigate = useNavigate();
  const [activeCard, setActiveCard] = useState(null);

  const { user } = useAuth();
  const [songs, setSongs] = useState([]);
  const [stats, setStats] = useState({
    draftSongs: 0,
    inReviewSongs: 0,
    releasedSongs: 0,
    rejectedSongs: 0,
    totalPlays: 0,
    recentRevenue: 0,
    lifetimeRevenue: 0
  });


  useEffect(() => {
    if (user) {
      const songsRef = ref(database, 'songs');
      const unsubscribe = onValue(songsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const artistSongs = Object.keys(data)
            .map(key => ({ id: key, ...data[key] }))
            .filter(song => song.artistId === user.uid);

          // Sort by date (newest first)
          artistSongs.sort((a, b) => new Date(b.submittedAt || b.date) - new Date(a.submittedAt || a.date));

          setSongs(artistSongs);

          // Calculate stats
          const drafts = artistSongs.filter(s => s.status === 'draft');
          const pending = artistSongs.filter(s => s.status === 'pending');
          const approved = artistSongs.filter(s => s.status === 'approved');
          const rejected = artistSongs.filter(s => s.status === 'rejected');

          setStats(prev => ({
            ...prev,
            draftSongs: drafts.length,
            inReviewSongs: pending.length,
            releasedSongs: approved.length,
            rejectedSongs: rejected.length,
            totalPlays: artistSongs.reduce((acc, curr) => acc + (curr.plays || 0), 0)
          }));
        }
      });
      return () => unsubscribe();
    }
  }, [user]);

  // Fetch payment requests for revenue calculation
  useEffect(() => {
    if (user) {
      const emailKey = user.email.replace(/\./g, '_').replace(/@/g, '_at_');
      const paymentsRef = ref(database, `paymentRequests/${emailKey}`);

      const unsubscribe = onValue(paymentsRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const requests = Object.values(data);

          // Calculate lifetime revenue (all paid)
          const lifetimeRevenue = requests
            .filter(r => r.status === 'paid')
            .reduce((acc, curr) => acc + (curr.amount || 0), 0);

          // Calculate recent revenue (paid in last 30 days)
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          const recentRevenue = requests
            .filter(r => r.status === 'paid' && new Date(r.paidAt) > thirtyDaysAgo)
            .reduce((acc, curr) => acc + (curr.amount || 0), 0);

          setStats(prev => ({
            ...prev,
            recentRevenue,
            lifetimeRevenue
          }));
        } else {
          setStats(prev => ({
            ...prev,
            recentRevenue: 0,
            lifetimeRevenue: 0
          }));
        }
      });

      return () => unsubscribe();
    }
  }, [user]);

  // Filter songs for display
  const draftSongs = songs.filter(s => s.status === 'draft');
  const inReviewSongs = songs.filter(s => s.status === 'pending');
  const releasedSongs = songs.filter(s => s.status === 'approved');
  const rejectedSongs = songs.filter(s => s.status === 'rejected');

  const handleCardClick = (cardName) => {
    console.log('Card clicked:', cardName, 'Current activeCard:', activeCard);
    setActiveCard(activeCard === cardName ? null : cardName);
  };

  // Audio playback state
  const [playingSongId, setPlayingSongId] = useState(null);
  const [audioElement, setAudioElement] = useState(null);

  const handleSongPlay = (song) => {
    // If clicking the same song, toggle play/pause
    if (playingSongId === song.id) {
      if (audioElement && !audioElement.paused) {
        audioElement.pause();
        setPlayingSongId(null);
      } else if (audioElement) {
        audioElement.play();
        setPlayingSongId(song.id);
      }
    } else {
      // Stop current song and play new one
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }

      if (song.audioUrl) {
        const audio = new Audio(song.audioUrl);
        audio.play();
        setAudioElement(audio);
        setPlayingSongId(song.id);

        // Reset when song ends
        audio.onended = () => {
          setPlayingSongId(null);
        };
      } else {
        alert('Audio file not available for this song');
      }
    }
  };

  const renderContent = () => {
    switch (activeCard) {
      case 'draft':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Draft Songs</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Artist</th>
                    <th>Date</th>
                    <th>Duration</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {draftSongs.length === 0 ? (
                    <tr><td colSpan="5" style={{ textAlign: 'center' }}>No draft songs</td></tr>
                  ) : draftSongs.map(song => (
                    <tr key={song.id}>
                      <td>
                        <div className="song-title">
                          <Music size={16} />
                          {song.title}
                        </div>
                      </td>
                      <td>{song.artistName || 'Unknown'}</td>
                      <td>{song.submittedAt ? new Date(song.submittedAt).toLocaleDateString() : 'N/A'}</td>
                      <td>{song.duration || 'N/A'}</td>
                      <td>
                        <button
                          className="btn-icon"
                          onClick={() => navigate('/artist/upload', { state: { draftData: song } })}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'review':
        return (
          <div className="card-content glass-card-elevated">
            <h3>In Review Songs</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Submitted On</th>
                    <th>Duration</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inReviewSongs.length === 0 ? (
                    <tr><td colSpan="4" style={{ textAlign: 'center' }}>No songs in review</td></tr>
                  ) : inReviewSongs.map(song => (
                    <tr key={song.id}>
                      <td>
                        <div className="song-title">
                          <Music size={16} />
                          {song.title}
                        </div>
                      </td>
                      <td>{song.submittedAt ? new Date(song.submittedAt).toLocaleDateString() : 'N/A'}</td>
                      <td>{song.duration || 'N/A'}</td>
                      <td>
                        <span className="badge badge-warning">
                          <Clock size={14} />
                          Under Review
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'released':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Released Songs</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Release Date</th>
                    <th>Streams</th>
                    <th>Earnings</th>
                  </tr>
                </thead>
                <tbody>
                  {releasedSongs.length === 0 ? (
                    <tr><td colSpan="4" style={{ textAlign: 'center' }}>No released songs</td></tr>
                  ) : releasedSongs.map(song => (
                    <tr key={song.id}>
                      <td>
                        <div className="song-title">
                          <Music size={16} />
                          {song.title}
                        </div>
                      </td>
                      <td>{song.releaseDate ? new Date(song.releaseDate).toLocaleDateString() : 'N/A'}</td>
                      <td>{(song.plays || 0).toLocaleString()}</td>
                      <td>₹{(song.earnings || 0).toLocaleString()}</td>
                    </tr>
                  ))}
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
                    <th>Date</th>
                    <th>Rejection Reason</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rejectedSongs.length === 0 ? (
                    <tr><td colSpan="4" style={{ textAlign: 'center' }}>No rejected songs</td></tr>
                  ) : rejectedSongs.map(song => (
                    <tr key={song.id}>
                      <td>
                        <div className="song-title">
                          <Music size={16} />
                          {song.title}
                        </div>
                      </td>
                      <td>{song.submittedAt ? new Date(song.submittedAt).toLocaleDateString() : 'N/A'}</td>
                      <td>{song.rejectionReason || 'N/A'}</td>
                      <td>
                        <button className="btn-icon"><Eye size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'plays':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Total Plays - Approved Songs</h3>
            <div className="content-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Release Date</th>
                    <th>Plays</th>
                  </tr>
                </thead>
                <tbody>
                  {releasedSongs.length === 0 ? (
                    <tr><td colSpan="3" style={{ textAlign: 'center' }}>No approved songs</td></tr>
                  ) : releasedSongs.map(song => (
                    <tr key={song.id}>
                      <td>
                        <div className="song-title">
                          <Music size={16} />
                          {song.title}
                        </div>
                      </td>
                      <td>{song.releaseDate ? new Date(song.releaseDate).toLocaleDateString() : 'N/A'}</td>
                      <td>{(song.plays || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'recentRevenue':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Recent Revenue Details</h3>
            <p>Recent earnings breakdown and transaction history.</p>
          </div>
        );
      case 'lifetimeRevenue':
        return (
          <div className="card-content glass-card-elevated">
            <h3>Lifetime Revenue Details</h3>
            <p>Complete revenue analytics and historical data.</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="artist" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>Artist Dashboard</h1>
            <p className="text-secondary">Welcome back! Here's your music performance</p>
          </div>
        </div>

        {/* Notice Banner */}
        <div className="notice-banner">
          <strong>Notice!</strong> Due to increased song submissions, it might take 3-6 days for your track to release. We're doing our best to make it faster. Thanks for your patience!
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div
            className={`stat-card glass-card orange-gradient clickable ${activeCard === 'draft' ? 'active' : ''}`}
            onClick={() => handleCardClick('draft')}
          >
            <div className="stat-header">
              <h3>DRAFT SONGS</h3>
              <Music size={32} />
            </div>
            <div className="stat-number">{stats.draftSongs}</div>
          </div>

          <div
            className={`stat-card glass-card pink-gradient clickable ${activeCard === 'review' ? 'active' : ''}`}
            onClick={() => handleCardClick('review')}
          >
            <div className="stat-header">
              <h3>IN REVIEW SONGS</h3>
              <Music size={32} />
            </div>
            <div className="stat-number">{stats.inReviewSongs}</div>
          </div>

          <div
            className={`stat-card glass-card purple-gradient clickable ${activeCard === 'released' ? 'active' : ''}`}
            onClick={() => handleCardClick('released')}
          >
            <div className="stat-header">
              <h3>RELEASED SONGS</h3>
              <Music size={32} />
            </div>
            <div className="stat-number">{stats.releasedSongs}</div>
          </div>

          <div
            className={`stat-card glass-card orange-gradient clickable ${activeCard === 'rejected' ? 'active' : ''}`}
            onClick={() => handleCardClick('rejected')}
          >
            <div className="stat-header">
              <h3>REJECTED SONGS</h3>
              <Music size={32} />
            </div>
            <div className="stat-number">{stats.rejectedSongs}</div>
          </div>
        </div>

        <div className="stats-grid stats-grid-3">
          <div
            className={`stat-card glass-card purple-gradient clickable ${activeCard === 'plays' ? 'active' : ''}`}
            onClick={() => handleCardClick('plays')}
          >
            <div className="stat-header">
              <h3>TOTAL PLAYS</h3>
              <Eye size={32} />
            </div>
            <div className="stat-number">{stats.totalPlays.toLocaleString()}</div>
          </div>

          <div
            className={`stat-card glass-card green-gradient clickable ${activeCard === 'recentRevenue' ? 'active' : ''}`}
            onClick={() => handleCardClick('recentRevenue')}
          >
            <div className="stat-header">
              <h3>RECENT REVENUE (₹)</h3>
              <DollarSign size={32} />
            </div>
            <div className="stat-number">{stats.recentRevenue}</div>
          </div>

          <div
            className={`stat-card glass-card green-gradient clickable ${activeCard === 'lifetimeRevenue' ? 'active' : ''}`}
            onClick={() => handleCardClick('lifetimeRevenue')}
          >
            <div className="stat-header">
              <h3>LIFETIME REVENUE (₹)</h3>
              <DollarSign size={32} />
            </div>
            <div className="stat-number">{stats.lifetimeRevenue}</div>
          </div>
        </div>

        {/* Dynamic Content */}
        {activeCard && renderContent()}

        {/* Recent Releases Section */}
        {releasedSongs.length > 0 && (
          <div className="recent-releases-section">
            <h2 className="section-title">Recent Releases</h2>
            <p className="section-subtitle">These songs are recently released to all platforms.</p>

            <div className="releases-scroll-container">
              {releasedSongs.map(song => (
                <div
                  key={song.id}
                  className={`release-card ${playingSongId === song.id ? 'playing' : ''}`}
                  onClick={() => handleSongPlay(song)}
                >
                  <div className="release-cover">
                    {song.coverImage ? (
                      <img src={song.coverImage} alt={song.title} />
                    ) : (
                      <div className="release-cover-placeholder">
                        <Music size={48} />
                      </div>
                    )}
                    <div className="play-overlay">
                      {playingSongId === song.id ? (
                        <Pause size={40} />
                      ) : (
                        <Play size={40} />
                      )}
                    </div>
                  </div>
                  <div className="release-info">
                    <h3 className="release-title">{song.title}</h3>
                    <p className="release-artist">{song.artistName || user?.name}</p>
                    <p className="release-date">
                      {song.submittedAt ? new Date(song.submittedAt).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <style>{`
        .dashboard-layout {
          display: flex;
          min-height: 100vh;
        }

        .dashboard-main {
          flex: 1;
          margin-left: 280px;
          padding: var(--space-2xl);
        }

        .dashboard-header {
          margin-bottom: var(--space-2xl);
        }

        .dashboard-header h1 {
          margin-bottom: var(--space-xs);
        }

        .notice-banner {
          background: linear-gradient(135deg, rgba(254, 243, 199, 0.15), rgba(253, 230, 138, 0.15));
          backdrop-filter: blur(10px);
          border: 1px solid rgba(146, 64, 14, 0.2);
          color: #FCD34D;
          padding: var(--space-lg);
          border-radius: var(--radius-lg);
          margin-bottom: var(--space-2xl);
          font-size: 0.875rem;
        }

        .notice-banner strong {
          font-weight: 700;
          color: #FBBF24;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-lg);
          margin-bottom: var(--space-xl);
        }

        .stats-grid-3 {
          grid-template-columns: repeat(3, 1fr);
        }

        .stat-card {
          padding: var(--space-md);
          border-radius: var(--radius-xl);
          position: relative;
          overflow: hidden;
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
          transition: all var(--transition-base);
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
          animation: slideDown 0.3s ease-out;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(168, 85, 247, 0.3);
          border-radius: var(--radius-lg);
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

        .btn-icon {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: var(--color-text-primary);
          padding: var(--space-xs);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .btn-icon:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .badge-warning {
          background: rgba(251, 191, 36, 0.2);
          color: rgb(251, 191, 36);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
        }

        .song-title {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          font-weight: 500;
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

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 1200px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .stats-grid-3 {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .dashboard-main {
            margin-left: 0;
            padding: var(--space-lg);
          }

          .stats-grid,
          .stats-grid-3 {
            grid-template-columns: 1fr;
          }

          .stat-number {
            font-size: 2.5rem;
          }
        }

        .recent-releases-section {
          margin: var(--space-3xl) 0;
          padding: var(--space-2xl);
          background: rgba(255, 255, 255, 0.02);
          border-radius: var(--radius-xl);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .section-title {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: var(--space-xs);
          color: var(--color-text-primary);
        }

        .section-subtitle {
          font-size: 0.9375rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-xl);
        }

        .releases-scroll-container {
          display: flex;
          gap: var(--space-lg);
          overflow-x: auto;
          padding-bottom: var(--space-md);
          scrollbar-width: thin;
          scrollbar-color: rgba(168, 85, 247, 0.5) rgba(255, 255, 255, 0.1);
        }

        .releases-scroll-container::-webkit-scrollbar {
          height: 8px;
        }

        .releases-scroll-container::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-full);
        }

        .releases-scroll-container::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.5);
          border-radius: var(--radius-full);
        }

        .releases-scroll-container::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.7);
        }

        .release-card {
          min-width: 200px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .release-card.playing {
          border-color: rgba(168, 85, 247, 0.8);
          box-shadow: 0 4px 16px rgba(168, 85, 247, 0.4);
        }

        .release-cover {
          width: 200px;
          height: 200px;
          background: var(--gradient-primary);
          position: relative;
          overflow: hidden;
        }

        .release-cover img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .release-cover-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          opacity: 0.7;
        }

        .play-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 1;
          transition: all 0.3s ease;
          color: white;
        }

        .release-card.playing .play-overlay {
          background: rgba(168, 85, 247, 0.7);
        }

        .release-info {
          padding: var(--space-md);
        }

        .release-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-xs);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .release-artist {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-xs);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .release-date {
          font-size: 0.75rem;
          color: var(--color-text-tertiary);
          margin: 0;
        }
      `}</style>
    </div>
  );
};

export default ArtistDashboard;
