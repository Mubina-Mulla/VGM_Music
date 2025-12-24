import { useState, useEffect } from 'react';
import { Mail, Facebook, Instagram, Youtube, Music, Shield, TrendingUp, Users, Zap, Award, Globe, Lock, ChevronLeft, ChevronRight } from 'lucide-react';
import Navbar from '../../components/Navbar';

const DigitalMarketingPage = () => {
  const musicFeatures = [
    {
      icon: Shield,
      title: 'Verified Artists',
      description: 'Complete KYC verification with PAN, Aadhar, and bank details for secure transactions',
      category: 'Music'
    },
    {
      icon: TrendingUp,
      title: 'Real-time Analytics',
      description: 'Track plays, downloads, audience location, and device statistics in real-time',
      category: 'Music'
    },
    {
      icon: Users,
      title: 'Admin Control',
      description: 'Comprehensive admin panel for user approvals, content moderation, and claims management',
      category: 'Music'
    },
    {
      icon: Zap,
      title: 'Instant Uploads',
      description: 'Upload songs with metadata, cover art, and schedule release dates effortlessly',
      category: 'Music'
    },
    {
      icon: Award,
      title: 'Royalty Management',
      description: 'Transparent earnings tracking with monthly statements and easy withdrawal requests',
      category: 'Music'
    },
    {
      icon: Globe,
      title: 'Global Distribution',
      description: 'Distribute your music worldwide with comprehensive rights management',
      category: 'Music'
    },
    {
      icon: Lock,
      title: 'Content Protection',
      description: 'File claims for copyright infringement and protect your creative work',
      category: 'Music'
    },
    {
      icon: Music,
      title: 'Professional Platform',
      description: 'Industry-standard tools for music release and distribution management',
      category: 'Music'
    }
  ];

  const marketingServices = [
    {
      icon: Mail,
      title: 'Email Marketing',
      description: 'Highly targeted email campaigns for new releases, pre-saves, and fan engagement with beautiful templates.',
      category: 'Marketing'
    },
    {
      icon: Facebook,
      title: 'Facebook Campaigns',
      description: 'Custom audiences, lookalikes and retargeting ads on Facebook to reach the exact listeners for your genre.',
      category: 'Marketing'
    },
    {
      icon: Instagram,
      title: 'Instagram Growth',
      description: 'Reels, stories and post strategy with consistent branding to build a strong artist profile on Instagram.',
      category: 'Marketing'
    },
    {
      icon: Youtube,
      title: 'YouTube Promotions',
      description: 'Thumbnails, SEO and paid discovery campaigns to grow views and subscribers on your YouTube channel.',
      category: 'Marketing'
    },
    {
      icon: Youtube,
      title: 'YouTube Management',
      description: 'Complete YouTube channel management including content strategy, optimization, and audience growth.',
      category: 'Marketing'
    },
    {
      icon: Users,
      title: 'Hospital Management',
      description: 'Professional management services for healthcare and hospitality sectors with digital solutions.',
      category: 'Marketing'
    },
    {
      icon: Facebook,
      title: 'Facebook Management',
      description: 'Full Facebook page management including content creation, community engagement, and performance tracking.',
      category: 'Marketing'
    },
  ];

  // Combine both arrays
  const allServices = [...musicFeatures, ...marketingServices];
  const [currentIndex, setCurrentIndex] = useState(8); // Start at first marketing service

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % allServices.length);
  };

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + allServices.length) % allServices.length);
  };

  // Auto-play slider - advance every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % allServices.length);
    }, 2000); // 2 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, [allServices.length]);

  return (
    <div className="landing-page">
      <Navbar />

      <section className="hero-slider">
        <div className="container">
          <div className="section-header">
            <h2>Everything You Need</h2>
            <p>Powerful features for modern music distribution and marketing</p>
          </div>

          <div className="slider-wrapper">
            <button className="slider-nav slider-nav-left" onClick={goPrev}>
              <ChevronLeft size={24} />
            </button>

            <div className="slider-content">
              <div className="slider-track">
                {[0, 1, 2].map((offset) => {
                  const index = (currentIndex + offset) % allServices.length;
                  const service = allServices[index];
                  const ServiceIcon = service.icon;
                  return (
                    <div key={index} className="slide-item glass-card">
                      <div className="slide-icon">
                        <ServiceIcon size={40} />
                      </div>
                      <h3 className="slide-title">{service.title}</h3>
                      <p className="slide-description">{service.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button className="slider-nav slider-nav-right" onClick={goNext}>
              <ChevronRight size={24} />
            </button>
          </div>

          <div className="slider-dots">
            {allServices.map((_, index) => (
              <button
                key={index}
                className={`dot ${index === currentIndex ? 'active' : ''}`}
                onClick={() => setCurrentIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      <style jsx>{`
        .landing-page {
          min-height: 100vh;
        }

        .hero-slider {
          padding: var(--space-3xl) 0;
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(59, 130, 246, 0.05) 100%);
        }

        .section-header {
          text-align: center;
          margin-bottom: var(--space-3xl);
        }

        .section-header h2 {
          font-size: 3rem;
          margin-bottom: var(--space-md);
        }

        .section-header p {
          font-size: 1.25rem;
          color: var(--color-text-secondary);
        }

        .slider-wrapper {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
          padding: var(--space-xl) 0;
          margin: var(--space-2xl) 0;
          position: relative;
        }

        .slider-nav {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-full);
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--color-text-primary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-base);
          flex-shrink: 0;
        }

        .slider-nav:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: var(--color-secondary);
          transform: scale(1.1);
        }

        .slider-content {
          flex: 1;
          overflow: hidden;
        }

        .slider-track {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-xl);
          animation: slideIn 0.4s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .slide-item {
          padding: var(--space-xl);
          text-align: center;
          min-height: 280px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-start;
        }

        .slide-icon {
          width: 80px;
          height: 80px;
          margin: 0 auto var(--space-lg);
          background: var(--gradient-secondary);
          border-radius: var(--radius-xl);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 0 30px rgba(6, 182, 212, 0.4);
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% {
            box-shadow: 0 0 30px rgba(6, 182, 212, 0.4);
          }
          50% {
            box-shadow: 0 0 40px rgba(59, 130, 246, 0.5);
          }
        }

        .slide-title {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: var(--space-sm);
          background: var(--gradient-secondary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .slide-description {
          font-size: 0.9375rem;
          color: var(--color-text-secondary);
          line-height: 1.6;
        }

        .slider-dots {
          display: flex;
          justify-content: center;
          gap: var(--space-sm);
          margin-top: var(--space-xl);
          flex-wrap: wrap;
        }

        .dot {
          width: 12px;
          height: 12px;
          border-radius: var(--radius-full);
          background: rgba(255, 255, 255, 0.2);
          border: none;
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .dot:hover {
          background: rgba(255, 255, 255, 0.4);
          transform: scale(1.2);
        }

        .dot.active {
          background: var(--gradient-secondary);
          width: 40px;
          border-radius: 6px;
          box-shadow: 0 0 20px rgba(6, 182, 212, 0.4);
        }


        @media (max-width: 768px) {
          .slider-wrapper {
            padding: var(--space-lg) 0;
          }

          .slider-nav {
            width: 40px;
            height: 40px;
          }

          .slider-track {
            grid-template-columns: 1fr;
          }

          .slide-item {
            min-height: 240px;
          }

          .slide-icon {
            width: 64px;
            height: 64px;
          }

          .slide-title {
            font-size: 1.125rem;
          }

          .slide-description {
            font-size: 0.875rem;
          }

          .section-header h2 {
            font-size: 2rem;
          }

          .cta-content h2 {
            font-size: 2rem;
          }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .slider-track {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default DigitalMarketingPage;
