import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { database } from '../../../firebase';
import { ref, set, serverTimestamp } from 'firebase/database';
import Navbar from '../../components/Navbar';

const ContactPage = ({ embedded = false }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [showNotification, setShowNotification] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitStatus(null);
    setShowNotification(false); // Hide any previous notification

    try {
      const sanitizedEmail = formData.email.replace(/\./g, '_');
      const messageRef = ref(database, `inquiryCall/${sanitizedEmail}`);
      await set(messageRef, {
        ...formData,
        createdAt: serverTimestamp(),
      });

      setSubmitStatus('success');
      setShowNotification(true);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });

      // Auto-hide notification after 5 seconds
      setTimeout(() => {
        setShowNotification(false);
      }, 5000);
    } catch (error) {
      console.error('Error saving message:', error);
      setSubmitStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {!embedded && <Navbar />}

      {/* Success Notification */}
      {showNotification && (
        <div className="success-notification">
          <div className="notification-content">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
            <div>
              <h4>Message Sent Successfully!</h4>
              <p>Thank you for contacting us. We'll get back to you soon.</p>
            </div>
            <button
              onClick={() => setShowNotification(false)}
              className="notification-close"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="contact-page">
        {/* Hero Section */}
        <div className="contact-hero">
          <div className="container">
            <h1 className="contact-title">Contact Us</h1>
            <p className="contact-subtitle">
              Get in touch with us for your music distribution needs
            </p>
          </div>
        </div>

        {/* Main Content */}
        <div className="container">
          <div className="contact-content">
            {/* Contact Form */}
            <div className="contact-form-card">
              <h2 className="card-title">Send a Message</h2>

              <form onSubmit={handleSubmit} className="contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="subject">Subject</label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      placeholder="Enter subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group full-width">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Enter your message (minimum 10 characters)"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  ></textarea>
                </div>

                {submitStatus === 'error' && (
                  <p className="error-message">Something went wrong. Please try again.</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="submit-button"
                >
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  <Send size={20} />
                </button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="contact-info-card">
              <h2 className="card-title">Get in Touch</h2>

              <div className="contact-info-list">
                <div className="info-item">
                  <div className="info-icon">
                    <MapPin size={24} />
                  </div>
                  <div className="info-content">
                    <h3>Address</h3>
                    <p>
                      123 Music Street,<br />
                      Distribution City, MC 12345
                    </p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">
                    <Phone size={24} />
                  </div>
                  <div className="info-content">
                    <h3>Phone</h3>
                    <p>+91 98765 43210</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">
                    <Mail size={24} />
                  </div>
                  <div className="info-content">
                    <h3>Email</h3>
                    <p>info@vgmmusic.com</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">
                    <Clock size={24} />
                  </div>
                  <div className="info-content">
                    <h3>Business Hours</h3>
                    <p>
                      Mon - Fri: 9:00 AM - 6:00 PM<br />
                      Sat: 10:00 AM - 4:00 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          .success-notification {
            position: fixed;
            top: 6rem;
            right: 2rem;
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
          }

          @keyframes slideInRight {
            from {
              transform: translateX(100%);
              opacity: 0;
            }
            to {
              transform: translateX(0);
              opacity: 1;
            }
          }

          .notification-content {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            padding: 1.25rem 1.5rem;
            border-radius: 0.75rem;
            box-shadow: 0 10px 40px rgba(16, 185, 129, 0.4);
            display: flex;
            align-items: flex-start;
            gap: 1rem;
            min-width: 350px;
            max-width: 400px;
          }

          .notification-content svg {
            flex-shrink: 0;
            margin-top: 0.25rem;
          }

          .notification-content h4 {
            margin: 0 0 0.25rem 0;
            font-size: 1rem;
            font-weight: 600;
          }

          .notification-content p {
            margin: 0;
            font-size: 0.875rem;
            opacity: 0.95;
          }

          .notification-close {
            background: none;
            border: none;
            color: white;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0;
            width: 24px;
            height: 24px;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-left: auto;
            opacity: 0.8;
            transition: opacity 0.2s;
          }

          .notification-close:hover {
            opacity: 1;
          }

          .contact-page {
            min-height: 100vh;
            background: rgb(26, 26, 42);
            padding-bottom: 4rem;
          }

          .contact-hero {
            padding: 5rem 2rem 3rem;
            text-align: center;
          }

          .contact-title {
            font-size: 3rem;
            font-weight: 800;
            margin-bottom: 1rem;
            background: linear-gradient(135deg, #fff 0%, #E0E0E0 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }

          .contact-subtitle {
            font-size: 1.125rem;
            color: rgba(255, 255, 255, 0.7);
            max-width: 600px;
            margin: 0 auto;
          }

          .container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 0 2rem;
          }

          .contact-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
            margin-top: 2rem;
          }

          .contact-form-card,
          .contact-info-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 1.5rem;
            padding: 2.5rem;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          }

          .contact-form-card {
            background: linear-gradient(135deg, rgba(88, 54, 93, 0.9) 0%, rgba(88, 54, 93, 0.8) 100%);
          }

          .contact-info-card {
            background: linear-gradient(135deg, rgba(47, 51, 79, 0.9) 0%, rgba(47, 51, 79, 0.85) 100%);
          }

          .card-title {
            font-size: 1.75rem;
            font-weight: 700;
            color: white;
            margin-bottom: 2rem;
          }

          .contact-form {
            display: flex;
            flex-direction: column;
            gap: 1.5rem;
          }

          .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
          }

          .form-group {
            display: flex;
            flex-direction: column;
            gap: 0.5rem;
          }

          .form-group.full-width {
            grid-column: 1 / -1;
          }

          .form-group label {
            font-size: 0.875rem;
            font-weight: 500;
            color: rgba(255, 255, 255, 0.9);
          }

          .form-group input,
          .form-group textarea {
            background: rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 0.75rem;
            padding: 0.875rem 1rem;
            color: white;
            font-size: 0.9375rem;
            transition: all 0.3s ease;
          }

          .form-group input::placeholder,
          .form-group textarea::placeholder {
            color: rgba(255, 255, 255, 0.4);
          }

          .form-group input:focus,
          .form-group textarea:focus {
            outline: none;
            border-color: rgba(212, 76, 187, 0.5);
            background: rgba(0, 0, 0, 0.4);
            box-shadow: 0 0 0 3px rgba(212, 76, 187, 0.1);
          }

          .form-group textarea {
            min-height: 150px;
            resize: vertical;
            font-family: inherit;
          }

          .error-message {
            color: #ff6b6b;
            font-size: 0.875rem;
            margin-top: -0.5rem;
          }

          .submit-button {
            background: linear-gradient(135deg, #D44CBB 0%, #E91E63 100%);
            color: white;
            border: none;
            border-radius: 0.75rem;
            padding: 1rem 2rem;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.75rem;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(212, 76, 187, 0.4);
          }

          .submit-button:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(212, 76, 187, 0.6);
          }

          .submit-button:active:not(:disabled) {
            transform: translateY(0);
          }

          .submit-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .contact-info-list {
            display: flex;
            flex-direction: column;
            gap: 2rem;
          }

          .info-item {
            display: flex;
            gap: 1.25rem;
            align-items: flex-start;
          }

          .info-icon {
            width: 48px;
            height: 48px;
            border-radius: 0.75rem;
            background: linear-gradient(135deg, #D44CBB 0%, #A855F7 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            box-shadow: 0 4px 15px rgba(212, 76, 187, 0.3);
          }

          .info-icon svg {
            color: white;
          }

          .info-content h3 {
            font-size: 1.125rem;
            font-weight: 600;
            color: white;
            margin-bottom: 0.5rem;
          }

          .info-content p {
            font-size: 0.9375rem;
            color: rgba(255, 255, 255, 0.7);
            line-height: 1.6;
          }

          @media (max-width: 1024px) {
            .contact-content {
              grid-template-columns: 1fr;
            }

            .contact-form-card,
            .contact-info-card {
              padding: 2rem;
            }
          }

          @media (max-width: 768px) {
            .contact-hero {
              padding: 4rem 1.5rem 2rem;
            }

            .contact-title {
              font-size: 2rem;
            }

            .contact-subtitle {
              font-size: 1rem;
            }

            .form-row {
              grid-template-columns: 1fr;
            }

            .contact-form-card,
            .contact-info-card {
              padding: 1.5rem;
            }

            .card-title {
              font-size: 1.5rem;
            }

            .container {
              padding: 0 1rem;
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default ContactPage;
