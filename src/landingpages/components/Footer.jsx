import { Link } from "react-router-dom";
import { Instagram, Facebook } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";



const Footer = () => {
  return (
    <footer className="landing-footer">
      <div className="container">
        <div className="landing-footer-inner">
          <div className="landing-footer-left">
            <h3>Address</h3>
            <p>
              Sangli - Miraj - Kupawad,<br />
              Sangli 416414<br />
              India
            </p>
          </div>
          <div className="landing-footer-center">
            <h3>Quick Links</h3>
            <ul>
              <li><a href="/#home">Home</a></li>
              <li><a href="/#services">Services</a></li>
              <li><a href="/#about">About</a></li>
              <li><a href="/#distribution-platforms">Distribution Platforms</a></li>
              <li><a href="/#contact">Contact Us</a></li>
            </ul>
          </div>
          <div className="landing-footer-center">
            <h3>Terms & Policies</h3>
            <ul>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/terms-of-service">Terms of Service</Link></li>
              <li><Link to="/refund-policy">Refund Policy</Link></li>
              <li><Link to="/cookie-policy">Cookie Policy</Link></li>
              <li><Link to="/disclaimer">Disclaimer</Link></li>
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
                href="https://www.instagram.com/loksetumusic?igsh=dDltNTVqbHk4Zzh6"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={24} />
              </a>
              <a
                href="https://www.facebook.com/loksetumusic"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={24} />
              </a>
              <a
                href="https://wa.me/919373119144"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
              >
                <FaWhatsapp size={24} />
              </a>
            </div>
          </div>
        </div>
        <div className="landing-footer-bottom">
          <p>
            &copy; 2025 Loksetu Music, All rights reserved. Designed By&nbsp;
            Infoyashonand Technology Pvt. Ltd..
          </p>
        </div>
      </div>

      <style>{`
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
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .landing-footer-left,
        .landing-footer-center,
        .landing-footer-right {
          flex: 1;
          min-width: 200px;
        }

        .landing-footer h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: white;
        }

        .landing-footer p {
          line-height: 1.8;
          color: #9ca3af;
        }

        .landing-footer ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .landing-footer ul li {
          margin-bottom: 0.5rem;
        }

        .landing-footer ul li a {
          color: #9ca3af;
          text-decoration: none;
          transition: color 0.3s ease;
        }

        .landing-footer ul li a:hover {
          color: #D44CBB;
        }

        .social-media-icons {
          display: flex;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        .social-media-icons a {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.05);
          color: #9ca3af;
          text-decoration: none;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .social-media-icons a:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 16px rgba(212, 76, 187, 0.2);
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
          background: #25D366;
          color: white;
          border-color: #25D366;
        }

        .landing-footer-bottom {
          text-align: center;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(148, 163, 184, 0.2);
        }

        .landing-footer-bottom p {
          margin: 0;
          font-size: 0.875rem;
          color: #9ca3af;
        }

        @media (max-width: 768px) {
          .landing-footer-inner {
            flex-direction: column;
            gap: 2rem;
          }

          .landing-footer-left,
          .landing-footer-center,
          .landing-footer-right {
            min-width: 100%;
          }
        }
      `}</style>
    </footer>
  );
};

export default Footer;
