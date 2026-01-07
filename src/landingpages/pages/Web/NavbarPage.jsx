import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import logo from '../../assets/loksetu-music-logo.jpg';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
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
    setIsDropdownOpen(false);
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
    const sectionIds = ['home', 'services', 'about', 'distribution-platforms', 'contact'];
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
      <div className="container loksetu-navbar-inner flex items-center justify-between gap-8">
        <Link to="/" className="loksetu-navbar-logo inline-flex items-center gap-2" onClick={() => scrollToSection('#home')}>
          <div className="loksetu-navbar-logo-icon flex items-center justify-center">
            <img src={logo} alt="Loksetu Music" className="w-full h-full object-cover rounded-xl" />
          </div>
          <span>Loksetu Music</span>
        </Link>

        <nav className="loksetu-navbar-links flex items-center justify-center gap-6 flex-1">
          <button
            type="button"
            onClick={() => scrollToSection('#home')}
            className={`loksetu-navbar-link ${isActive('#home') || (!activeHash && location.pathname === '/') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Home
          </button>

          <div className="loksetu-navbar-dropdown relative">
            <button
              className={`loksetu-navbar-link loksetu-navbar-link-button inline-flex items-center gap-1 text-xs md:text-sm font-semibold tracking-[0.18em] uppercase ${isServicesActive() ? 'active' : ''}`}
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              Our Service
              <span className="loksetu-navbar-caret">▾</span>
            </button>
            <div className={`loksetu-navbar-dropdown-menu glass-card mt-2 shadow-lg ${isDropdownOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="loksetu-navbar-dropdown-item flex items-center rounded-md text-sm px-3 py-2 hover:bg-white/5 bg-transparent border-0 text-left w-full"
                onClick={() => {
                  setIsDropdownOpen(false);
                  navigate('/services?tab=music');
                }}
              >
                Music
              </button>
              <button
                type="button"
                className="loksetu-navbar-dropdown-item flex items-center rounded-md text-sm px-3 py-2 hover:bg-white/5 bg-transparent border-0 text-left w-full"
                onClick={() => {
                  setIsDropdownOpen(false);
                  navigate('/services?tab=marketing');
                }}
              >
                Digital Marketing
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('#about')}
            className={`loksetu-navbar-link ${isActive('#about') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('#distribution-platforms')}
            className={`loksetu-navbar-link ${isActive('#distribution-platforms') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Distribution Platform
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('#contact')}
            className={`loksetu-navbar-link ${isActive('#contact') ? 'active' : ''} text-xs md:text-sm font-semibold tracking-[0.18em] uppercase bg-transparent border-0`}
          >
            Contact Us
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
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`loksetu-navbar-mobile-link ${isServicesActive() ? 'active' : ''}`}
            >
              Our Service
              <span className={`loksetu-navbar-mobile-caret ${isDropdownOpen ? 'open' : ''}`}>▾</span>
            </button>

            {isDropdownOpen && (
              <div className="loksetu-navbar-mobile-dropdown">
                <button
                  type="button"
                  onClick={() => {
                    navigate('/services?tab=music');
                    setIsOpen(false);
                    setIsDropdownOpen(false);
                  }}
                  className={`loksetu-navbar-mobile-link-sub ${location.pathname === '/services' && location.search.includes('tab=music') ? 'active' : ''}`}
                >
                  Music
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('/services?tab=marketing');
                    setIsOpen(false);
                    setIsDropdownOpen(false);
                  }}
                  className={`loksetu-navbar-mobile-link-sub ${location.pathname === '/services' && location.search.includes('tab=marketing') ? 'active' : ''}`}
                >
                  Digital Marketing
                </button>
              </div>
            )}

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
          </nav>
        </div>
      </div>

      <style>{`
        .loksetu-navbar {
          position: fixed;
          top: 0;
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
        }

        .loksetu-navbar-scrolled .loksetu-navbar-inner {
          padding: 0.75rem 3rem;
        }

        .loksetu-navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem 3rem 1.25rem 3rem;
          gap: 3rem;
        }

        .loksetu-navbar-logo {
          display: inline-flex;
          align-items: center;
          gap: 1rem;
          margin-top: 16px;
          font-family: var(--font-display);
          font-weight: 700;
          font-size: 1.25rem;
          text-decoration: none;
          color: #D44CBB;
        }

        .loksetu-navbar-logo-icon {
          width: 40px;
          height: 40px;
          border-radius: var(--radius-xl);
          background: var(--gradient-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-glow);
        }

        .loksetu-navbar-links {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 2.5rem;
          flex: 1;
          margin-top: 16px;
        }

        .loksetu-navbar-link {
          position: relative;
          font-size: 0.95rem;
          color: var(--color-text-secondary);
          text-decoration: none;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 0.5rem 0.75rem;
          transition: color var(--transition-base), transform var(--transition-base);
        }

        .loksetu-navbar-link::after {
          content: '';
          position: absolute;
          left: 0;
          bottom: -0.4rem;
          width: 0;
          height: 2px;
          border-radius: 999px;
          background: var(--gradient-primary);
          transition: width var(--transition-base);
        }

        .loksetu-navbar-link:hover::after,
        .loksetu-navbar-link.active::after {
          width: 100%;
        }

        .loksetu-navbar-link.active {
          color: var(--color-text-primary);
        }

        .loksetu-navbar-link:hover {
          color: var(--color-text-primary);
          transform: translateY(-1px);
        }

        .loksetu-navbar-scrolled .loksetu-navbar-link,
        .loksetu-navbar-scrolled .loksetu-navbar-link:hover,
        .loksetu-navbar-scrolled .loksetu-navbar-link.active {
          color: #D44CBB;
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
        }

        .loksetu-navbar-caret {
          font-size: 0.8rem;
          transition: transform 0.3s ease;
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
          color: rgba(255, 255, 255, 0.95);
          text-decoration: none;
          font-size: 1.1rem;
          font-weight: 600;
          transition: all 0.2s ease;
          text-align: left;
        }

        .loksetu-navbar-dropdown-item:hover {
          background: rgba(212, 76, 187, 0.2);
          color: rgba(255, 255, 255, 0.95);
          transform: translateX(4px);
        }

        .loksetu-navbar-menu-btn {
          display: none;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 0.5rem;
          border: 1px solid rgba(255, 255, 255, 0.15);
          padding: 0.5rem;
          color: var(--color-text-primary);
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
          color: rgba(255, 255, 255, 0.9);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.95rem;
          transition: all 0.2s ease;
          text-align: center;
          width: 100%;
          display: block;
        }

        .loksetu-navbar-mobile-link.active {
          background: rgba(212, 76, 187, 0.15);
          color: #D44CBB;
        }

        .loksetu-navbar-mobile-link:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #D44CBB;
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
          color: rgba(255, 255, 255, 0.85);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9rem;
          transition: all 0.2s ease;
          position: relative;
          text-align: center;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .loksetu-navbar-mobile-link-sub::before {
          content: '•';
          color: rgba(212, 76, 187, 0.8);
          font-size: 1rem;
        }

        .loksetu-navbar-mobile-link-sub.active {
          background: rgba(212, 76, 187, 0.15);
          color: #D44CBB;
        }

        .loksetu-navbar-mobile-link-sub:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #D44CBB;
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
            font-size: 1.1rem;
          }
          .loksetu-navbar-logo-icon {
            width: 36px;
            height: 36px;
          }
          .loksetu-navbar-mobile {
            top: 64px;
          }
          .loksetu-navbar-scrolled + .loksetu-navbar-mobile {
            top: 58px;
          }
          .loksetu-navbar-links {
            gap: 2rem;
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
            font-size: 1rem;
          }
          .loksetu-navbar-logo-icon {
            width: 32px;
            height: 32px;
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
