import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Music, TrendingUp, Users, Award, Shield, Globe, Video, DollarSign, Instagram, Facebook, Twitter } from 'lucide-react';
import Navbar from '../../components/Navbar';
import ServicePage from './ServicePage';
import AboutPage from './AboutPage';
import DistributionPlatformPage from './DistributionPlatformPage';
import ContactPage from './ContactPage';
// Video file is served from public folder
const heroVideo = '/Video.mp4';


const IndexPage = () => {
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState('music');

  const musicServices = [
    { icon: Music, title: 'Digital Music Distribution', description: 'Distribute your music to all major streaming platforms worldwide including Spotify, Apple Music, Amazon Music, and more' },
    { icon: TrendingUp, title: 'Music Marketing', description: 'Professional marketing campaigns to promote your music and grow your fanbase across digital platforms' },
    { icon: Music, title: 'Callertune (CRBT)', description: 'Set your music as callertunes on major telecom networks and earn from every play' },
    { icon: Users, title: 'Artist Services', description: 'Comprehensive support services for artists including profile management, content creation, and career guidance' },
    { icon: Award, title: 'Music Publishing', description: 'Protect and monetize your compositions with professional music publishing and rights management' },
    { icon: Shield, title: 'Content ID', description: 'Automatic content identification and monetization of your music across YouTube and other platforms' },
    { icon: Globe, title: 'Lyrics Distribution', description: 'Distribute your lyrics to major platforms and sync them with your music for enhanced listener experience' },
    { icon: Video, title: 'Video Distribution', description: 'Distribute your music videos to YouTube, Vevo, and other video platforms with professional support' },
    { icon: Shield, title: 'Illegal Takedown', description: 'Protect your content from piracy with automated takedown services for unauthorized uploads' },
    { icon: Award, title: 'IPRS Music Publishing', description: 'Register your works with IPRS (Indian Performing Right Society) for comprehensive rights protection' },
    { icon: DollarSign, title: 'Affordable', description: 'Budget-friendly pricing plans designed for independent artists and labels of all sizes' },
  ];

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCursorPos({ x, y });

    const offsetX = (x - 50) / 8;
    const offsetY = (y - 50) / 8;
    setParallax({ x: offsetX, y: offsetY });
  };

  const handleHeroMouseLeave = () => {
    setCursorPos({ x: 50, y: 50 });
    setParallax({ x: 0, y: 0 });
  };

  return (
    <div className="landing-page">
      <Navbar />
      {/* Hero Section */}
      <section
        id="home"
        className="hero"
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
      >
        <div
          className="hero-background"
          style={{ '--cursor-x': `${cursorPos.x}%`, '--cursor-y': `${cursorPos.y}%` }}
        >
          <video
            className="hero-video"
            src={heroVideo}
            autoPlay
            loop
            muted
            playsInline
          />
        </div>
        <div className="container">
          <div
            className="hero-content"
            style={{ transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }}
          >
            <div className="hero-badge">
              <Music size={20} />
              <span>Professional Music Platform</span>
            </div>
            <h1 className="hero-title">
              Release Your Music
              <br />
              <span className="text-gradient">To The World</span>
            </h1>
            <p className="hero-description">
              Complete music release and claims management platform with verification,
              analytics, royalty tracking, and admin control. Built for artists and labels.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn-get-started">
                Get Started Free
              </Link>
              <Link to="/login" className="btn-sign-in">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded Services Section */}
      <div id="services">
        <ServicePage embedded />
      </div>

      {/* Embedded About Section */}
      <div id="about">
        <AboutPage embedded />
      </div>

      {/* Embedded Distribution Platforms Section */}
      <div id="distribution-platforms">
        <DistributionPlatformPage embedded />
      </div>

      {/* Embedded Contact Section */}
      <div id="contact">
        <ContactPage embedded />
      </div>

      {/* Footer Section */}
      <footer className="landing-footer">
        <div className="container">
          <div className="landing-footer-inner">
            <div className="landing-footer-left">
              <h3>Address</h3>
              <p>
                123 Digital Street,<br />
                Marketing City, DM 45678<br />
                India
              </p>
            </div>
            <div className="landing-footer-center">
              <h3>Quick Links</h3>
              <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#services">Services</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#distribution-platforms">Distribution Platforms</a></li>
                <li><a href="#contact">Contact Us</a></li>
              </ul>
            </div>
            <div className="landing-footer-center">
              <h3>Terms & Policies</h3>
              <ul>
                <li><a href="/privacy-policy">Privacy Policy</a></li>
                <li><a href="/terms-of-service">Terms of Service</a></li>
                <li><a href="/refund-policy">Refund Policy</a></li>
                <li><a href="/cookie-policy">Cookie Policy</a></li>
              </ul>
            </div>
            <div className="landing-footer-right">
              <h3>Contact</h3>
              <p>
                Phone: +91 98765 43210<br />
                Email: info@vgmmusic.com
              </p>
              <div className="social-media-icons">
                <a
                  href="https://www.instagram.com/vgmmusic"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <Instagram size={20} />
                </a>
                <a
                  href="https://www.facebook.com/vgmmusic"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <Facebook size={20} />
                </a>
                <a
                  href="https://twitter.com/vgmmusic"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                >
                  <Twitter size={20} />
                </a>
              </div>
            </div>
          </div>
          <div className="landing-footer-bottom">
            <p>
              &copy; 2025 Digital Marketing Agency , All rights reserved. Designed By&nbsp;
              Infoyashonand Technology Pvt. Ltd..
            </p>
          </div>
        </div>
      </footer>

      <style>{`
        .landing-page {
          min-height: 100vh;
        }

        /* Hero Section */
        .hero {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: var(--space-3xl) 0;
          overflow: hidden;
        }

        .hero-background {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
          z-index: -1;
        }

        .hero-video {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 150%;
          height: 150%;
          transform: translate(-50%, -50%);
          object-fit: cover;
          filter: brightness(0.85);
        }

        .hero-background::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background:
            radial-gradient(
              circle at var(--cursor-x, 50%) var(--cursor-y, 50%),
              rgba(59, 130, 246, 0.35),
              transparent 45%
            ),
            radial-gradient(
              circle at var(--cursor-x, 50%) var(--cursor-y, 50%),
              rgba(168, 85, 247, 0.4),
              transparent 75%
            ),
            linear-gradient(
              135deg,
              rgba(0, 0, 0, 0.75) 0%,
              rgba(15, 23, 42, 0.85) 35%,
              rgba(30, 64, 175, 0.7) 70%,
              rgba(76, 29, 149, 0.8) 100%
            );
          z-index: 1;
          transition: background 150ms ease-out;
        }

        .hero .container {
          position: relative;
          z-index: 2;
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
          text-align: center;
          animation: fadeIn 0.8s ease-out;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: var(--space-sm);
          padding: 0.5rem 1.25rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-full);
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-xl);
        }

        .hero-title {
          font-size: 4rem;
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: var(--space-lg);
          letter-spacing: -0.03em;
        }

        .hero-description {
          font-size: 1.25rem;
          color: white;
          margin-bottom: var(--space-2xl);
          line-height: 1.7;
        }

        .hero-actions {
          display: flex;
          gap: 1.5rem;
          justify-content: center;
          margin-bottom: var(--space-3xl);
        }

        .btn-get-started {
          padding: 1rem 2.5rem;
          font-size: 1.125rem;
          font-weight: 600;
          border-radius: 0.75rem;
          text-decoration: none;
          transition: all 0.3s ease;
          background: #D44CBB;
          color: white;
          border: none;
          box-shadow: 0 4px 20px rgba(212, 76, 187, 0.4);
        }

        .btn-get-started:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 30px rgba(124, 77, 255, 0.6);
          background: #7C4DFF;
        }

        .btn-sign-in {
          padding: 1rem 2.5rem;
          font-size: 1.125rem;
          font-weight: 600;
          border-radius: 0.75rem;
          text-decoration: none;
          transition: all 0.3s ease;
          background: transparent;
          color: white;
          border: 2px solid #D44CBB;
        }

        .btn-sign-in:hover {
          transform: translateY(-2px);
          background: #7C4DFF;
          border-color: #7C4DFF;
          box-shadow: 0 4px 20px rgba(124, 77, 255, 0.3);
        }

        /* Footer */
        .landing-footer {
          background: #0B0D1A;
          color: #9ca3af;
          border-top: 1px solid rgba(148, 163, 184, 0.3);
          padding: 2.5rem 0 1.5rem;
          margin-top: 0;
        }

        .landing-footer-inner {
          display: flex;
          justify-content: space-between;
          gap: 2rem;
          align-items: flex-start;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        }

        .landing-footer-left h3,
        .landing-footer-center h3,
        .landing-footer-right h3 {
          font-size: 1.1rem;
          margin-bottom: 0.5rem;
          color: #e5e7eb;
        }

        .landing-footer-left p,
        .landing-footer-right p {
          margin: 0;
          color: #9ca3af;
          font-size: 0.95rem;
          line-height: 1.6;
        }

        .landing-footer-center ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .landing-footer-center li {
          margin-bottom: 0.35rem;
        }

        .landing-footer-center a {
          color: #9ca3af;
          font-size: 0.95rem;
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .landing-footer-center a:hover {
          color: #e5e7eb;
        }

        .social-media-icons {
          display: flex;
          gap: 0.75rem;
          margin-top: 1rem;
        }

        .social-media-icons a {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          color: #9ca3af;
          text-decoration: none;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .social-media-icons a:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
        }

        .social-media-icons a:nth-child(1):hover {
          background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);
          color: white;
          border-color: #e6683c;
        }

        .social-media-icons a:nth-child(2):hover {
          background: #1877f2;
          color: white;
          border-color: #1877f2;
        }

        .social-media-icons a:nth-child(3):hover {
          background: #1da1f2;
          color: white;
          border-color: #1da1f2;
        }

        .landing-footer-bottom {
          padding-top: 1rem;
          text-align: center;
        }

        .landing-footer-bottom p {
          margin: 0;
          font-size: 0.85rem;
          color: #6b7280;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.5rem;
          }

          .hero-description {
            font-size: 1.125rem;
          }

          .hero-actions {
            flex-direction: column;
            gap: 1rem;
          }

          .btn-get-started,
          .btn-sign-in {
            padding: 0.875rem 2rem;
            font-size: 1rem;
          }

          .landing-footer-inner {
            flex-direction: column;
            align-items: flex-start;
          }

          .landing-footer {
            padding: 2rem 0 1.25rem;
          }
        }


      `}</style>
    </div >
  );
};

export default IndexPage;
