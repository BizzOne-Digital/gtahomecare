const nodemailer = require('nodemailer');
const logger = require('./logger');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    logger.error('Email not sent: GMAIL_USER or GMAIL_APP_PASSWORD missing in .env');
    return null;
  }
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
  return transporter;
}

async function sendMail({ subject, html, to }) {
  try {
    const t = getTransporter();
    if (!t) return;
    const recipient = to || process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL;
    if (!recipient) {
      logger.error('Email not sent: no recipient configured (NOTIFY_EMAIL / ADMIN_EMAIL missing)');
      return;
    }
    await t.sendMail({
      from: `"GTA Homecare Services" <${process.env.GMAIL_USER}>`,
      to: recipient,
      subject,
      html,
    });
    logger.info(`Email sent: "${subject}" to ${recipient}`);
  } catch (err) {
    logger.error(`Failed to send email: "${subject}"`, err);
  }
}

module.exports = { sendMail };
