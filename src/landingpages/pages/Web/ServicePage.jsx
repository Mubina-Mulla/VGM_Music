import { Music, TrendingUp, Users, Award, Globe, Video, Shield, DollarSign, BarChart, Youtube, Mail, Building2 } from 'lucide-react';
import Navbar from '../../components/Navbar';

const ServicePage = ({ embedded = false }) => {
  const musicServices = [
    {
      icon: Music,
      title: 'Digital Music Distribution',
      description: 'Distribute your music to all major streaming platforms worldwide including Spotify, Apple Music, Amazon Music, and more'
    },
    {
      icon: TrendingUp,
      title: 'Music Marketing',
      description: 'Professional marketing campaigns to promote your music and grow your fanbase across digital platforms'
    },
    {
      icon: Music,
      title: 'Callertune (CRBT)',
      description: 'Set your music as callertunes on major telecom networks and earn from every play'
    },
    {
      icon: Users,
      title: 'Artist Services',
      description: 'Comprehensive support services for artists including profile management, content creation, and career guidance'
    },
    {
      icon: Award,
      title: 'Music Publishing',
      description: 'Protect and monetize your compositions with professional music publishing and rights management'
    },
    {
      icon: Shield,
      title: 'Content ID',
      description: 'Automatic content identification and monetization of your music across YouTube and other platforms'
    },
    {
      icon: Globe,
      title: 'Lyrics Distribution',
      description: 'Distribute your lyrics to major platforms and sync them with your music for enhanced listener experience'
    },
    {
      icon: Video,
      title: 'Video Distribution',
      description: 'Distribute your music videos to YouTube, Vevo, and other video platforms with professional support'
    },
    {
      icon: Shield,
      title: 'Illegal Takedown',
      description: 'Protect your content from piracy with automated takedown services for unauthorized uploads'
    },
    {
      icon: Award,
      title: 'IPRS Music Publishing',
      description: 'Register your works with IPRS (Indian Performing Right Society) for comprehensive rights protection'
    },
    {
      icon: DollarSign,
      title: 'Affordable',
      description: 'Budget-friendly pricing plans designed for independent artists and labels of all sizes'
    },
    {
      icon: BarChart,
      title: 'Report and Analytics',
      description: 'Detailed insights and analytics on your music performance, streams, revenue, and audience demographics'
    }
  ];

  return (
    <div className={`service-page ${embedded ? 'service-page-embedded' : ''}`}>
      {!embedded && <Navbar />}

      <section className="services-section">
        <div className="container">
          <div className="section-header">
            <h2>Our Services</h2>
            <p>Comprehensive solutions for music distribution</p>
          </div>

          {/* Services Grid */}
          <div className="services-grid">
            {musicServices.map((service, index) => {
              const ServiceIcon = service.icon;
              return (
                <div key={index} className="service-card glass-card">
                  <div className="service-icon">
                    <ServiceIcon size={32} />
                  </div>
                  <h3 className="service-title">{service.title}</h3>
                  <p className="service-description">{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <style>{`
        .service-page {
          min-height: 100vh;
          padding-top: 80px;
        }

        .service-page-embedded {
          padding-top: 0;
        }

        .services-section {
          padding: 5rem 0;
          background: linear-gradient(135deg, #0B0B12, #1A1240, #0B0B12);
          min-height: 100vh;
        }

        .section-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .section-header h2 {
          font-size: 3rem;
          margin-bottom: 1rem;
          color: white;
        }

        .section-header p {
          font-size: 1.25rem;
          color: white;
        }

        .tab-buttons {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .tab-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 2.5rem;
          font-size: 1.125rem;
          font-weight: 600;
          border-radius: 0.75rem;
          border: 2px solid rgba(212, 76, 187, 0.3);
          background: rgba(255, 255, 255, 0.05);
          color: rgba(255, 255, 255, 0.7);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .tab-btn:hover {
          background: rgba(124, 77, 255, 0.1);
          border-color: rgba(124, 77, 255, 0.5);
          color: white;
          transform: translateY(-2px);
        }

        .tab-btn.active {
          background: #D44CBB;
          border-color: transparent;
          color: white;
          box-shadow: 0 4px 20px rgba(212, 76, 187, 0.4);
        }

        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 2rem;
          animation: fadeIn 0.5s ease-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .service-card {
          padding: 2rem;
          text-align: center;
          transition: all 0.3s ease;
          background: #121629;
          border: 1px solid #1F2540;
          border-radius: 1rem;
        }

        .service-card:hover {
          transform: scale(1.05);
          border-color: #1F2540;
          box-shadow: 0 8px 30px rgba(212, 76, 187, 0.3);
        }

        .service-icon {
          width: 70px;
          height: 70px;
          margin: 0 auto 1.5rem;
          background: #D44CBB;
          border-radius: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 4px 20px rgba(212, 76, 187, 0.4);
        }

        .service-title {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #D44CBB;
        }

        .service-description {
          font-size: 0.9375rem;
          color: #9ca3af;
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .service-page {
            padding-top: 70px;
          }

          .service-page-embedded {
            padding-top: 0;
          }

          .services-section {
            padding: 3rem 0;
          }

          .section-header h2 {
            font-size: 2rem;
          }

          .section-header p {
            font-size: 1rem;
          }

          .tab-buttons {
            flex-direction: column;
            gap: 1rem;
            padding: 0 1rem;
          }

          .tab-btn {
            padding: 0.875rem 2rem;
            font-size: 1rem;
            justify-content: center;
          }

          .services-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
            padding: 0 1rem;
          }

          .service-card {
            padding: 1.5rem;
          }

          .service-icon {
            width: 60px;
            height: 60px;
          }

          .service-title {
            font-size: 1.125rem;
          }

          .service-description {
            font-size: 0.875rem;
          }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .services-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default ServicePage;
