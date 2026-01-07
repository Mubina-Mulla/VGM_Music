import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const DisclaimerPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className="disclaimer-page">
        <div className="disclaimer-container">
          <div className="disclaimer-header">
            <button className="back-button" onClick={() => navigate('/')}>
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </button>
            <h1 className="disclaimer-title">Disclaimer</h1>
          </div>

          <div className="disclaimer-content-card">
            {/* Introduction */}
            <section className="disclaimer-section">
              <h2 className="section-title">Introduction</h2>
              <div className="section-content">
                <p>
                  This Disclaimer applies to the use of Loksetu Music Platform and outlines important legal information regarding the services provided.
                </p>
                <p className="highlight">
                  By using this platform, you acknowledge and accept the terms outlined in this Disclaimer.
                </p>
              </div>
            </section>

            {/* Content Responsibility */}
            <section className="disclaimer-section">
              <h2 className="section-title">1. Content Responsibility</h2>
              <div className="section-content">
                <p>
                  Loksetu Music Platform acts solely as a digital music distribution and management service.
                </p>
                <p>
                  <strong>All content uploaded</strong> (music, lyrics, artwork, metadata) is the sole responsibility of the user or artist uploading it.
                </p>
                <ul>
                  <li>The platform does not verify, endorse, or take responsibility for user-uploaded content</li>
                  <li>Users are entirely responsible for the accuracy, legality, and originality of their uploads</li>
                  <li>The platform reserves the right to remove content that violates our terms or applicable laws</li>
                </ul>
              </div>
            </section>

            {/* Copyright Disclaimer */}
            <section className="disclaimer-section">
              <h2 className="section-title">2. Copyright Disclaimer</h2>
              <div className="section-content">
                <p>
                  The platform is not responsible for copyright infringement committed by users.
                </p>
                <p>
                  <strong>Users must ensure they own or have proper rights to distribute the content they upload.</strong>
                </p>
                <ul>
                  <li>All copyrights, trademarks, and intellectual property rights belong to their respective owners</li>
                  <li>Uploading copyrighted material without permission is a violation of platform terms</li>
                  <li>Users found infringing copyrights may have their accounts suspended or terminated</li>
                  <li>We comply with DMCA (Digital Millennium Copyright Act) takedown requests</li>
                </ul>
                <p className="highlight">
                  If you believe your copyright has been infringed, please contact us immediately at <a href="mailto:Loksetumedia@gmail.com">Loksetumedia@gmail.com</a>
                </p>
              </div>
            </section>

            {/* No Professional Advice */}
            <section className="disclaimer-section">
              <h2 className="section-title">3. No Professional Advice</h2>
              <div className="section-content">
                <p>
                  Information provided on the platform does not constitute legal, financial, or professional advice.
                </p>
                <ul>
                  <li><strong>Legal Advice:</strong> We do not provide legal guidance on copyright, contracts, or other legal matters</li>
                  <li><strong>Financial Advice:</strong> Any earnings, royalty, or payment information is for informational purposes only</li>
                  <li><strong>Professional Advice:</strong> Platform suggestions or recommendations should not replace professional consultation</li>
                </ul>
                <p>
                  For specific legal, financial, or professional guidance, please consult qualified experts in those fields.
                </p>
              </div>
            </section>

            {/* Third-Party Services */}
            <section className="disclaimer-section">
              <h2 className="section-title">4. Third-Party Services</h2>
              <div className="section-content">
                <p>
                  Loksetu Music Platform may contain links or integrations with third-party services. We are not responsible for their content, policies, or practices.
                </p>
                <h3>Third-Party Services We May Use:</h3>
                <ul>
                  <li><strong>Payment Gateways:</strong> Razorpay for payment processing</li>
                  <li><strong>Music Distribution Platforms:</strong> Spotify, Apple Music, YouTube Music, etc.</li>
                  <li><strong>Analytics Tools:</strong> Google Analytics, Firebase Analytics</li>
                  <li><strong>Cloud Services:</strong> Firebase, hosting providers</li>
                </ul>
                <p>
                  Each third-party service operates under its own terms of service and privacy policy. We recommend reviewing their policies before use.
                </p>
              </div>
            </section>

            {/* Service Availability */}
            <section className="disclaimer-section">
              <h2 className="section-title">5. Service Availability</h2>
              <div className="section-content">
                <p>
                  We do not guarantee uninterrupted service. Temporary downtime may occur due to maintenance, technical issues, or external factors.
                </p>
                <ul>
                  <li>Scheduled maintenance and updates may cause temporary service interruptions</li>
                  <li>Technical issues, server errors, or network failures may affect platform availability</li>
                  <li>External factors (power outages, natural disasters, ISP issues) may impact service</li>
                  <li>We strive to minimize downtime and will notify users of scheduled maintenance when possible</li>
                </ul>
                <p className="highlight">
                  We are not liable for any losses or damages resulting from service interruptions or downtime.
                </p>
              </div>
            </section>

            {/* Accuracy of Information */}
            <section className="disclaimer-section">
              <h2 className="section-title">6. Accuracy of Information</h2>
              <div className="section-content">
                <p>
                  While we strive to provide accurate and up-to-date information, we do not guarantee the completeness or accuracy of all content on the platform.
                </p>
                <ul>
                  <li>Platform information, FAQs, and guides are provided "as is"</li>
                  <li>Earnings estimates, statistics, and analytics may vary and are not guaranteed</li>
                  <li>Distribution timelines and platform reach may differ from stated expectations</li>
                </ul>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section className="disclaimer-section">
              <h2 className="section-title">7. Limitation of Liability</h2>
              <div className="section-content">
                <p>
                  To the fullest extent permitted by law, Loksetu Music Platform shall not be liable for:
                </p>
                <ul>
                  <li>Any direct, indirect, incidental, or consequential damages arising from platform use</li>
                  <li>Loss of data, revenue, profits, or business opportunities</li>
                  <li>Copyright infringement or legal disputes arising from user content</li>
                  <li>Issues with third-party services or distribution platforms</li>
                  <li>Unauthorized access to user accounts due to user negligence</li>
                </ul>
              </div>
            </section>

            {/* User Responsibility */}
            <section className="disclaimer-section">
              <h2 className="section-title">8. User Responsibility</h2>
              <div className="section-content">
                <p>
                  Users are solely responsible for:
                </p>
                <ul>
                  <li>Maintaining the confidentiality of their account credentials</li>
                  <li>All activities that occur under their account</li>
                  <li>Ensuring compliance with copyright laws and platform terms</li>
                  <li>Backing up their own content and data</li>
                  <li>Any legal consequences arising from copyright violations</li>
                </ul>
              </div>
            </section>

            {/* Changes to Music Industry */}
            <section className="disclaimer-section">
              <h2 className="section-title">9. Music Industry Changes</h2>
              <div className="section-content">
                <p>
                  The music industry and digital distribution landscape are constantly evolving. We are not liable for:
                </p>
                <ul>
                  <li>Changes in royalty rates or payment structures by streaming platforms</li>
                  <li>Removal of content by third-party platforms due to policy changes</li>
                  <li>Changes in distribution agreements or platform availability</li>
                  <li>Fluctuations in earnings or streaming performance</li>
                </ul>
              </div>
            </section>

            {/* Contact Us */}
            <section className="disclaimer-section">
              <h2 className="section-title">10. Contact Us</h2>
              <div className="section-content">
                <p>
                  If you have any questions or concerns regarding this Disclaimer, please contact us:
                </p>
                <div className="contact-info">
                  <p><strong>Email:</strong> <a href="mailto:Loksetumedia@gmail.com">Loksetumedia@gmail.com</a></p>
                  <p><strong>Phone:</strong> +91 7020650501</p>
                  <p><strong>Address:</strong> Sangli - Miraj - Kupwad, Sangli 416414, India</p>
                </div>
              </div>
            </section>

            {/* Disclaimer Updates */}
            <section className="disclaimer-section">
              <h2 className="section-title">11. Updates to This Disclaimer</h2>
              <div className="section-content">
                <p>
                  We reserve the right to update or modify this Disclaimer at any time without prior notice.
                </p>
                <p>
                  Continued use of the platform after changes have been made constitutes acceptance of the updated Disclaimer.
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
          .disclaimer-page {
            min-height: 100vh;
            background: rgb(28, 25, 38);
            padding: 5rem 2rem 4rem;
          }

          .disclaimer-container {
            max-width: 1400px;
            margin: 0 auto;
          }

          .disclaimer-header {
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

          .disclaimer-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #D44CBB;
            margin-bottom: 0.75rem;
          }

          .disclaimer-content-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1.5rem;
            padding: 2.5rem;
          }

          .disclaimer-section {
            margin-bottom: 2.5rem;
            padding-bottom: 2.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .disclaimer-section:last-of-type {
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

          .section-content .highlight a {
            color: #D44CBB;
            text-decoration: none;
            transition: color 0.3s ease;
          }

          .section-content .highlight a:hover {
            color: #E91E63;
            text-decoration: underline;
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
            .disclaimer-page {
              padding: 4rem 1rem 3rem;
            }

            .disclaimer-title {
              font-size: 2rem;
            }

            .disclaimer-content-card {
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

export default DisclaimerPage;
