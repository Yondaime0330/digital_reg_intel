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

export async function sendPasswordResetLinkEmail(email: string, resetToken: string, username?: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_APP_URL || 'https://digitalregintel.com';
  const resetUrl = `${baseUrl}/auth/reset-password?token=${resetToken}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 24px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.05); padding: 30px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #1e293b; margin: 0;">DigitalRegIntel</h1>
        </div>
        <h2 style="color: #1e293b; font-weight: 600; margin-top: 0;">Reset Your Password</h2>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">
          ${username ? `Hi ${username},` : 'Hi there,'}
        </p>
        <p style="color: #334155; font-size: 15px; line-height: 1.6;">
          We received a request to reset your password for your <strong>DigitalRegIntel</strong> account. Click the button below to reset your password:
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="display: inline-block; padding: 12px 24px; background-color: #2A5BD7; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
            Reset Password
          </a>
        </div>
        <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
          Or copy and paste this link into your browser:
        </p>
        <p style="color: #0ea5e9; font-size: 12px; word-break: break-all; background: #f1f5f9; padding: 10px; border-radius: 4px;">
          ${resetUrl}
        </p>
        <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
          This link will expire in <strong>1 hour</strong>. If you didn't request a password reset, please ignore this email or contact us at
          <a href="mailto:support@digitalregintel.com" style="color: #0ea5e9; text-decoration: none;">support@digitalregintel.com</a> if you have concerns.
        </p>
        <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
          <p style="color: #94a3b8; font-size: 13px; margin: 0;">
            © ${new Date().getFullYear()} DigitalRegIntel. All rights reserved.
          </p>
          <p style="margin-top: 8px; margin-bottom: 0;">
            <a href="https://x.com/RegIntelX" target="_blank" style="color: #0ea5e9; font-size: 13px; text-decoration: none;">
              Follow us on X (formerly Twitter)
            </a>
          </p>
        </div>
      </div>
    </div>
  `;

  return sendEmailViaSMTP({
    to: email,
    subject: 'Reset Your Password - DigitalRegIntel',
    html,
  });
}