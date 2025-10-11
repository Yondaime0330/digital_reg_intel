import nodemailer from 'nodemailer';

export async function sendEmailViaSMTP({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false, // Use STARTTLS
    auth: {
      user: process.env.ALERT_EMAIL, // Your Outlook email
      pass: process.env.ALERT_PASS, // App password or email password
    },
    tls: {
      rejectUnauthorized: false, // Optional, only if facing TLS issues
      ciphers: 'SSLv3',
    },
    connectionTimeout: 30000, // Increased from 10s to 30s
    greetingTimeout: 30000, // Time to wait for server greeting
    socketTimeout: 30000, // Socket timeout
    logger: true,
    debug: true,
    // Add retry mechanism
    pool: true,
    maxConnections: 1,
    maxMessages: 3,
    rateDelta: 20000,
    rateLimit: 5,
  });

  try {
    await transporter.sendMail({
      from: `RegIntel Alerts <${process.env.ALERT_EMAIL}>`,
      to,
      subject,
      text: text || '',
      html,
    });
  } catch (error) {
    console.error('[EMAIL ERROR ❌]', error);
    throw error;
  } finally {
    transporter.close();
  }
}

export async function sendPasswordResetEmail(email: string, newPassword: string) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Password Reset</h2>
      <p>Your password has been reset by an administrator.</p>
      <p>Your new password is: <strong>${newPassword}</strong></p>
      <p>Please log in and change this password immediately.</p>
      <p>If you didn't request this change, please contact support immediately.</p>
    </div>
  `;

  return sendEmailViaSMTP({
    to: email,
    subject: 'Your Password Has Been Reset - DigitalRegIntel',
    html,
  });
}
