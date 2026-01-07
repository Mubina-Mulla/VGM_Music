import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const CookiePolicyPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className="cookie-page">
        <div className="cookie-container">
          <div className="cookie-header">
            <button className="back-button" onClick={() => navigate('/')}>
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </button>
            <h1 className="cookie-title">Cookie Policy</h1>
          </div>

          <div className="cookie-content-card">
            {/* Introduction */}
            <section className="cookie-section">
              <h2 className="section-title">Introduction</h2>
              <div className="section-content">
                <p>
                  This Cookie Policy explains how Loksetu Music Platform uses cookies and similar technologies to enhance your browsing experience.
                </p>
              </div>
            </section>

            {/* What Are Cookies */}
            <section className="cookie-section">
              <h2 className="section-title">1. What Are Cookies?</h2>
              <div className="section-content">
                <p>
                  Cookies are small data files stored on your device (computer, tablet, or mobile) when you visit a website. They help improve user experience and website functionality by remembering your preferences and actions.
                </p>
                <p>
                  Cookies can be "session cookies" (temporary, deleted when you close your browser) or "persistent cookies" (remain on your device for a set period or until manually deleted).
                </p>
              </div>
            </section>

            {/* Types of Cookies We Use */}
            <section className="cookie-section">
              <h2 className="section-title">2. Types of Cookies We Use</h2>
              <div className="section-content">
                <h3>Essential Cookies</h3>
                <p>
                  These cookies are necessary for the platform to function properly. They enable core features such as:
                </p>
                <ul>
                  <li>User login and session management</li>
                  <li>Account authentication and security</li>
                  <li>Maintaining your logged-in state</li>
                  <li>Form submissions and data processing</li>
                </ul>

                <h3>Performance and Analytics Cookies</h3>
                <p>
                  These cookies help us understand how users interact with our platform by collecting anonymous data such as:
                </p>
                <ul>
                  <li>Pages visited and navigation patterns</li>
                  <li>Time spent on different sections</li>
                  <li>Error messages encountered</li>
                  <li>Device and browser information</li>
                </ul>

                <h3>Security and Fraud-Prevention Cookies</h3>
                <p>
                  These cookies protect your account and our platform from malicious activities:
                </p>
                <ul>
                  <li>Detecting and preventing unauthorized access</li>
                  <li>Identifying suspicious login attempts</li>
                  <li>Protecting against automated bots and spam</li>
                  <li>Ensuring secure payment transactions</li>
                </ul>
              </div>
            </section>

            {/* Purpose of Cookies */}
            <section className="cookie-section">
              <h2 className="section-title">3. Purpose of Cookies</h2>
              <div className="section-content">
                <p>Cookies help us:</p>
                <ul>
                  <li><strong>Maintain Secure User Sessions:</strong> Keep you logged in securely while you navigate the platform</li>
                  <li><strong>Understand User Behavior:</strong> Analyze how users interact with our platform to improve performance</li>
                  <li><strong>Remember User Preferences:</strong> Save your settings, theme preferences, and language choices</li>
                  <li><strong>Enhance Platform Performance:</strong> Optimize page loading times and reduce server load</li>
                  <li><strong>Provide Personalized Experience:</strong> Show relevant content based on your activity</li>
                  <li><strong>Ensure Security:</strong> Detect and prevent fraudulent activities and unauthorized access</li>
                </ul>
              </div>
            </section>

            {/* Managing Cookies */}
            <section className="cookie-section">
              <h2 className="section-title">4. Managing Cookies</h2>
              <div className="section-content">
                <p>
                  You have the right to control or disable cookies through your browser settings. However, please note that disabling cookies may affect some platform features and functionality.
                </p>

                <h3>How to Manage Cookies in Different Browsers:</h3>
                <ul>
                  <li><strong>Google Chrome:</strong> Settings → Privacy and Security → Cookies and other site data</li>
                  <li><strong>Mozilla Firefox:</strong> Options → Privacy & Security → Cookies and Site Data</li>
                  <li><strong>Safari:</strong> Preferences → Privacy → Cookies and website data</li>
                  <li><strong>Microsoft Edge:</strong> Settings → Privacy, search, and services → Cookies and site permissions</li>
                </ul>

                <p className="highlight">
                  Note: Disabling essential cookies may prevent you from logging in or accessing certain features of the platform.
                </p>
              </div>
            </section>

            {/* Third-Party Cookies */}
            <section className="cookie-section">
              <h2 className="section-title">5. Third-Party Cookies</h2>
              <div className="section-content">
                <p>
                  We may use third-party services (such as analytics tools or payment gateways) that set their own cookies on your device. These third parties have their own privacy and cookie policies.
                </p>
                <p>
                  Examples of third-party cookies we may use:
                </p>
                <ul>
                  <li><strong>Payment Gateways:</strong> Razorpay for secure payment processing</li>
                  <li><strong>Analytics Tools:</strong> Google Analytics for traffic and usage analysis</li>
                  <li><strong>Hosting Services:</strong> Firebase for backend and database services</li>
                </ul>
              </div>
            </section>

            {/* Cookie Duration */}
            <section className="cookie-section">
              <h2 className="section-title">6. Cookie Duration</h2>
              <div className="section-content">
                <p>
                  <strong>Session Cookies:</strong> These are temporary and are deleted when you close your browser.
                </p>
                <p>
                  <strong>Persistent Cookies:</strong> These remain on your device for a specified duration (usually 30 days to 1 year) or until you manually delete them.
                </p>
              </div>
            </section>

            {/* Your Consent */}
            <section className="cookie-section">
              <h2 className="section-title">7. Your Consent</h2>
              <div className="section-content">
                <p>
                  By continuing to use Loksetu Music Platform, you consent to our use of cookies as described in this Cookie Policy.
                </p>
                <p>
                  You can withdraw your consent at any time by adjusting your browser settings or contacting us.
                </p>
              </div>
            </section>

            {/* Contact Us */}
            <section className="cookie-section">
              <h2 className="section-title">8. Contact Us</h2>
              <div className="section-content">
                <p>
                  If you have any questions or concerns about our use of cookies, please contact us:
                </p>
                <div className="contact-info">
                  <p><strong>Email:</strong> <a href="mailto:Loksetumedia@gmail.com">Loksetumedia@gmail.com</a></p>
                  <p><strong>Phone:</strong> +91 7020650501</p>
                  <p><strong>Address:</strong> Sangli - Miraj - Kupwad, Sangli 416414, India</p>
                </div>
              </div>
            </section>

            {/* Policy Updates */}
            <section className="cookie-section">
              <h2 className="section-title">9. Updates to This Policy</h2>
              <div className="section-content">
                <p>
                  We may update this Cookie Policy from time to time to reflect changes in technology or legal requirements. Any changes will be posted on this page.
                </p>
                <p>
                  We recommend reviewing this policy periodically to stay informed about how we use cookies.
                </p>
              </div>
            </section>

            {/* Copyright Notice */}
            <div className="copyright-notice">
              <p>Copyright © 2025 Loksetu Music. All Rights Reserved.</p>
            </div>
          </div>
        </div>

        <style>{`
          .cookie-page {
            min-height: 100vh;
            background: rgb(28, 25, 38);
            padding: 5rem 2rem 4rem;
          }

          .cookie-container {
            max-width: 1400px;
            margin: 0 auto;
          }

          .cookie-header {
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

          .cookie-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #D44CBB;
            margin-bottom: 0.75rem;
          }

          .cookie-content-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1.5rem;
            padding: 2.5rem;
          }

          .cookie-section {
            margin-bottom: 2.5rem;
            padding-bottom: 2.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .cookie-section:last-of-type {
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
            margin-top: 1.5rem;
          }

          .section-content h3:first-child {
            margin-top: 0;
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

          .section-content strong {
            color: #D44CBB;
            font-weight: 600;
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
            .cookie-page {
              padding: 4rem 1rem 3rem;
            }

            .cookie-title {
              font-size: 2rem;
            }

            .cookie-content-card {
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

export default CookiePolicyPage;
