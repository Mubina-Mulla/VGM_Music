import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const PrivacyPolicyPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className="privacy-page">
        <div className="privacy-container">
          <div className="privacy-header">
            <button className="back-button" onClick={() => navigate('/')}>
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </button>
            <h1 className="privacy-title">Privacy Policy</h1>
          </div>

          <div className="privacy-content-card">
            {/* Introduction */}
            <section className="privacy-section">
              <h2 className="section-title">Introduction</h2>
              <div className="section-content">
                <p>
                  Loksetu Music Platform ("we", "our", "us") respects the privacy of its users. This Privacy Policy explains how we collect, use, store, and protect your personal information when you use our platform.
                </p>
              </div>
            </section>

            {/* Information We Collect */}
            <section className="privacy-section">
              <h2 className="section-title">1. Information We Collect</h2>
              <div className="section-content">
                <p>We may collect the following information:</p>
                <ul>
                  <li>Name, email address, phone number</li>
                  <li>Account login details</li>
                  <li>Non-sensitive payment information (transaction ID, payment status, amount)</li>
                  <li>Music content, artwork, metadata uploaded by artists</li>
                  <li>Device information, browser type, IP address, cookies, and usage data</li>
                </ul>
              </div>
            </section>

            {/*  How We Use Your Information */}
            <section className="privacy-section">
              <h2 className="section-title">2. How We Use Your Information</h2>
              <div className="section-content">
                <p>Your information is used to:</p>
                <ul>
                  <li>Create and manage user accounts</li>
                  <li>Provide music distribution and platform services</li>
                  <li>Process payments, invoices, and refunds</li>
                  <li>Communicate important updates and support responses</li>
                  <li>Improve platform performance and security</li>
                  <li>Prevent fraud and unauthorized activities</li>
                </ul>
              </div>
            </section>

            {/* Payment Information */}
            <section className="privacy-section">
              <h2 className="section-title">3. Payment Information</h2>
              <div className="section-content">
                <p>
                  All payments are processed through secure third-party payment gateways such as Razorpay.
                </p>
                <p className="highlight">
                  We do not store sensitive payment data such as card numbers, CVV, UPI PINs, or banking credentials.
                </p>
              </div>
            </section>

            {/* Data Sharing */}
            <section className="privacy-section">
              <h2 className="section-title">4. Data Sharing</h2>
              <div className="section-content">
                <p>
                  We do not sell or rent your personal information. Data may be shared only:
                </p>
                <ul>
                  <li>When required by law or government authorities</li>
                  <li>With trusted service providers (payment gateways, hosting, analytics) strictly for service delivery</li>
                </ul>
              </div>
            </section>

            {/* Data Security */}
            <section className="privacy-section">
              <h2 className="section-title">5. Data Security</h2>
              <div className="section-content">
                <p>
                  We implement industry-standard security measures to protect your data. However, no online platform can guarantee 100% security.
                </p>
                <p>
                  We use encryption, secure servers, and regular security audits to safeguard your information.
                </p>
              </div>
            </section>

            {/* User Rights */}
            <section className="privacy-section">
              <h2 className="section-title">6. User Rights</h2>
              <div className="section-content">
                <p>You have the right to:</p>
                <ul>
                  <li>Access, update, or request deletion of your data</li>
                  <li>Opt out of promotional communications</li>
                  <li>Request a copy of your personal data</li>
                  <li>Lodge a complaint with data protection authorities</li>
                </ul>
              </div>
            </section>

            {/* Cookies and Tracking */}
            <section className="privacy-section">
              <h2 className="section-title">7. Cookies and Tracking</h2>
              <div className="section-content">
                <p>
                  We use cookies and similar tracking technologies to enhance your experience, analyze usage patterns, and improve our services.
                </p>
                <p>
                  You can control cookie preferences through your browser settings. However, disabling cookies may affect platform functionality.
                </p>
              </div>
            </section>

            {/* Data Retention */}
            <section className="privacy-section">
              <h2 className="section-title">8. Data Retention</h2>
              <div className="section-content">
                <p>
                  We retain your personal information only for as long as necessary to fulfill the purposes outlined in this Privacy Policy, comply with legal obligations, or resolve disputes.
                </p>
              </div>
            </section>

            {/* Third-Party Services */}
            <section className="privacy-section">
              <h2 className="section-title">9. Third-Party Services</h2>
              <div className="section-content">
                <p>
                  Our platform may contain links to third-party websites or services. We are not responsible for the privacy practices of these external sites.
                </p>
                <p>
                  We recommend reviewing the privacy policies of any third-party services you interact with.
                </p>
              </div>
            </section>

            {/* Children's Privacy */}
            <section className="privacy-section">
              <h2 className="section-title">10. Children's Privacy</h2>
              <div className="section-content">
                <p>
                  Our platform is not intended for users under the age of 18. We do not knowingly collect personal information from children.
                </p>
                <p>
                  If we become aware that we have collected data from a child without parental consent, we will take steps to delete such information promptly.
                </p>
              </div>
            </section>

            {/* Policy Updates */}
            <section className="privacy-section">
              <h2 className="section-title">11. Policy Updates</h2>
              <div className="section-content">
                <p>
                  This Privacy Policy may be updated from time to time. Continued use of the platform implies acceptance of the updated policy.
                </p>
                <p>
                  Major changes will be communicated via email or platform notifications.
                </p>
              </div>
            </section>

            {/* Contact Information */}
            <section className="privacy-section">
              <h2 className="section-title">12. Contact Us</h2>
              <div className="section-content">
                <p>
                  If you have any questions, concerns, or requests regarding this Privacy Policy, please contact us:
                </p>
                <div className="contact-info">
                  <p><strong>Email:</strong> <a href="mailto:Loksetumedia@gmail.com">Loksetumedia@gmail.com</a></p>
                  <p><strong>Phone:</strong> +91 7020650501</p>
                  <p><strong>Address:</strong> Sangli - Miraj - Kupwad, Sangli 416414, India</p>
                </div>
              </div>
            </section>

            {/* Copyright Notice */}
            <div className="copyright-notice">
              <p>Copyright © 2025 Loksetu Music. All Rights Reserved.</p>
            </div>
          </div>
        </div>

        <style>{`
          .privacy-page {
            min-height: 100vh;
            background: rgb(28, 25, 38);
            padding: 5rem 2rem 4rem;
          }

          .privacy-container {
            max-width: 1400px;
            margin: 0 auto;
          }

          .privacy-header {
            text-align: center;
            margin-bottom: 3rem;
            position: relative;
          }

          .back-button {
            position: absolute;
            left: 0;
            top: 0;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem 1.25rem;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 0.5rem;
            color: white;
            font-size: 0.875rem;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .back-button:hover {
            background: rgba(212, 76, 187, 0.1);
            border-color: #D44CBB;
            color: #D44CBB;
            transform: translateX(-2px);
          }

          .privacy-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #D44CBB;
            margin-bottom: 0.75rem;
          }

          .privacy-subtitle {
            font-size: 1rem;
            color: rgba(255, 255, 255, 0.6);
          }

          .privacy-content-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1.5rem;
            padding: 2.5rem;
          }

          .privacy-section {
            margin-bottom: 2.5rem;
            padding-bottom: 2.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .privacy-section:last-of-type {
            border-bottom: none;
          }

          .section-title {
            font-size: 1.5rem;
            font-weight: 700;
            color: #D44CBB;
            margin-bottom: 1rem;
          }

          .section-content h3 {
            font-size: 1.125rem;
            font-weight: 600;
            color: white;
            margin-bottom: 0.75rem;
          }

          .section-content p {
            font-size: 0.9375rem;
            color: rgba(255, 255, 255, 0.8);
            line-height: 1.7;
            margin-bottom: 1rem;
          }

          .section-content p:last-child {
            margin-bottom: 0;
          }

          .section-content ul {
            list-style: disc;
            margin-left: 1.5rem;
            margin-bottom: 1rem;
          }

          .section-content li {
            font-size: 0.9375rem;
            color: rgba(255, 255, 255, 0.8);
            line-height: 1.7;
            margin-bottom: 0.5rem;
          }

          .section-content .highlight {
            font-weight: 600;
            color: white;
            background: rgba(212, 76, 187, 0.1);
            padding: 0.75rem 1rem;
            border-radius: 0.5rem;
            border-left: 3px solid #D44CBB;
            display: block;
            margin: 1rem 0;
          }

          .contact-info {
            background: rgba(255, 255, 255, 0.05);
            padding: 1.5rem;
            border-radius: 0.75rem;
            margin-top: 1rem;
          }

          .contact-info p {
            margin-bottom: 0.75rem;
          }

          .contact-info p:last-child {
            margin-bottom: 0;
          }

          .contact-info strong {
            color: #D44CBB;
          }

          .contact-info a {
            color: white;
            text-decoration: none;
            transition: color 0.3s ease;
          }

          .contact-info a:hover {
            color: #D44CBB;
          }

          .copyright-notice {
            margin-top: 2.5rem;
            padding-top: 2rem;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            text-align: center;
          }

          .copyright-notice p {
            font-size: 0.875rem;
            color: rgba(255, 255, 255, 0.5);
          }

          @media (max-width: 768px) {
            .privacy-page {
              padding: 4rem 1rem 3rem;
            }

            .privacy-title {
              font-size: 2rem;
            }

            .privacy-content-card {
              padding: 1.5rem;
            }

            .section-title {
              font-size: 1.25rem;
            }

            .section-content ul {
              margin-left: 1rem;
            }
          }
        `}</style>
      </div>

      <Footer />
    </>
  );
};

export default PrivacyPolicyPage;
