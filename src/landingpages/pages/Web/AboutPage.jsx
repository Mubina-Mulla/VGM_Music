import { Music, Target, Eye, Users, Award, Globe } from 'lucide-react';
import Navbar from '../../components/Navbar';

const AboutPage = ({ embedded = false }) => {
    const stats = [
        { icon: Users, label: 'Active Artists', value: '10,000+' },
        { icon: Music, label: 'Songs Distributed', value: '50,000+' },
        { icon: Globe, label: 'Countries Reached', value: '150+' },
        { icon: Award, label: 'Platform Partners', value: '200+' },
    ];



    const content = (
        <div className="about-page">
            {/* Hero Section */}
            <section className="about-hero">
                <div className="container">
                    <div className="about-hero-content">
                        <h1 className="about-hero-title">
                            About Loksetu Music
                        </h1>
                        <p className="about-hero-description">
                            Empowering independent artists with professional music distribution and marketing services.
                            Your music, your rights, our platform.
                        </p>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="about-stats">
                <div className="container">
                    <div className="stats-grid">
                        {stats.map((stat, index) => (
                            <div key={index} className="stat-card glass-card">
                                <div className="stat-icon">
                                    <stat.icon size={32} />
                                </div>
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Mission & Vision Section */}
            <section className="about-mission-vision">
                <div className="container">
                    <div className="mission-vision-grid">
                        <div className="mission-card glass-card">
                            <div className="mv-icon">
                                <Target size={40} />
                            </div>
                            <h2>Our Mission</h2>
                            <p>
                                To provide independent artists and labels with professional-grade music distribution
                                and marketing tools, enabling them to compete on equal footing with major labels
                                while maintaining full creative control and ownership of their work.
                            </p>
                        </div>
                        <div className="vision-card glass-card">
                            <div className="mv-icon">
                                <Eye size={40} />
                            </div>
                            <h2>Our Vision</h2>
                            <p>
                                To become the world's most trusted music distribution platform, recognized for
                                empowering artists, fostering creativity, and building a sustainable ecosystem
                                where music creators can thrive and reach global audiences.
                            </p>
                        </div>
                    </div>
                </div>
            </section>



            <style>{`
        .about-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #0B0B12, #1A1240, #FF2E63, #0B0B12);
        }

        /* Hero Section */
        .about-hero {
          padding: 8rem 0 4rem;
          position: relative;
          overflow: hidden;
        }

        .about-hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle at 50% 50%, rgba(168, 85, 247, 0.15), transparent 70%);
          pointer-events: none;
        }

        .about-hero-content {
          max-width: 800px;
          margin: 0 auto;
          text-align: center;
          position: relative;
          z-index: 1;
        }

        .about-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1.25rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 1.5rem;
        }

        .about-hero-title {
          font-size: 3.5rem;
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          letter-spacing: -0.03em;
          color: white;
        }

        .text-gradient {
          background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .about-hero-description {
          font-size: 1.25rem;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.7;
          max-width: 700px;
          margin: 0 auto;
        }

        /* Stats Section */
        .about-stats {
          padding: 4rem 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
        }

        .stat-card {
          padding: 2rem;
          text-align: center;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(168, 85, 247, 0.3);
        }

        .stat-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 64px;
          height: 64px;
          background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%);
          border-radius: 16px;
          margin-bottom: 1rem;
          color: white;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 900;
          color: white;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 1rem;
          color: rgba(255, 255, 255, 0.7);
          font-weight: 500;
        }

        /* Mission & Vision Section */
        .about-mission-vision {
          padding: 4rem 0;
        }

        .mission-vision-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .mission-card,
        .vision-card {
          padding: 3rem;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .mission-card:hover,
        .vision-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(168, 85, 247, 0.3);
        }

        .mv-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #a855f7 0%, #ec4899 100%);
          border-radius: 20px;
          margin-bottom: 1.5rem;
          color: white;
        }

        .mission-card h2,
        .vision-card h2 {
          font-size: 2rem;
          font-weight: 700;
          color: white;
          margin-bottom: 1rem;
        }

        .mission-card p,
        .vision-card p {
          font-size: 1.125rem;
          color: rgba(255, 255, 255, 0.8);
          line-height: 1.7;
        }



        /* Glass Card Effect */
        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .about-hero {
            padding: 6rem 0 3rem;
          }

          .about-hero-title {
            font-size: 2.5rem;
          }

          .about-hero-description {
            font-size: 1.125rem;
          }

          .stats-grid,
          .mission-vision-grid {
            grid-template-columns: 1fr;
          }

          .mission-card,
          .vision-card {
            padding: 2rem;
          }
        }
      `}</style>
        </div>
    );

    if (embedded) {
        return content;
    }

    return (
        <>
            <Navbar />
            {content}
        </>
    );
};

export default AboutPage;
