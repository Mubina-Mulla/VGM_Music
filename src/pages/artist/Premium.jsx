import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { Crown, Check, X, Plus } from 'lucide-react';
import { database } from '../../firebase';
import { ref, push, set } from 'firebase/database';

const Premium = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Razorpay payment handler
  const handlePayment = (planName, amount) => {
    const options = {
      key: 'rzp_live_S1KSSUqjfKi5po', // Razorpay Live Key ID
      amount: amount * 100, // Amount in paise (multiply by 100)
      currency: 'INR',
      name: 'LokSetu Music Platform',
      description: `${planName} Subscription`,
      image: '/logo.png', // Add your logo here
      handler: async function (response) {
        // Payment successful - Save to Firebase
        try {
          const paymentData = {
            userName: user?.name || 'Unknown',
            userEmail: user?.email || '',
            userUid: user?.uid || '',
            paymentId: response.razorpay_payment_id,
            orderId: response.razorpay_order_id || '',
            signature: response.razorpay_signature || '',
            method: 'Razorpay',
            status: 'Success',
            amount: amount,
            currency: 'INR',
            plan: planName,
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('en-IN'),
            time: new Date().toLocaleTimeString('en-IN')
          };

          // Save to Firebase Realtime Database
          const paymentsRef = ref(database, 'razorpayPayments');
          const newPaymentRef = push(paymentsRef);
          await set(newPaymentRef, paymentData);

          alert(`Payment Successful! Payment ID: ${response.razorpay_payment_id}`);
          console.log('Payment saved to Firebase:', paymentData);
        } catch (error) {
          console.error('Error saving payment to Firebase:', error);
          alert('Payment successful but failed to save details. Please contact support.');
        }
      },
      prefill: {
        name: user?.name || '',
        email: user?.email || '',
        contact: user?.phone || ''
      },
      notes: {
        plan: planName,
        artistId: user?.uid
      },
      theme: {
        color: '#7C4DFF'
      },
      modal: {
        ondismiss: function () {
          console.log('Payment cancelled by user');
        }
      }
    };

    if (window.Razorpay) {
      const rzp = new window.Razorpay(options);
      rzp.open();
    } else {
      alert('Razorpay SDK not loaded. Please try again.');
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar role="artist" />

      <main className="dashboard-main">
        <div className="dashboard-header">
          <div>
            <h1>Premium Plans</h1>
            <p className="text-secondary">Choose the perfect plan for your music journey</p>
          </div>
        </div>

        {/* Pricing Section */}
        <section className="pricing-section">
          <div className="section-header-center">
            <h2 className="section-title-premium">Choose Your Plan</h2>
            <p className="section-description-premium">
              Professional music distribution plans designed for every stage of your music journey
            </p>
          </div>

          <div className="pricing-grid">
            {/* Basic Plan */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="plan-name">BASIC PLAN</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">999</span>
                  <span className="price-period">One Time</span>
                </div>
                <p className="plan-tagline">Best for New & Independent Artists</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>All Major Music Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Limited Music Releases</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Single Artist</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Standard Distribution</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Schedule Release</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Revenue Share: 60% Artist</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Approval within 24 Hours</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>No Extra / Hidden Charges</span>
                  </li>
                  <li className="feature-item addon">
                    <span className="feature-icon"><Plus size={16} /></span>
                    <span>YouTube Content ID (Add-on)</span>
                  </li>
                  <li className="feature-item addon">
                    <span className="feature-icon"><Plus size={16} /></span>
                    <span>Callertune Facility (Add-on)</span>
                  </li>
                </ul>
              </div>

              <div className="pricing-card-footer">
                <button
                  onClick={() => handlePayment('BASIC PLAN', 999)}
                  className="btn-plan btn-plan-primary">
                  Get Started
                </button>
              </div>
            </div>

            {/* Standard Plan */}
            <div className="pricing-card featured">
              <div className="featured-badge">MOST POPULAR</div>
              <div className="pricing-card-header">
                <h3 className="plan-name">STANDARD PLAN</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">4,999</span>
                  <span className="price-period">Lifetime</span>
                </div>
                <p className="plan-tagline">Best for Growing & Professional Artists</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>All Major Music Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Unlimited Releases</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Unlimited Artists</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>1 Custom Label</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Customized Callertune Facility</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Schedule Release</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Lifetime 80% Revenue Share</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>YouTube Content ID</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Approval within 24 Hours</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>No Extra / Hidden Charges</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Lifetime Song Availability</span>
                  </li>
                  <li className="feature-item addon">
                    <span className="feature-icon"><Plus size={16} /></span>
                    <span>Official Artist Channel (Add-on)</span>
                  </li>
                </ul>
              </div>

              <div className="pricing-card-footer">
                <button
                  onClick={() => handlePayment('STANDARD PLAN', 4999)}
                  className="btn-plan btn-plan-featured">
                  Get Started
                </button>
              </div>
            </div>

            {/* Premium/White Label Plan */}
            <div className="pricing-card">
              <div className="pricing-card-header">
                <h3 className="plan-name">PREMIUM / WHITE LABEL</h3>
                <div className="plan-price">
                  <span className="price-currency">₹</span>
                  <span className="price-amount">9,999</span>
                  <span className="price-period">Yearly</span>
                </div>
                <p className="plan-tagline">Best for Music Labels & Startups</p>
              </div>

              <div className="pricing-card-body">
                <ul className="features-list">
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>All Major Platforms</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Unlimited Artists & Releases</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>White Label Distribution (Your Brand)</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Artist Dashboard + Admin Panel</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Customized Callertune Facility</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Priority Approval</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Revenue Sharing Control</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Content ID & Copyright Protection</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Illegal Content Takedown</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>No Extra / Hidden Charges</span>
                  </li>
                  <li className="feature-item included">
                    <span className="feature-icon"><Check size={16} /></span>
                    <span>Dedicated Support</span>
                  </li>
                </ul>
              </div>

              <div className="pricing-card-footer">
                <button
                  onClick={() => handlePayment('PREMIUM / WHITE LABEL', 9999)}
                  className="btn-plan btn-plan-primary">
                  Get Started
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <style>{`
        .dashboard-layout {
          display: flex;
          min-height: 100vh;
        }

        .dashboard-main {
          flex: 1;
          margin-left: 280px;
          padding: var(--space-2xl);
        }

        .dashboard-header {
          margin-bottom: var(--space-2xl);
        }

        .dashboard-header h1 {
          margin-bottom: var(--space-xs);
        }

        /* Pricing Section */
        .pricing-section {
          padding: 3rem 0;
          position: relative;
          overflow: hidden;
        }

        .section-header-center {
          text-align: center;
          margin-bottom: 3rem;
          position: relative;
          z-index: 1;
        }

        .section-title-premium {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1rem;
          letter-spacing: -0.02em;
        }

        .section-description-premium {
          font-size: 1.125rem;
          color: #9ca3af;
          max-width: 600px;
          margin: 0 auto;
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          max-width: 1400px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        @media (min-width: 768px) and (max-width: 1200px) {
          .pricing-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .pricing-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 1.5rem;
          padding: 2rem;
          transition: all 0.3s ease;
          position: relative;
          backdrop-filter: blur(10px);
          display: flex;
          flex-direction: column;
        }

        .pricing-card:hover {
          transform: translateY(-8px);
          border-color: rgba(124, 77, 255, 0.5);
          box-shadow: 0 20px 40px rgba(124, 77, 255, 0.2);
        }

        .pricing-card.featured {
          background: linear-gradient(135deg, rgba(124, 77, 255, 0.1) 0%, rgba(212, 76, 187, 0.1) 100%);
          border: 2px solid #7C4DFF;
        }

        .pricing-card.featured:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px rgba(124, 77, 255, 0.3);
        }

        .featured-badge {
          position: absolute;
          top: -15px;
          left: 50%;
          transform: translateX(-50%);
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          color: white;
          padding: 0.5rem 1.5rem;
          border-radius: 2rem;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.5px;
          box-shadow: 0 4px 12px rgba(124, 77, 255, 0.4);
        }

        .pricing-card-header {
          text-align: center;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          margin-bottom: 1.5rem;
        }

        .plan-name {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--color-text-primary);
          margin-bottom: 1rem;
          letter-spacing: 0.5px;
        }

        .plan-price {
          display: flex;
          align-items: baseline;
          justify-content: center;
          margin: 1rem 0;
        }

        .price-currency {
          font-size: 1.5rem;
          font-weight: 600;
          color: #7C4DFF;
          margin-right: 0.25rem;
        }

        .price-amount {
          font-size: 3rem;
          font-weight: 800;
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          line-height: 1;
        }

        .price-period {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-left: 0.5rem;
          font-weight: 500;
        }

        .plan-tagline {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-top: 0.5rem;
        }

        .pricing-card-body {
          flex: 1;
          margin-bottom: 1.5rem;
        }

        .features-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .feature-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.75rem 0;
          font-size: 0.9375rem;
          line-height: 1.5;
        }

        .feature-icon {
          flex-shrink: 0;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .feature-item.included .feature-icon {
          color: #4ADE80;
        }

        .feature-item.disabled {
          opacity: 0.5;
        }

        .feature-item.disabled .feature-icon {
          color: #EF4444;
        }

        .feature-item.pending .feature-icon {
          color: #FBBF24;
        }

        .feature-item.addon .feature-icon {
          color: #60A5FA;
        }

        .plan-note {
          margin-top: 1rem;
          padding: 0.75rem;
          background: rgba(124, 77, 255, 0.1);
          border-radius: 0.5rem;
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          border-left: 3px solid #7C4DFF;
        }

        .pricing-card-footer {
          padding-top: 1rem;
        }

        .btn-plan {
          width: 100%;
          padding: 1rem 2rem;
          font-size: 1rem;
          font-weight: 600;
          border-radius: 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.05);
          color: var(--color-text-primary);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-plan:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
        }

        .btn-plan-primary {
          background: linear-gradient(135deg, #7C4DFF 0%, #D44CBB 100%);
          border: none;
          color: white;
        }

        .btn-plan-primary:hover {
          background: linear-gradient(135deg, #6B3FEF 0%, #C33BAA 100%);
          box-shadow: 0 8px 24px rgba(124, 77, 255, 0.4);
        }

        .btn-plan-featured {
          background: linear-gradient(135deg, #D44CBB 0%, #7C4DFF 100%);
          border: none;
          color: white;
          box-shadow: 0 4px 16px rgba(124, 77, 255, 0.3);
        }

        .btn-plan-featured:hover {
          background: linear-gradient(135deg, #C33BAA 0%, #6B3FEF 100%);
          box-shadow: 0 8px 28px rgba(124, 77, 255, 0.5);
        }

        @media (max-width: 1200px) {
          .pricing-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .dashboard-main {
            margin-left: 0;
            padding: var(--space-lg);
          }

          .pricing-grid {
            grid-template-columns: 1fr;
          }

          .section-title-premium {
            font-size: 2rem;
          }

          .price-amount {
            font-size: 2.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Premium;
