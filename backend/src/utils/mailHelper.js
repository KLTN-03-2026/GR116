const nodemailer = require('nodemailer');
const { Setting } = require('../models');

/**
 * Sends an email if the system-wide email notification setting is enabled.
 * Since no specific SMTP config is provided in .env, it currently logs the action.
 * Infrastructure is ready to be hooked into a real SMTP provider.
 */
const sendEmail = async (to, subject, html) => {
  try {
    const settings = await Setting.findOne();
    if (settings && !settings.emailNotifications) {
      console.log('📧 Email notifications are globally disabled in admin settings.');
      return;
    }

    // In a real production environment, you would use env variables for security.
    // Example SMTP usage (commented out until USER provides provider details):
    /*
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"${settings?.siteName || 'FreelancerAI'}" <noreply@freelancerai.com>`,
      to,
      subject,
      html
    });
    */

    console.log(`📧 [EMAIL LOG] Sent to: ${to} | Subject: ${subject}`);
  } catch (error) {
    console.error('📧 Email Utility Error:', error);
  }
};

module.exports = { sendEmail };
