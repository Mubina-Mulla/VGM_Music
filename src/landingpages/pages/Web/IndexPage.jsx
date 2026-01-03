import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Music, TrendingUp, Users, Award, Shield, Globe, Video, DollarSign, Instagram, Facebook } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { useAuth } from '../../../context/AuthContext';
import Navbar from '../../components/Navbar';
import ServicePage from './ServicePage';
import AboutPage from './AboutPage';
import DistributionPlatformPage from './DistributionPlatformPage';
import ContactPage from './ContactPage';
// Video file is served from public folder
const heroVideo = '/Video.mp4';
// Concert background image
import concertBg from '../../assets/concert-bg.jpg';


const IndexPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 50 });
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState('music');

  // Check authentication before allowing payment
  const checkAuthAndProceed = (planName, amount, requiresPayment = true) => {
    // Check if user is logged in
    if (!isAuthenticated) {
      const userConfirmed = confirm('Please login as an artist to subscribe to our plans.');
      if (userConfirmed) {
        window.location.href = '/login';
      }
      return;
    }

    // Check if user is an artist
    if (user?.role !== 'artist') {
      alert('Only artists can subscribe to these plans. Please contact support.');
      return;
    }

    // Check if profile is complete
    if (!user?.profileCompleted) {
      const userConfirmed = confirm('Please complete your artist profile before subscribing to a plan.');
      if (userConfirmed) {
        window.location.href = '/profile';
      }
      return;
    }

    // If free plan, just redirect to dashboard
    if (!requiresPayment) {
      const userConfirmed = confirm('Your free plan is ready!');
      if (userConfirmed) {
        window.location.href = '/artist/dashboard';
      }
      return;
    }

    // If all checks pass, proceed with payment
    handlePayment(planName, amount);
  };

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

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Razorpay payment handler
  const handlePayment = (planName, amount) => {
    const options = {
      key: 'rzp_test_RyAk3DGa85x3tr', // Razorpay Test Key ID
      amount: amount * 100, // Amount in paise (multiply by 100)
      currency: 'INR',
      name: 'LokSetu Music Platform',
      description: `${planName} Subscription`,
      image: '/logo.png', // Add your logo here
      handler: function (response) {
        // Payment successful
        alert(`Payment Successful! Payment ID: ${response.razorpay_payment_id}`);
        console.log('Payment Response:', response);
        // Here you can redirect to dashboard or save payment details
        // window.location.href = '/login';
      },
      prefill: {
        name: '',
        email: '',
        contact: ''
      },
      notes: {
        plan: planName
      },
      theme: {
        color: '#7C4DFF'
      },
      modal: {
        ondismiss: function () {
          console.log('Payment cancelled by user');
        }
      }
    };

    if (window.Razorpay) {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } else {
      alert('Razorpay SDK not loaded. Please try again.');
    }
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
        </div>
        <div className="container">
          <div
            className="hero-content"
            style={{ transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)` }}
          >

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

      {/* Pricing Plans Section */}
      <section id="pricing" className="pricing-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Choose Your Plan</h2>
            <p className="section-description">
              Professional music distribution plans designed for every stage of your music journey
            </p>
          </div>

          <div className="pricing-grid">
            {/* Free Plan */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="plan-name">FREE PLAN</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">0</span>
                  <span className="price-period">Free</span>
                </div>
                <p className="plan-tagline">Best for Beginners & Trial Users</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>All Major Music Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Up to 5 Songs Only</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Single Artist</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Standard Distribution</span>
                  </li>
                  <li className="feature-item disabled">
                    <span className="feature-icon">❌</span>
                    <span>Callertune Facility</span>
                  </li>
                  <li className="feature-item disabled">
                    <span className="feature-icon">❌</span>
                    <span>YouTube Content ID</span>
                  </li>
                  <li className="feature-item disabled">
                    <span className="feature-icon">❌</span>
                    <span>Official Artist Channel</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Revenue Share: 60% Artist</span>
                  </li>
                  <li className="feature-item pending">
                    <span className="feature-icon">⏳</span>
                    <span>Standard Approval Time</span>
                  </li>
                  <li className="feature-item disabled">
                    <span className="feature-icon">❌</span>
                    <span>No Priority Support</span>
                  </li>
                </ul>
                <p className="plan-note">👉 Ideal for artists who want to test the platform before upgrading.</p>
              </div>

              <div className="pricing-card-footer">
                <button onClick={() => checkAuthAndProceed('FREE PLAN', 0, false)} className="btn-plan">Start Free</button>
              </div>
            </div>

            {/* Basic Plan */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="plan-name">BASIC PLAN</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">999</span>
                  <span className="price-period">One Time</span>
                </div>
                <p className="plan-tagline">Best for New & Independent Artists</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>All Major Music Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Limited Music Releases</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Single Artist</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Standard Distribution</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Schedule Release</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Revenue Share: 60% Artist</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Approval within 24 Hours</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>No Extra / Hidden Charges</span>
                  </li>
                  <li className="feature-item addon">
                    <span className="feature-icon">➕</span>
                    <span>YouTube Content ID (Add-on)</span>
                  </li>
                  <li className="feature-item addon">
                    <span className="feature-icon">➕</span>
                    <span>Callertune Facility (Add-on)</span>
                  </li>
                </ul>
              </div>

              <div className="pricing-card-footer">
                <button onClick={() => checkAuthAndProceed('BASIC PLAN', 999)} className="btn-plan">Get Started</button>
              </div>
            </div>

            {/* Standard Plan */}
            <div className="pricing-card featured">
              <div className="featured-badge">MOST POPULAR</div>
              <div className="pricing-card-header">
                <h3 className="plan-name">STANDARD PLAN</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">4,999</span>
                  <span className="price-period">Lifetime</span>
                </div>
                <p className="plan-tagline">Best for Growing & Professional Artists</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>All Major Music Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Unlimited Releases</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Unlimited Artists</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>1 Custom Label</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Customized Callertune Facility</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Schedule Release</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Lifetime 80% Revenue Share</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>YouTube Content ID</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Approval within 24 Hours</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>No Extra / Hidden Charges</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Lifetime Song Availability</span>
                  </li>
                  <li className="feature-item addon">
                    <span className="feature-icon">➕</span>
                    <span>Official Artist Channel (Add-on)</span>
                  </li>
                </ul>
              </div>

              <div className="pricing-card-footer">
                <button onClick={() => checkAuthAndProceed('STANDARD PLAN', 4999)} className="btn-plan">Get Started</button>
              </div>
            </div>

            {/* Premium/White Label Plan */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="plan-name">PREMIUM / WHITE LABEL</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">9,999</span>
                  <span className="price-period">Yearly</span>
                </div>
                <p className="plan-tagline">Best for Music Labels & Startups</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>All Major Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Unlimited Artists & Releases</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>White Label Distribution (Your Brand)</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Artist Dashboard + Admin Panel</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Customized Callertune Facility</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Priority Approval</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Revenue Sharing Control</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Content ID & Copyright Protection</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Illegal Content Takedown</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>No Extra / Hidden Charges</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon">✅</span>
                    <span>Dedicated Support</span>
                  </li>
                </ul>
              </div>

              <div className="pricing-card-footer">
                <button onClick={() => checkAuthAndProceed('PREMIUM / WHITE LABEL', 9999)} className="btn-plan">Get Started</button>
              </div>
            </div>
          </div>
        </div>
      </section>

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
                Sangli - Miraj  ,<br />
                Sangli 416414 <br />
                India
              </p>
            </div>
            <div className="landing-footer-center">
              <h3>Quick Links</h3>
              <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#pricing">Pricing</a></li>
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
                Phone: +91 7020650501<br />
                Email: Loksetumedia@gmail.com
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
                  href="https://wa.me/919373119144"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                >
                  <FaWhatsapp size={20} />
                </a>
              </div>
            </div>
          </div>
          <div className="landing-footer-bottom">
            <p>
              &copy; 2025 Music Platfrom  , All rights reserved. Designed By&nbsp;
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
          background-image: url(${concertBg});
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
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
              rgba(59, 130, 246, 0.25),
              transparent 45%
            ),
            radial-gradient(
              circle at var(--cursor-x, 50%) var(--cursor-y, 50%),
              rgba(168, 85, 247, 0.3),
              transparent 75%
            ),
            linear-gradient(
              135deg,
              rgba(0, 0, 0, 0.85) 0%,
              rgba(15, 23, 42, 0.90) 35%,
              rgba(30, 64, 175, 0.75) 70%,
              rgba(76, 29, 149, 0.85) 100%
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

        /* Pricing Section */
        .pricing-section {
          padding: 5rem 0;
          background: linear-gradient(180deg, #0B0D1A 0%, #1a1d2e 100%);
          position: relative;
          overflow: hidden;
        }

        .pricing-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 20% 50%, rgba(124, 77, 255, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 50%, rgba(212, 76, 187, 0.1) 0%, transparent 50%);
          pointer-events: none;
        }

        .section-header {
          text-align: center;
          margin-bottom: 4rem;
          position: relative;
          z-index: 1;
        }

        .section-title {
          font-size: 3rem;
          font-weight: 800;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1rem;
          letter-spacing: -0.02em;
        }

        .section-description {
          font-size: 1.25rem;
          color: #9ca3af;
          max-width: 600px;
          margin: 0 auto;
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        @media (min-width: 768px) and (max-width: 1200px) {
          .pricing-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .pricing-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 1.5rem;
          padding: 2.5rem;
          transition: all 0.3s ease;
          position: relative;
          backdrop-filter: blur(10px);
          display: flex;
          flex-direction: column;
        }

        .pricing-card:hover {
          transform: translateY(-8px);
          border-color: rgba(124, 77, 255, 0.5);
          box-shadow: 0 20px 40px rgba(124, 77, 255, 0.2);
        }

        .pricing-card.featured {
          background: linear-gradient(135deg, rgba(124, 77, 255, 0.1) 0%, rgba(212, 76, 187, 0.1) 100%);
          border: 2px solid #7C4DFF;
        }

        .pricing-card.featured:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px rgba(124, 77, 255, 0.3);
        }

        .featured-badge {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          color: white;
          padding: 0.5rem 1.5rem;
          border-radius: 2rem;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          box-shadow: 0 4px 12px rgba(124, 77, 255, 0.4);
        }

        .pricing-card-header {
          text-align: center;
          margin-bottom: 2rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          padding-bottom: 2rem;
        }

        .plan-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: #e5e7eb;
          margin-bottom: 1.5rem;
          letter-spacing: 0.05em;
        }

        .plan-price {
          display: flex;
          align-items: baseline;
          justify-content: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .price-currency {
          font-size: 1.5rem;
          font-weight: 600;
          color: #7C4DFF;
        }

        .price-amount {
          font-size: 3.5rem;
          font-weight: 900;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }

        .price-period {
          font-size: 1rem;
          color: #9ca3af;
          font-weight: 500;
        }

        .plan-tagline {
          font-size: 0.95rem;
          color: #9ca3af;
          margin: 0;
          font-style: italic;
        }

        .pricing-card-body {
          flex: 1;
          margin-bottom: 2rem;
        }

        .features-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          margin-bottom: 1rem;
          font-size: 0.95rem;
          line-height: 1.6;
        }

        .feature-item.included {
          color: #e5e7eb;
        }

        .feature-item.addon {
          color: #9ca3af;
        }

        .feature-item.disabled {
          color: #6b7280;
          opacity: 0.6;
        }

        .feature-item.pending {
          color: #d1d5db;
        }

        .feature-icon {
          font-size: 1.1rem;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .plan-note {
          margin-top: 1.5rem;
          padding: 1rem;
          background: rgba(124, 77, 255, 0.1);
          border-left: 3px solid #7C4DFF;
          border-radius: 0.5rem;
          font-size: 0.9rem;
          color: #d1d5db;
          line-height: 1.6;
        }

        .pricing-card-footer {
          margin-top: auto;
        }

        .btn-plan {
          display: block;
          width: 100%;
          padding: 1rem 2rem;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          color: white;
          font-size: 1.125rem;
          font-weight: 600;
          text-align: center;
          text-decoration: none;
          border-radius: 0.75rem;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(124, 77, 255, 0.3);
        }

        .btn-plan:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 25px rgba(124, 77, 255, 0.5);
        }

        /* Pricing Locked Section */
        .pricing-locked {
          max-width: 700px;
          margin: 0 auto;
          padding: 4rem 2rem;
          position: relative;
          z-index: 1;
        }

        .locked-content {
          background: rgba(255, 255, 255, 0.03);
          border: 2px solid rgba(124, 77, 255, 0.3);
          border-radius: 2rem;
          padding: 4rem 3rem;
          text-align: center;
          backdrop-filter: blur(10px);
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          transition: all 0.3s ease;
        }

        .locked-content:hover {
          border-color: rgba(124, 77, 255, 0.6);
          box-shadow: 0 25px 70px rgba(124, 77, 255, 0.2);
        }

        .lock-icon-wrapper {
          margin-bottom: 2rem;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .lock-icon {
          color: #7C4DFF;
          filter: drop-shadow(0 0 20px rgba(124, 77, 255, 0.5));
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.8;
            transform: scale(1.05);
          }
        }

        .locked-title {
          font-size: 2rem;
          font-weight: 800;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1.5rem;
          letter-spacing: -0.02em;
        }

        .locked-description {
          font-size: 1.15rem;
          color: #d1d5db;
          line-height: 1.8;
          margin-bottom: 2.5rem;
          max-width: 500px;
          margin-left: auto;
          margin-right: auto;
        }

        .locked-actions {
          display: flex;
          justify-content: center;
          gap: 1rem;
        }

        .btn-unlock {
          display: inline-block;
          padding: 1rem 2.5rem;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          color: white;
          font-size: 1.125rem;
          font-weight: 600;
          text-decoration: none;
          border-radius: 0.75rem;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(124, 77, 255, 0.4);
        }

        .btn-unlock:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 30px rgba(124, 77, 255, 0.6);
        }


        @media (max-width: 1024px) {
          .pricing-grid {
            grid-template-columns: 1fr;
            max-width: 500px;
          }
        }

        @media (max-width: 768px) {
          .pricing-section {
            padding: 3rem 0;
          }

          .section-title {
            font-size: 2rem;
          }

          .section-description {
            font-size: 1rem;
          }

          .pricing-card {
            padding: 2rem;
          }

          .price-amount {
            font-size: 2.5rem;
          }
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
