import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import logo from '../landingpages/assets/loksetu-music-logo.png';
import {
  Music,
  LayoutDashboard,
  Upload,
  Disc,
  DollarSign,
  AlertCircle,
  User,
  LogOut,
  Users,
  FileCheck,
  Shield,
  TrendingUp,
  Trash2,
  Menu,
  X,
  Youtube,
  Database,
  FileText,
  FileSignature,
  Crown,
  CreditCard
} from 'lucide-react';

const Sidebar = ({ role = 'artist' }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    // Cleanup on unmount
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      await logout();
      navigate('/login');
      setIsMobileMenuOpen(false);
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleLinkClick = () => {
    closeMobileMenu();
  };

  const artistLinks = [
    { to: '/artist/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/artist/upload', icon: Upload, label: 'Upload Song' },
    { to: '/artist/songs', icon: Disc, label: 'My Songs' },
    { to: '/artist/earnings', icon: DollarSign, label: 'Earnings' },
    { to: '/artist/claims', icon: AlertCircle, label: 'Claims' },
    { to: '/artist/cms', icon: Youtube, label: 'CMS' },
    { to: '/artist/premium', icon: Crown, label: 'Premium' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/songs', icon: FileCheck, label: 'Song Approvals' },
    { to: '/admin/payments', icon: DollarSign, label: 'Payment' },
    { to: '/admin/razorpay-payments', icon: CreditCard, label: 'Razorpay Payments' },
    { to: '/admin/claims', icon: AlertCircle, label: 'Claims Management' },
    { to: '/admin/cms', icon: Youtube, label: 'CMS Management' },
    { to: '/admin/content', icon: Trash2, label: 'Content Management' },
    { to: '/admin/master-data', icon: Database, label: 'Labels' },
    { to: '/admin/agreements', icon: FileSignature, label: 'Agreements' },
    { to: '/admin/reports', icon: FileText, label: 'Reports' },
  ];

  const links = role === 'artist' ? artistLinks : adminLinks;

  return (
    <>
      {/* Mobile Hamburger Button */}
      <button className="mobile-menu-toggle" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay - Always rendered for smooth animation */}
      <div className={`mobile-overlay ${isMobileMenuOpen ? 'active' : ''}`} onClick={closeMobileMenu}></div>

      <aside className={`sidebar ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <img src={logo} alt="Loksetu Music" className="logo-image" />
          </div>
        </div>

        {/* Desktop List Navigation */}
        <nav className="sidebar-nav desktop-nav">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="sidebar-link"
              onClick={handleLinkClick}
            >
              <link.icon size={20} />
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        {/* Mobile Card Navigation */}
        <nav className="sidebar-nav mobile-nav">
          <div className="nav-cards">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="nav-card"
                onClick={handleLinkClick}
              >
                <div className="nav-card-icon">
                  <link.icon size={24} />
                </div>
                <div className="nav-card-content">
                  <h3 className="nav-card-title">{link.label}</h3>
                  <p className="nav-card-desc">Access {link.label.toLowerCase()}</p>
                </div>
              </Link>
            ))}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-full)' }} />
              ) : (
                user?.name?.charAt(0) || 'U'
              )}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          {role === 'artist' && (
            <Link to="/artist/profile" className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={handleLinkClick}>
              <User size={18} />
              Profile
            </Link>
          )}
          <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ width: '100%' }}>
            <LogOut size={18} />
            Logout
          </button>
        </div>

        <style>{`
        .mobile-menu-toggle {
          display: none; /* Hidden by default on desktop */
          position: fixed;
          top: 1rem;
          top: max(1rem, env(safe-area-inset-top)); /* Safe area for notched phones */
          left: 1rem;
          left: max(1rem, env(safe-area-inset-left)); /* Safe area for horizontal */
          z-index: 1001;
          background: rgba(30, 30, 45, 0.95);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: var(--radius-md);
          padding: 0.75rem;
          min-width: 44px; /* iOS minimum tap area */
          min-height: 44px; /* iOS minimum tap area */
          color: white;
          cursor: pointer;
          transition: all var(--transition-base);
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
          align-items: center;
          justify-content: center;
        }

        .mobile-menu-toggle:active {
          transform: scale(0.95);
          background: rgba(50, 50, 70, 0.95);
        }

        .mobile-menu-toggle:hover {
          background: rgba(40, 40, 60, 0.95);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .mobile-overlay {
          display: none;
        }

        .mobile-close {
          display: none;
        }

        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          height: 100vh;
          height: 100dvh; /* Dynamic viewport height for mobile */
          width: 280px;
          background: var(--color-bg-secondary);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          z-index: 100;
          -webkit-overflow-scrolling: touch; /* Smooth scrolling on iOS */
        }

        .sidebar-header {
          padding: var(--space-md);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-md);
          width: 100%;
        }

        .logo-image {
          width: 100%;
          max-width: 350px;
          max-height: 75px;
          height: auto;
          object-fit: contain;
        }

        .sidebar-nav {
          flex: 1;
          padding: var(--space-lg);
          display: flex;
          flex-direction: column;
          gap: var(--space-sm);
          overflow-y: auto;
        }

        /* Desktop List Style */
        .desktop-nav {
          display: flex;
        }

        .mobile-nav {
          display: none;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          padding: 0.875rem 1rem;
          color: var(--color-text-secondary);
          text-decoration: none;
          border-radius: var(--radius-md);
          font-weight: 500;
          transition: all var(--transition-base);
          position: relative;
        }

        .sidebar-link::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 3px;
          height: 0;
          background: var(--gradient-primary);
          border-radius: 0 3px 3px 0;
          transition: height var(--transition-base);
        }

        .sidebar-link:hover,
        .sidebar-link.active {
          color: var(--color-text-primary);
          background: rgba(255, 255, 255, 0.05);
        }

        .sidebar-link:hover::before,
        .sidebar-link.active::before {
          height: 70%;
        }

        .sidebar-footer {
          padding: var(--space-lg);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }

        .sidebar-user {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .sidebar-user-avatar {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-full);
          background: var(--gradient-primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .sidebar-user-info {
          flex: 1;
          min-width: 0;
        }

        .sidebar-user-name {
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 2px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .sidebar-user-role {
          font-size: 0.75rem;
          color: var(--color-text-tertiary);
          text-transform: capitalize;
        }

        /* Mobile Card Styles */
        .nav-cards {
          display: grid;
          grid-template-columns: 1fr;
          gap: var(--space-md);
          padding-bottom: var(--space-md); /* Space above footer */
        }

        .nav-card {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
          padding: var(--space-lg);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: var(--radius-lg);
          text-decoration: none;
          transition: all var(--transition-base);
        }

        .nav-card:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(182, 66, 239, 0.5);
          transform: translateX(4px);
        }

        .nav-card-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          background: linear-gradient(135deg, rgb(182, 66, 239) 0%, rgb(147, 51, 234) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .nav-card-content {
          flex: 1;
          min-width: 0;
        }

        .nav-card-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: 0.25rem;
        }

        .nav-card-desc {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin: 0;
        }

        /* Mobile Responsive Styles */
        @media (max-width: 768px) {
          .mobile-menu-toggle {
            display: flex; /* Show in mobile view with flex for centering */
          }

          .mobile-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.75);
            backdrop-filter: blur(10px);
            -webkit-backdrop-filter: blur(10px);
            z-index: 999;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease-in-out;
            touch-action: none; /* Prevent scrolling when overlay is open */
            -webkit-tap-highlight-color: transparent;
          }

          .mobile-overlay.active {
            opacity: 1;
            pointer-events: auto;
          }

          .sidebar {
            width: 90%;
            max-width: 360px;
            height: 100vh;
            height: 100dvh; /* Dynamic viewport for mobile browsers */
            transform: translateX(-100%);
            transition: transform 0.3s ease-in-out;
            box-shadow: 0 0 60px rgba(0, 0, 0, 0.8), 
                        4px 0 20px rgba(168, 85, 247, 0.15);
            background: linear-gradient(180deg, 
              hsl(240, 18%, 18%) 0%, 
              hsl(240, 16%, 15%) 100%);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border-right: 1px solid rgba(168, 85, 247, 0.2);
            -webkit-overflow-scrolling: touch; /* iOS smooth scrolling */
            touch-action: pan-y; /* Enable vertical touch scrolling */
            overscroll-behavior: contain; /* Prevent scroll chaining */
          }

          .sidebar.open {
            transform: translateX(0);
          }

          /* Hide desktop list, show mobile cards */
          .desktop-nav {
            display: none;
          }

          .mobile-nav {
            display: flex;
          }

          .sidebar-header {
            padding: var(--space-lg);
            background: rgba(255, 255, 255, 0.03);
            border-bottom: 1px solid rgba(168, 85, 247, 0.2);
          }

          .sidebar-logo {
            justify-content: flex-start;
          }

          .logo-image {
            height: 40px;
            filter: brightness(1.1);
          }

          .sidebar-nav {
            padding: var(--space-md);
            padding-bottom: 0; /* Remove bottom padding as footer is sticky */
            flex: 1;
            overflow-y: auto;
            overflow-x: hidden;
            /* Calculate height to leave space for sticky footer */
            max-height: calc(100vh - 100px - 180px); /* 100px header + 180px footer */
            max-height: calc(100dvh - 100px - 180px); /* Dynamic viewport for mobile */
            -webkit-overflow-scrolling: touch; /* Smooth iOS scrolling */
            touch-action: pan-y; /* Enable vertical scrolling */
            overscroll-behavior: contain; /* Prevent bounce */
            scroll-behavior: smooth; /* Smooth scrolling */
          }

          /* Custom scrollbar for mobile nav */
          .sidebar-nav::-webkit-scrollbar {
            width: 4px;
          }

          .sidebar-nav::-webkit-scrollbar-track {
            background: rgba(255, 255, 255, 0.05);
          }

          .sidebar-nav::-webkit-scrollbar-thumb {
            background: rgba(168, 85, 247, 0.5);
            border-radius: 2px;
          }

          .sidebar-nav::-webkit-scrollbar-thumb:hover {
            background: rgba(168, 85, 247, 0.7);
          }

          /* Enhanced mobile card visibility */
          .nav-card {
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(168, 85, 247, 0.25);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            -webkit-tap-highlight-color: transparent; /* Remove tap highlight on mobile */
            touch-action: manipulation; /* Prevent double-tap zoom */
            cursor: pointer;
          }

          .nav-card:active {
            background: rgba(255, 255, 255, 0.15);
            border-color: rgba(168, 85, 247, 0.6);
            transform: scale(0.98);
          }

          .nav-card:hover {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(168, 85, 247, 0.5);
            box-shadow: 0 4px 16px rgba(168, 85, 247, 0.2);
          }

          .nav-card-icon {
            background: linear-gradient(135deg, 
              rgba(182, 66, 239, 0.9) 0%, 
              rgba(147, 51, 234, 0.9) 100%);
            box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
          }

          .nav-card-title {
            color: rgba(255, 255, 255, 0.95);
            font-weight: 600;
          }

          .nav-card-desc {
            color: rgba(255, 255, 255, 0.6);
          }

          .sidebar-footer {
            padding: var(--space-lg);
            background: linear-gradient(180deg, 
              rgba(30, 30, 45, 0.98) 0%, 
              rgba(20, 20, 35, 0.98) 100%);
            border-top: 1px solid rgba(168, 85, 247, 0.3);
            flex-shrink: 0; /* Prevent footer from shrinking */
            position: -webkit-sticky; /* Safari support */
            position: sticky;
            bottom: 0;
            z-index: 10;
            box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
            margin-top: auto; /* Push to bottom */
            -webkit-transform: translateZ(0); /* Force GPU acceleration */
            transform: translateZ(0);
          }

          .sidebar-user-avatar {
            width: 44px;
            height: 44px;
            font-size: 1.125rem;
            border: 2px solid rgba(168, 85, 247, 0.4);
            box-shadow: 0 2px 8px rgba(168, 85, 247, 0.2);
          }

          .sidebar-user-name {
            color: rgba(255, 255, 255, 0.98);
            font-weight: 600;
            font-size: 0.95rem;
          }

          .sidebar-user-role {
            color: rgba(168, 85, 247, 0.8);
            font-weight: 500;
          }

          /* Enhanced button visibility */
          .sidebar-footer .btn {
            background: rgba(168, 85, 247, 0.15);
            border: 1px solid rgba(168, 85, 247, 0.35);
            color: rgba(255, 255, 255, 0.95);
            font-weight: 600;
            padding: 0.75rem 1rem;
            gap: 0.5rem;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
            transition: all 0.2s ease;
            -webkit-tap-highlight-color: transparent; /* Remove tap highlight */
            touch-action: manipulation; /* Prevent double-tap zoom */
            cursor: pointer;
          }

          .sidebar-footer .btn:active {
            transform: scale(0.96);
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
          }

          .sidebar-footer .btn:hover {
            background: rgba(168, 85, 247, 0.25);
            border-color: rgba(168, 85, 247, 0.6);
            box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
            transform: translateY(-2px);
          }

          .sidebar-footer .btn-outline {
            background: rgba(168, 85, 247, 0.2);
            border: 1px solid rgba(168, 85, 247, 0.5);
          }

          .sidebar-footer .btn-outline:hover {
            background: rgba(168, 85, 247, 0.35);
            border-color: rgba(168, 85, 247, 0.7);
          }

          .sidebar-footer .btn-ghost {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.15);
          }

          .sidebar-footer .btn-ghost:hover {
            background: rgba(255, 59, 48, 0.15);
            border-color: rgba(255, 59, 48, 0.4);
            color: rgba(255, 99, 88, 0.95);
          }
        }

        @media (max-width: 480px) {
          .sidebar {
            width: 100%;
            max-width: 100%;
          }

          .nav-card {
            padding: var(--space-md);
            gap: var(--space-md);
          }

          .nav-card-icon {
            width: 40px;
            height: 40px;
          }

          .nav-card-icon svg {
            width: 20px;
            height: 20px;
          }

          .nav-card-title {
            font-size: 0.9375rem;
          }

          .nav-card-desc {
            font-size: 0.8125rem;
          }
        }
      `}</style>
      </aside>
    </>
  );
};

export default Sidebar;
