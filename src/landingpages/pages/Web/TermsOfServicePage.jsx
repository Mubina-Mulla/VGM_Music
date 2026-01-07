import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../../components/Navbar';

const TermsOfServicePage = () => {
  const [agreed, setAgreed] = useState(false);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (agreed) {
      navigate('/login');
    }
  };

  return (
    <>
      <Navbar />

      <div className="terms-page">
        <div className="terms-container">
          <div className="terms-header">
            <button className="back-button" onClick={() => navigate('/')}>
              <ArrowLeft size={20} />
              <span>Back to Home</span>
            </button>
            <h1 className="terms-title">Terms and Conditions</h1>
          </div>

          <div className="terms-content-card">
            {/* Overview */}
            <section className="terms-section">
              <h2 className="section-title">Overview</h2>
              <div className="section-content">
                <h3>Acceptance of Terms</h3>
                <p>
                  By clicking 'I Agree,' registering for an account, or using the Loksetu Music website or services, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service, including any future modifications.
                </p>
                <p>
                  This document outlines the terms and conditions governing the use of Loksetu Music including all relevant policies.
                </p>
              </div>
            </section>

            {/* Welcome */}
            <section className="terms-section">
              <h2 className="section-title">Welcome to Loksetu Music</h2>
              <div className="section-content">
                <p>
                  Welcome to the official website of Loksetu Music, a digital music distribution platform serving independent creators both in India and globally.
                </p>
                <p className="highlight">
                  PLEASE READ THESE TERMS CAREFULLY BEFORE USING OUR SERVICES.
                </p>
              </div>
            </section>

            {/* Eligibility */}
            <section className="terms-section">
              <h2 className="section-title">1. Eligibility</h2>
              <div className="section-content">
                <p>
                  To access and use our services, you must be at least eighteen (18) years of age. If you are between thirteen (13) and eighteen (18) years old, you may only use our services under the supervision and consent of a parent or legal guardian.
                </p>
              </div>
            </section>

            {/* Privacy */}
            <section className="terms-section">
              <h2 className="section-title">2. Privacy Policy</h2>
              <div className="section-content">
                <p>
                  We respect your privacy. Please refer to our Privacy Policy to understand how we collect, use, store, and disclose your personal information.
                </p>
              </div>
            </section>

            {/* User Content */}
            <section className="terms-section">
              <h2 className="section-title">3. User Content & Copyright</h2>
              <div className="section-content">
                <p>
                  You are solely responsible for ensuring that all content you upload does not infringe upon copyrights, trademarks, or other intellectual property rights of any third party.
                </p>
                <p>
                  Loksetu Music reserves the right to remove any content and suspend/terminate accounts found in violation of these terms.
                </p>
              </div>
            </section>

            {/* Pricing */}
            <section className="terms-section">
              <h2 className="section-title">4. Pricing and Fees</h2>
              <div className="section-content">
                <p>
                  All fees and charges are non-refundable except as provided in our Refund Policy. You agree to pay Loksetu Music applicable platform fees on revenue generated from your content.
                </p>
              </div>
            </section>

            {/* Termination */}
            <section className="terms-section">
              <h2 className="section-title">5. Termination</h2>
              <div className="section-content">
                <p>
                  Loksetu Music may terminate your account at any time, for any reason, at our sole discretion. This includes removal of all or any part of your account without prior notice.
                </p>
              </div>
            </section>

            {/* Registration and Login Process */}
            <section className="terms-section">
              <h2 className="section-title">7. Registration and Login Process</h2>
              <div className="section-content">
                <p>
                  To register on this platform, the user must first complete the <strong>Contact Form</strong> by providing accurate and complete information.
                </p>
                <p>
                  After successful submission of the Contact Form, the platform will send the login credentials to the user's registered email address. This email will contain the user's <strong>Username (email ID)</strong> and <strong>Password</strong>.
                </p>
                <p>
                  Once the email is received, the user can visit the official website of the platform and log in (Sign In) using the provided Username and Password. Upon successful login, the user's login access will be activated.
                </p>
                <p>
                  It is the responsibility of the user to ensure that the email address provided during registration is valid and active. The platform shall not be responsible for any failure in receiving login credentials due to incorrect, invalid, or incomplete email information provided by the user.
                </p>

                <h3>⚠️ Additional Terms and Conditions</h3>
                <p>
                  The user is solely responsible for maintaining the confidentiality of their login credentials.
                </p>
                <p>
                  The user must not share their Username or Password with any third party.
                </p>
                <p>
                  The platform reserves the right to modify, update, or change the login process or related terms and conditions at any time without prior notice, as deemed necessary.
                </p>
              </div>
            </section>

            {/* Governing Law */}
            <section className="terms-section">
              <h2 className="section-title">8. Governing Law</h2>
              <div className="section-content">
                <p>
                  These Terms shall be governed by and construed in accordance with the laws of India. Any disputes shall be resolved through binding arbitration in India.
                </p>
              </div>
            </section>

            {/* Agreement Checkbox */}
            <div className="agreement-section">
              <div className="checkbox-wrapper">
                <input
                  type="checkbox"
                  id="agree"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="checkbox-input"
                />
                <label htmlFor="agree" className="checkbox-label">
                  I Agree to the Loksetu Music Terms and Conditions. I acknowledge that I have read and accept all terms and policies outlined above.
                </label>
              </div>

              <button
                onClick={handleContinue}
                disabled={!agreed}
                className={`continue-button ${agreed ? 'enabled' : 'disabled'}`}
              >
                Continue
              </button>
            </div>

            {/* Copyright Notice */}
            <div className="copyright-notice">
              <p>Copyright © 2025 Loksetu Music. All Rights Reserved.</p>
            </div>
          </div>
        </div>

        <style>{`
          .terms-page {
            min-height: 100vh;
            background: rgb(28, 25, 38);
            padding: 5rem 2rem 4rem;
          }

          .terms-container {
            max-width: 1400px;
            margin: 0 auto;
          }

          .terms-header {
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

          .terms-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #D44CBB;
            margin-bottom: 0.75rem;
          }

          .terms-subtitle {
            font-size: 1rem;
            color: rgba(255, 255, 255, 0.6);
          }

          .terms-content-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1.5rem;
            padding: 2.5rem;
          }

          .terms-section {
            margin-bottom: 2.5rem;
            padding-bottom: 2.5rem;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }

          .terms-section:last-of-type {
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

          .section-content .highlight {
            font-weight: 600;
            color: white;
          }

          .agreement-section {
            margin-top: 2.5rem;
            padding-top: 2.5rem;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
          }

          .checkbox-wrapper {
            display: flex;
            align-items: flex-start;
            gap: 1rem;
            margin-bottom: 1.5rem;
          }

          .checkbox-input {
            width: 20px;
            height: 20px;
            min-width: 20px;
            margin-top: 2px;
            cursor: pointer;
            accent-color: #D44CBB;
          }

          .checkbox-label {
            font-size: 0.9375rem;
            color: rgba(255, 255, 255, 0.9);
            line-height: 1.6;
            cursor: pointer;
            user-select: none;
          }

          .continue-button {
            width: 100%;
            padding: 1rem 2rem;
            font-size: 1.125rem;
            font-weight: 700;
            border-radius: 0.75rem;
            border: none;
            cursor: pointer;
            transition: all 0.3s ease;
          }

          .continue-button.enabled {
            background: linear-gradient(135deg, #D44CBB 0%, #E91E63 100%);
            color: white;
            box-shadow: 0 4px 15px rgba(212, 76, 187, 0.4);
          }

          .continue-button.enabled:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(212, 76, 187, 0.6);
          }

          .continue-button.disabled {
            background: rgba(255, 255, 255, 0.1);
            color: rgba(255, 255, 255, 0.4);
            cursor: not-allowed;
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
            .terms-page {
              padding: 4rem 1rem 3rem;
            }

            .terms-title {
              font-size: 2rem;
            }

            .terms-content-card {
              padding: 1.5rem;
            }

            .section-title {
              font-size: 1.25rem;
            }

            .continue-button {
              font-size: 1rem;
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default TermsOfServicePage;
