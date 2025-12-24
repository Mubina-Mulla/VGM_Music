import { ArrowRight } from 'lucide-react';
import Navbar from '../../components/Navbar';

const DistributionPlatformPage = ({ embedded = false }) => {
  const streamingPlatforms = [
    'Spotify', 'Apple Music', 'Amazon Music', 'YouTube Music',
    'Deezer', 'Tidal', 'Pandora', 'SoundCloud',
    'TikTok', 'Instagram Music', 'Facebook Music', 'Napster',
    'Anghami', 'JioSaavn'
  ];

  const digitalStores = [
    'iTunes', 'Amazon', 'Google Play', 'Beatport',
    'Traxsource', 'Juno Download', '7Digital', 'Boomplay',
    'KKBox', 'NetEase'
  ];

  const regionalPlatforms = [
    'QQ Music (China)',
    'NetEase (China)',
    'Line Music (Japan)',
    'AWA (Japan)',
    'Yandex Music (Russia)',
    'VK Music (Russia)',
    'Hungama (India)',
    'Gaana (India)',
    'Bugs! (Korea)',
    'Melon (Korea)',
    'Joox (Southeast Asia)'
  ];

  const videoPlatforms = [
    'YouTube Content ID',
    'Apple Music Video',
    'Tidal Video',
    'Facebook Video',
    'TikTok Video',
    'Vevo',
    'Amazon Music Video',
    'Deezer Video',
    'Instagram Video'
  ];

  return (
    <div className="platform-page">
      {!embedded && <Navbar />}

      <section className="platform-hero">
        <div className="container">
          <h1 className="platform-title">Distribution Platforms</h1>
        </div>
      </section>

      <section className="platforms-section">
        <div className="container">
          <div className="platforms-grid">
            {/* Streaming Platforms */}
            <div className="platform-card glass-card">
              <div className="platform-header">
                <h2>Streaming</h2>
                <ArrowRight size={24} />
              </div>
              <div className="platform-list">
                {streamingPlatforms.map((platform, index) => (
                  <div key={index} className="platform-item">
                    {platform}
                  </div>
                ))}
              </div>
            </div>

            {/* Digital Stores */}
            <div className="platform-card glass-card">
              <div className="platform-header">
                <h2>Digital Stores</h2>
                <ArrowRight size={24} />
              </div>
              <div className="platform-list">
                {digitalStores.map((platform, index) => (
                  <div key={index} className="platform-item">
                    {platform}
                  </div>
                ))}
              </div>
            </div>

            {/* Regional Platforms */}
            <div className="platform-card glass-card">
              <div className="platform-header">
                <h2>Regional Platforms</h2>
                <ArrowRight size={24} />
              </div>
              <div className="platform-list">
                {regionalPlatforms.map((platform, index) => (
                  <div key={index} className="platform-item">
                    {platform}
                  </div>
                ))}
              </div>
            </div>

            {/* Video Platforms */}
            <div className="platform-card glass-card">
              <div className="platform-header">
                <h2>Video Platforms</h2>
                <ArrowRight size={24} />
              </div>
              <div className="platform-list">
                {videoPlatforms.map((platform, index) => (
                  <div key={index} className="platform-item">
                    {platform}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .platform-page {
          min-height: ${embedded ? 'auto' : '100vh'};
          background: #0E1020;
        }

        .platform-hero {
          padding: ${embedded ? '4rem 0 3rem' : '6rem 0 4rem'};
          text-align: center;
        }

        .platform-title {
          font-size: 3rem;
          font-weight: 700;
          color: white;
          margin: 2rem 0;
        }

        .platforms-section {
          padding: ${embedded ? '0 0 var(--space-2xl)' : 'var(--space-2xl) 0 var(--space-3xl)'};
        }

        .platforms-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-2xl);
        }

        .platform-card {
          padding: var(--space-2xl);
          background: #151832;
          border: 1px solid #252A4A;
          border-radius: var(--radius-2xl);
          transition: all var(--transition-base);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        }

        .platform-card:hover {
          transform: translateY(-4px);
          background: #1F2450;
          border-color: #252A4A;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.5);
        }

        .platform-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-xl);
          padding-bottom: var(--space-md);
          border-bottom: 1px solid #252A4A;
        }

        .platform-header h2 {
          font-size: 1.5rem;
          font-weight: 600;
          font-weight: bold;
          color: #FF2E63;
          margin: 0;
        }

        .platform-header svg {
          color: #FF2E63;
        }

        .platform-list {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-md);
        }

        .platform-item {
          padding: var(--space-md);
          background: rgba(37, 42, 74, 0.3);
          border-radius: var(--radius-lg);
          color: #9ca3af;
          font-size: 0.9375rem;
          transition: all var(--transition-base);
          cursor: pointer;
        }

        .platform-item:hover {
          background: #121434;
          transform: translateX(4px);
        }

        @media (max-width: 768px) {
          .platform-title {
            font-size: 2rem;
          }

          .platforms-grid {
            grid-template-columns: 1fr;
            gap: var(--space-xl);
          }

          .platform-list {
            grid-template-columns: 1fr;
          }

          .platform-card {
            padding: var(--space-lg);
          }
        }
      `}</style>
    </div>
  );
};

export default DistributionPlatformPage;
