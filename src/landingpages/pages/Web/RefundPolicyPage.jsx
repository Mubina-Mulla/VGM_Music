import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

const RefundPolicyPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />

      <div className="refund-page">
        <div className="refund-container">
          <div className="refund-header">
            <button className="back-button" onClick={() => navigate('/')}>
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </button>
            <h1 className="refund-title">Refund Policy</h1>
          </div>

          <div className="refund-content-card">
            {/* Introduction */}
            <section className="refund-section">
              <h2 className="section-title">Introduction</h2>
              <div className="section-content">
                <p>
                  This Refund Policy outlines the terms under which refunds may be granted for payments made on Loksetu Music Platform.
                </p>
              </div>
            </section>

            {/* Service Payments */}
            <section className="refund-section">
              <h2 className="section-title">1. Service Payments</h2>
              <div className="section-content">
                <p>
                  Once a service, subscription, or distribution plan is activated, refunds are not applicable, except in specific cases mentioned below.
                </p>
              </div>
            </section>

            {/* Eligible Refund Cases */}
            <section className="refund-section">
              <h2 className="section-title">2. Eligible Refund Cases</h2>
              <div className="section-content">
                <p>Refunds may be considered only if:</p>
                <ul>
                  <li>Payment was successful but the service was not activated due to a technical error</li>
                  <li>Duplicate payment was made for the same service</li>
                  <li>Platform-side failure prevented access to the paid service</li>
                </ul>
              </div>
            </section>

            {/* Non-Refundable Cases */}
            <section className="refund-section">
              <h2 className="section-title">3. Non-Refundable Cases</h2>
              <div className="section-content">
                <p>Refunds will not be provided for:</p>
                <ul>
                  <li>Change of mind or dissatisfaction after service activation</li>
                  <li>Violation of platform terms or copyright policies</li>
                  <li>Account suspension or termination due to misuse</li>
                </ul>
              </div>
            </section>

            {/* Refund Process */}
            <section className="refund-section">
              <h2 className="section-title">4. Refund Process</h2>
              <div className="section-content">
                <p>To request a refund, please follow these steps:</p>
                <ul>
                  <li>Refund requests must be submitted within <strong>7 working days</strong> of the transaction</li>
                  <li>Approved refunds will be processed within <strong>5–10 working days</strong> to the original payment method</li>
                  <li>Submit refund requests via email to our support team with transaction details</li>
                </ul>
              </div>
            </section>

            {/* How to Request a Refund */}
            <section className="refund-section">
              <h2 className="section-title">5. How to Request a Refund</h2>
              <div className="section-content">
                <p>To request a refund, please provide the following information:</p>
                <ul>
                  <li>Transaction ID or Payment Receipt</li>
                  <li>Email address associated with your account</li>
                  <li>Reason for refund request</li>
                  <li>Date of transaction</li>
                  <li>Amount paid</li>
                </ul>
                <p className="highlight">
                  Send your refund request to <a href="mailto:Loksetumedia@gmail.com">Loksetumedia@gmail.com</a> with the subject line "Refund Request - [Your Transaction ID]"
                </p>
              </div>
            </section>

            {/* Processing Time */}
            <section className="refund-section">
              <h2 className="section-title">6. Processing Time</h2>
              <div className="section-content">
                <p>
                  Once your refund request is approved, the refund will be processed to your original payment method within 5-10 working days.
                </p>
                <p>
                  Please note that depending on your bank or payment provider, it may take additional business days for the refund to reflect in your account.
                </p>
              </div>
            </section>

            {/* Partial Refunds */}
            <section className="refund-section">
              <h2 className="section-title">7. Partial Refunds</h2>
              <div className="section-content">
                <p>
                  In certain cases, only partial refunds may be granted. This applies when:
                </p>
                <ul>
                  <li>Services have been partially utilized before the refund request</li>
                  <li>A portion of the subscription period has already elapsed</li>
                  <li>Processing fees or transaction charges are deducted</li>
                </ul>
              </div>
            </section>

            {/* Contact for Refund Queries */}
            <section className="refund-section">
              <h2 className="section-title">8. Contact Us</h2>
              <div className="section-content">
                <p>
                  If you have any questions or concerns regarding refunds, please contact our support team:
                </p>
                <div className="contact-info">
                  <p><strong>Email:</strong> <a href="mailto:Loksetumedia@gmail.com">Loksetumedia@gmail.com</a></p>
                  <p><strong>Phone:</strong> +91 7020650501</p>
                  <p><strong>Address:</strong> Sangli - Miraj - Kupwad, Sangli 416414, India</p>
                </div>
              </div>
            </section>

            {/* Policy Updates */}
            <section className="refund-section">
              <h2 className="section-title">9. Policy Updates</h2>
              <div className="section-content">
                <p>
                  Loksetu Music reserves the right to modify this Refund Policy at any time. Any changes will be updated on this page.
                </p>
                <p>
                  Continued use of the platform after policy updates constitutes acceptance of the revised terms.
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
          .refund-page {
            min-height: 100vh;
            background: rgb(28, 25, 38);
            padding: 5rem 2rem 4rem;
          }

          .refund-container {
            max-width: 1400px;
            margin: 0 auto;
          }

          .refund-header {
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

          .refund-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #D44CBB;
            margin-bottom: 0.75rem;
          }

          .refund-content-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1.5rem;
            padding: 2.5rem;
          }

          .refund-section {
            margin-bottom: 2.5rem;
            padding-bottom: 2.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .refund-section:last-of-type {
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
            .refund-page {
              padding: 4rem 1rem 3rem;
            }

            .refund-title {
              font-size: 2rem;
            }

            .refund-content-card {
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

export default RefundPolicyPage;
