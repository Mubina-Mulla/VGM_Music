# Email Setup for Artist Credentials

## Option 1: Using EmailJS (Recommended - Free & Easy)

### Steps:

1. **Sign up at EmailJS**
   - Go to https://www.emailjs.com/
   - Create a free account (allows 200 emails/month)

2. **Create Email Service**
   - Go to Email Services
   - Add Email Service (Gmail, Outlook, etc.)
   - Connect your email account

3. **Create Email Template**
   - Go to Email Templates
   - Click "Create New Template"
   - Template ID: `template_artist_credentials`
   - Subject: `Your Loksetu Music Artist Account Credentials`
   - Content:
   ```
   Hi {{to_name}},

   Your artist account has been created successfully!

   Login Credentials:
   Email: {{artist_email}}
   Password: {{artist_password}}

   Login URL: {{login_url}}

   Please keep these credentials safe and change your password after first login.

   Best regards,
   Loksetu Music Team
   ```

4. **Get Your Public Key**
   - Go to Account > General
   - Copy your Public Key

5. **Update AdminDashboard.jsx**
   - Replace `'YOUR_EMAILJS_PUBLIC_KEY'` with your actual public key
   - Replace `'service_vgmmusic'` with your actual Service ID
   - Service ID is found in Email Services section

## Option 2: Using Backend API (More Secure)

If you want more control, create a backend API:

### Simple Node.js Backend with Nodemailer:

```javascript
// server.js
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com',
    pass: 'your-app-password' // Generate from Google Account settings
  }
});

app.post('/api/send-credentials', async (req, res) => {
  const { to_email, to_name, artist_email, artist_password, login_url } = req.body;

  const mailOptions = {
    from: 'Loksetu Music <your-email@gmail.com>',
    to: to_email,
    subject: 'Your Loksetu Music Artist Account Credentials',
    html: `
      <h2>Welcome to Loksetu Music, ${to_name}!</h2>
      <p>Your artist account has been created successfully.</p>
      <h3>Login Credentials:</h3>
      <p><strong>Email:</strong> ${artist_email}</p>
      <p><strong>Password:</strong> ${artist_password}</p>
      <p><strong>Login URL:</strong> <a href="${login_url}">${login_url}</a></p>
      <p>Please keep these credentials safe and consider changing your password after first login.</p>
      <p>Best regards,<br>Loksetu Music Team</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.listen(3001, () => {
  console.log('Email service running on port 3001');
});
```

Then update the fetch URL in AdminDashboard.jsx to:
```javascript
const response = await fetch('http://localhost:3001/api/send-credentials', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    to_email: successMessage.email,
    to_name: successMessage.name,
    artist_email: successMessage.email,
    artist_password: successMessage.password,
    login_url: window.location.origin + '/login'
  })
});
```

## Current Implementation

The current code uses EmailJS API. To make it work:

1. Go to https://www.emailjs.com/
2. Sign up for free account
3. Set up email service and template as described above
4. Update the code with your Service ID and Public Key

The "Send to Email" button will appear in the success modal when you create an artist account.
