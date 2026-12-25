# EmailJS Setup Guide for Contact Form

## Overview
Your contact form is now set up to use EmailJS, which allows you to send emails directly from your website without needing a backend server. When someone fills out the form and clicks "Send Message", it will send an email to alaaesseily74@gmail.com.

## Step-by-Step Setup

### 1. Create EmailJS Account
1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

### 2. Add Email Service
1. In your EmailJS dashboard, go to "Email Services"
2. Click "Add New Service"
3. Choose "Gmail" (or your preferred email provider)
4. Connect your Gmail account (alaaesseily74@gmail.com)
5. Note down the **Service ID** (you'll need this later)

### 3. Create Email Template
1. Go to "Email Templates" in your dashboard
2. Click "Create New Template"
3. Use this template content:

**Subject:**
```
New Contact Form Message from {{user_name}}
```

**Email Body:**
```
Hello Alaa,

You have received a new message from your portfolio website:

Name: {{user_name}}
Email: {{user_email}}
Subject: {{subject}}

Message:
{{message}}

---
This message was sent from your portfolio contact form.
```

4. Save the template and note down the **Template ID**

### 4. Update Your HTML File
Replace the placeholder values in your `index.html` file:

**Find this line:**
```javascript
emailjs.init("YOUR_PUBLIC_KEY");
```
**Replace with:**
```javascript
emailjs.init("YOUR_ACTUAL_PUBLIC_KEY");
```

**Find this line:**
```javascript
emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', formData)
```
**Replace with:**
```javascript
emailjs.send('YOUR_ACTUAL_SERVICE_ID', 'YOUR_ACTUAL_TEMPLATE_ID', formData)
```

### 5. Get Your Public Key
1. In your EmailJS dashboard, go to "Account" → "API Keys"
2. Copy your **Public Key**
3. Replace `YOUR_ACTUAL_PUBLIC_KEY` in the code

## Final Configuration Example
After setup, your code should look like this:

```javascript
// Initialize EmailJS
(function() {
    emailjs.init("abc123def456ghi789"); // Your actual public key
})();

// In the emailjs.send function:
emailjs.send('service_abc123', 'template_xyz789', formData)
```

## Testing
1. Open your website
2. Go to the Contact section
3. Fill out the form with test data
4. Click "Send Message"
5. Check your email (alaaesseily74@gmail.com) for the test message

## Troubleshooting
- **Form not sending**: Check browser console for errors
- **Email not received**: Verify your EmailJS service is connected
- **Template issues**: Ensure template variables match the form data

## Security Notes
- Your public key is safe to expose in frontend code
- EmailJS handles the email sending securely
- No sensitive credentials are stored in your code

## Support
If you encounter issues:
1. Check EmailJS documentation
2. Verify all IDs are correct
3. Test with EmailJS dashboard tools
4. Check browser console for error messages

## Cost
- EmailJS free tier: 200 emails/month
- Paid plans available for higher volume
- No setup or monthly fees for basic usage
