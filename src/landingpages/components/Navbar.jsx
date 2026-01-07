import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import logo from '../assets/loksetu-music-logo.jpg';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeHash, setActiveHash] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const isActive = (hash) => {
    if (location.pathname !== '/') return false;
    if (!hash) return location.pathname === '/' && !activeHash;
    return activeHash === hash;
  };

  const isServicesActive = () => {
    return location.pathname === '/services';
  };

  useEffect(() => {
    const updateHash = () => {
      if (typeof window === 'undefined') return;
      const hash = window.location.hash || '#home';
      setActiveHash(hash);
    };

    updateHash();
    window.addEventListener('hashchange', updateHash);

    // Intersection Observer for sections
    const sectionIds = ['home', 'services', 'pricing', 'about', 'distribution-platforms', 'contact'];
    const options = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    };

    const handleIntersect = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (id && typeof window !== 'undefined') {
            window.history.replaceState(null, '', `#${id}`);
            setActiveHash(`#${id}`);
          }
        }
      });
    };

    const observer = new IntersectionObserver(handleIntersect, options);
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('hashchange', updateHash);
      observer.disconnect();
    };
  }, []);

  const scrollToSection = (hash) => {
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }

    const id = hash.replace('#', '');
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (typeof window !== 'undefined') {
      window.location.hash = hash;
    }
  };

  const isNonHomePage = location.pathname !== '/';

  return (
    <header className={`loksetu-navbar ${isScrolled || isNonHomePage ? 'loksetu-navbar-scrolled' : ''}`}>
      <div className="container loksetu-navbar-inner">
        <Link to="/" className="loksetu-navbar-logo" onClick={() => scrollToSection('#home')}>
          <div className="loksetu-navbar-logo-icon">
            <img src={logo} alt="Loksetu Music" />
          </div>
          <span>Loksetu Music</span>
        </Link>

        <nav className="loksetu-navbar-links">
          <button
            type="button"
            onClick={() => {
              if (location.pathname === '/') {
                scrollToSection('#home');
              } else {
                navigate('/');
                setTimeout(() => window.scrollTo(0, 0), 100);
              }
            }}
            className={`loksetu-navbar-link ${(isActive('#home') || (!activeHash && location.pathname === '/')) ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => {
              navigate('/services');
              setTimeout(() => window.scrollTo(0, 0), 100);
            }}
            className={`loksetu-navbar-link ${location.pathname.includes('services') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Services
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('#pricing')}
            className={`loksetu-navbar-link ${(isActive('#pricing') || location.pathname === '/pricing') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Premium
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('#about')}
            className={`loksetu-navbar-link ${(isActive('#about') || location.pathname === '/about') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('#distribution-platforms')}
            className={`loksetu-navbar-link ${(isActive('#distribution-platforms') || location.pathname === '/distribution-platforms') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Distribution Platform
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('#contact')}
            className={`loksetu-navbar-link ${(isActive('#contact') || location.pathname === '/contact') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Contact Us
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="loksetu-navbar-signin-btn"
            style={{
              padding: '0.625rem 1.5rem',
              background: 'linear-gradient(135deg, rgb(212, 76, 187) 0%, rgb(233, 30, 99) 100%)',
              color: 'white',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '0.875rem',
              letterSpacing: '0.05em',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              textTransform: 'uppercase'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 4px 12px rgba(212, 76, 187, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            Sign In
          </button>
        </nav>

        <button
          className="loksetu-navbar-menu-btn inline-flex items-center justify-center md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`loksetu-navbar-mobile ${isOpen ? 'open' : ''}`}>
        <div className="loksetu-navbar-mobile-content rounded-2xl">
          <nav className="loksetu-navbar-mobile-links">
            <button
              type="button"
              onClick={() => {
                scrollToSection('#home');
                setIsOpen(false);
              }}
              className={`loksetu-navbar-mobile-link ${isActive('#home') || (!activeHash && location.pathname === '/') ? 'active' : ''}`}
            >
              Home
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/services');
                setIsOpen(false);
              }}
              className={`loksetu-navbar-mobile-link ${isServicesActive() ? 'active' : ''}`}
            >
              Services
            </button>

            <button
              type="button"
              onClick={() => {
                scrollToSection('#pricing');
                setIsOpen(false);
              }}
              className={`loksetu-navbar-mobile-link ${isActive('#pricing') ? 'active' : ''}`}
            >
              Premium
            </button>

            <button
              type="button"
              onClick={() => {
                scrollToSection('#about');
                setIsOpen(false);
              }}
              className={`loksetu-navbar-mobile-link ${isActive('#about') ? 'active' : ''}`}
            >
              About
            </button>

            <button
              type="button"
              onClick={() => {
                scrollToSection('#distribution-platforms');
                setIsOpen(false);
              }}
              className={`loksetu-navbar-mobile-link ${isActive('#distribution-platforms') ? 'active' : ''}`}
            >
              Distribution Platform
            </button>

            <button
              type="button"
              onClick={() => {
                scrollToSection('#contact');
                setIsOpen(false);
              }}
              className={`loksetu-navbar-mobile-link ${isActive('#contact') ? 'active' : ''}`}
            >
              Contact Us
            </button>

            <button
              type="button"
              onClick={() => {
                navigate('/login');
                setIsOpen(false);
              }}
              className="loksetu-navbar-mobile-signin-btn"
              style={{
                marginTop: '1rem',
                padding: '0.875rem 1.5rem',
                background: 'linear-gradient(135deg, rgb(212, 76, 187) 0%, rgb(233, 30, 99) 100%)',
                color: 'white',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '0.9375rem',
                letterSpacing: '0.05em',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'center',
                textTransform: 'uppercase'
              }}
            >
              Sign In
            </button>
          </nav>
        </div>
      </div>

      <style>{`
        .loksetu-navbar {
          position: fixed;
          top: 2rem;
          left: 0;
          width: 100%;
          z-index: 90;
          transition: all var(--transition-base);
          background: transparent;
          border-bottom: none;
          backdrop-filter: none;
        }

        .loksetu-navbar-scrolled {
          background: #0B0B12;
          border-bottom: 1px solid #1F2540;
          box-shadow: 0 10px 30px rgba(11, 11, 18, 0.7);
          backdrop-filter: blur(12px);
          top: 1rem;
          left: 1rem;
          right: 1rem;
          width: calc(100% - 2rem);
          border-radius: 1rem;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-inner {
          padding: 1rem 3rem;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-link,
        .loksetu-navbar-scrolled .loksetu-navbar-link:hover,
        .loksetu-navbar-scrolled .loksetu-navbar-link.active {
          color: #D44CBB;
          background: transparent;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-logo span {
          color: #D44CBB;
        }

        .loksetu-navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem 2rem 1.25rem 2rem;
          gap: 2rem;
        }

        .loksetu-navbar-logo {
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          margin-top: 0;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.125rem;
          text-decoration: none;
          color: #D44CBB;
          flex-shrink: 0;
        }

        .loksetu-navbar-logo-icon {
          width: 38px;
          height: 38px;
          border-radius: 6px;
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: none;
          overflow: hidden;
        }

        .loksetu-navbar-logo-icon img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 6px;
        }

        .loksetu-navbar-links {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 2rem;
          flex: 1;
          margin-top: 0;
        }

        .loksetu-navbar-link {
          position: relative;
          font-size: 0.95rem;
          color: white;
          text-decoration: none;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 0.5rem 0.75rem;
          transition: none;
          background: transparent;
          border: none;
        }

        .loksetu-navbar-link::after {
          display: none;
        }

        .loksetu-navbar-link.active::after {
          content: '' !important;
          position: absolute;
          left: 0;
          bottom: -0.5rem;
          width: 100% !important;
          height: 3px;
          background: linear-gradient(90deg, #D44CBB 0%, #E91E63 100%) !important;
          border-radius: 999px;
          display: block !important;
        }

        .loksetu-navbar-link.active {
          color: white !important;
          background: transparent;
        }

        .loksetu-navbar-link:hover {
          color: white;
          background: transparent;
          transform: none;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-link.active::after {
          background: linear-gradient(90deg, #D44CBB 0%, #E91E63 100%);
          display: block;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-link,
        .loksetu-navbar-scrolled .loksetu-navbar-link:hover,
        .loksetu-navbar-scrolled .loksetu-navbar-link.active {
          color: #D44CBB !important;
          background: transparent;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-logo span,
        .loksetu-navbar-scrolled .loksetu-navbar-caret {
          color: #D44CBB;
        }

        .loksetu-navbar-scrolled .loksetu-navbar-mobile-link,
        .loksetu-navbar-scrolled .loksetu-navbar-mobile-link-sub,
        .loksetu-navbar-scrolled .loksetu-navbar-mobile-section-title {
          color: #D44CBB;
        }

        .loksetu-navbar-link-button {
          background: transparent;
          border: none;
          padding: 0.5rem 0.75rem;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          color: white;
        }

        .loksetu-navbar-link-button:hover {
          background: transparent;
        }

        .loksetu-navbar-caret {
          font-size: 0.8rem;
          transition: transform 0.3s ease;
          color: white;
        }

        .loksetu-navbar-dropdown-menu.open ~ .loksetu-navbar-link-button .loksetu-navbar-caret,
        .loksetu-navbar-link-button:hover .loksetu-navbar-caret {
          transform: rotate(180deg);
        }

        .loksetu-navbar-dropdown {
          position: relative;
          padding: 0.25rem 0;
        }

        .loksetu-navbar-dropdown-menu {
          position: absolute;
          top: 150%;
          left: 50%;
          transform: translateX(-50%) translateY(10px);
          min-width: 240px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          opacity: 0;
          pointer-events: none;
          transition: all 0.3s ease;
          background: #0B0B12;
          backdrop-filter: blur(12px);
          border: 1px solid #1F2540;
          border-radius: 0.75rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }

        .loksetu-navbar-dropdown-menu.open {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
          pointer-events: auto;
        }

        .loksetu-navbar-dropdown-item {
          padding: 0.875rem 1.25rem;
          border-radius: 0.5rem;
          color: white;
          text-decoration: none;
          font-size: 1.1rem;
          font-weight: 600;
          transition: all 0.2s ease;
          text-align: left;
        }

        .loksetu-navbar-dropdown-item:hover {
          background: rgba(212, 76, 187, 0.2);
          color: white;
          transform: translateX(4px);
        }

        .loksetu-navbar-menu-btn {
          display: none;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 0.5rem;
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 0.5rem;
          color: white;
          cursor: pointer;
          transition: all 0.2s ease;
          z-index: 100;
        }

        .loksetu-navbar-menu-btn:hover {
          background: rgba(212, 76, 187, 0.2);
          border-color: rgba(212, 76, 187, 0.4);
          transform: scale(1.05);
        }

        .loksetu-navbar-menu-btn:active {
          transform: scale(0.95);
        }

        .loksetu-navbar-mobile {
          position: fixed;
          top: 72px;
          left: 0;
          right: 0;
          width: 100%;
          max-height: calc(100vh - 72px);
          overflow-y: auto;
          padding: 0;
          opacity: 0;
          pointer-events: none;
          transform: translateY(-20px);
          transition: all 0.3s ease;
          z-index: 80;
        }

        .loksetu-navbar-mobile.open {
          opacity: 1;
          pointer-events: auto;
          transform: translateY(0);
        }

        .loksetu-navbar-mobile-content {
          max-width: 600px;
          margin: 0.5rem auto;
          padding: 1.5rem;
          background: #0B0B12;
          backdrop-filter: blur(16px);
          border: 1px solid #1F2540;
          border-radius: 1rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }

        .loksetu-navbar-mobile-links {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-bottom: 0;
          width: 100%;
        }

        .loksetu-navbar-mobile-link {
          padding: 0.875rem 1rem;
          border-radius: 0.5rem;
          color: white;
          text-decoration: none;
          font-weight: 500;
          font-size: 0.95rem;
          transition: none;
          text-align: center;
          width: 100%;
          display: block;
          background: transparent;
          border: none;
        }

        .loksetu-navbar-mobile-link.active {
          background: transparent;
          color: white;
        }

        .loksetu-navbar-mobile-link:hover {
          background: transparent;
          color: white;
        }

        .loksetu-navbar-mobile-section-title {
          margin-top: 0.75rem;
          margin-bottom: 0.25rem;
          padding: 0.5rem 1rem;
          font-size: 0.7rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: rgba(255, 255, 255, 0.5);
          font-weight: 600;
          text-align: center;
        }

        .loksetu-navbar-mobile-link-sub {
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          color: white;
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9rem;
          transition: none;
          position: relative;
          text-align: center;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: transparent;
          border: none;
        }

        .loksetu-navbar-mobile-link-sub::before {
          content: '•';
          color: rgba(212, 76, 187, 0.8);
          font-size: 1rem;
        }

        .loksetu-navbar-mobile-link-sub.active {
          background: transparent;
          color: white;
        }

        .loksetu-navbar-mobile-link-sub:hover {
          background: transparent;
          color: white;
        }

        .loksetu-navbar-mobile-caret {
          font-size: 0.8rem;
          transition: transform 0.3s ease;
          display: inline-block;
          margin-left: 0.5rem;
        }

        .loksetu-navbar-mobile-caret.open {
          transform: rotate(180deg);
        }

        .loksetu-navbar-mobile-dropdown {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-top: 0.25rem;
          padding: 0.5rem 0;
          animation: slideDown 0.3s ease-out;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 900px) {
          .loksetu-navbar-links {
            display: none !important;
          }
          .loksetu-navbar-menu-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
          }
        }

        @media (max-width: 768px) {
          .loksetu-navbar-inner {
            padding: 1rem 1.25rem;
          }
          .loksetu-navbar-scrolled .loksetu-navbar-inner {
            padding: 0.75rem 1.25rem;
          }
          .loksetu-navbar-logo {
            font-size: 1rem;
            gap: 0.5rem;
          }
          .loksetu-navbar-logo-icon {
            width: 34px;
            height: 34px;
          }
          .loksetu-navbar-mobile {
            top: 64px;
          }
          .loksetu-navbar-scrolled + .loksetu-navbar-mobile {
            top: 58px;
          }
          .loksetu-navbar-links {
            gap: 1.5rem;
          }
          .loksetu-navbar-mobile {
            top: 64px;
            max-height: calc(100vh - 64px);
            padding: 0 1rem;
          }
          .loksetu-navbar-mobile-content {
            margin: 0.5rem auto;
            padding: 1.25rem;
            max-width: 100%;
          }
        }

        @media (max-width: 480px) {
          .loksetu-navbar-inner {
            padding: 0.875rem 1rem;
          }
          .loksetu-navbar-scrolled .loksetu-navbar-inner {
            padding: 0.625rem 1rem;
          }
          .loksetu-navbar-logo {
            font-size: 0.95rem;
            gap: 0.5rem;
          }
          .loksetu-navbar-logo-icon {
            width: 30px;
            height: 30px;
          }
          .loksetu-navbar-mobile {
            top: 60px;
            max-height: calc(100vh - 60px);
            padding: 0 0.75rem;
          }
          .loksetu-navbar-scrolled + .loksetu-navbar-mobile {
            top: 54px;
            max-height: calc(100vh - 54px);
          }
          .loksetu-navbar-mobile-link,
          .loksetu-navbar-mobile-link-sub {
            font-size: 0.875rem;
            padding: 0.75rem 1rem;
          }
          .loksetu-navbar-mobile-content {
            margin: 0.5rem auto;
            padding: 1rem;
            max-width: 100%;
          }
          .loksetu-navbar-mobile-section-title {
            padding: 0.5rem 1rem;
            font-size: 0.7rem;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
