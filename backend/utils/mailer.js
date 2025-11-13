// const nodemailer = require('nodemailer');

// let cachedTransporter = null;

// function createTransporter() {
//   const {
//     SMTP_HOST,
//     SMTP_PORT,
//     SMTP_USER,
//     SMTP_PASS,
//     SMTP_SECURE,
//     MAIL_FROM,
//   } = process.env;

//   if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !MAIL_FROM) {
//     throw new Error('SMTP configuration is incomplete. Please set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and MAIL_FROM environment variables.');
//   }

//   const transporter = nodemailer.createTransport({
//     host: SMTP_HOST,
//     port: Number(SMTP_PORT),
//     secure: SMTP_SECURE === 'true', // true for 465, false for others
//     auth: {
//       user: SMTP_USER,
//       pass: SMTP_PASS,
//     },
//   });

//   cachedTransporter = transporter;
//   return transporter;
// }

// function getTransporter() {
//   if (cachedTransporter) {
//     return cachedTransporter;
//   }
//   return createTransporter();
// }

// async function sendPasswordResetEmail(to, resetLink) {
//   const transporter = getTransporter();

//   const mailOptions = {
//     from: process.env.MAIL_FROM,
//     to,
//     subject: 'Reset your Aivio password',
//     html: `
//       <p>Hello,</p>
//       <p>We received a request to reset the password for your Aivio account. Click the link below to set a new password:</p>
//       <p><a href="${resetLink}">${resetLink}</a></p>
//       <p>This link will expire in 30 minutes. If you did not request a password reset, please ignore this email.</p>
//       <p>Best regards,<br/>The Aivio Team</p>
//     `,
//   };

//   await transporter.sendMail(mailOptions);
// }

// module.exports = {
//   sendPasswordResetEmail,
// };

