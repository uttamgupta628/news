// src/utils/sendgrid.ts
import sgMail from '@sendgrid/mail';

// Validate required environment variables
if (!process.env.SENDGRID_API_KEY) {
  throw new Error('SENDGRID_API_KEY is not defined in environment variables');
}

if (!process.env.SENDGRID_FROM_EMAIL) {
  throw new Error('SENDGRID_FROM_EMAIL is not defined in environment variables');
}

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL;
const FROM_NAME  = process.env.SENDGRID_FROM_NAME || 'Layman';

/* ---------------------------------------------------------- */
/*  OTP email                                                  */
/* ---------------------------------------------------------- */
export const sendOTPEmail = async (
  toEmail: string,
  otp: string
): Promise<void> => {
  const msg = {
    to: toEmail,
    from: { email: FROM_EMAIL, name: FROM_NAME },
    subject: 'Your Layman Password Reset Code',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Segoe UI', Arial, sans-serif;
              background: #f4f0e8;
              padding: 40px 16px;
              color: #333;
            }
            .wrapper {
              max-width: 480px;
              margin: 0 auto;
              background: #fff;
              border-radius: 24px;
              overflow: hidden;
              box-shadow: 0 8px 32px rgba(0,0,0,0.08);
            }
            .header {
              background: linear-gradient(135deg, #D97842, #C2642C);
              padding: 36px 24px 28px;
              text-align: center;
            }
            .header .icon {
              font-size: 40px;
              margin-bottom: 12px;
            }
            .header h1 {
              color: #fff;
              font-size: 22px;
              font-weight: 700;
            }
            .body {
              padding: 32px 28px;
              text-align: center;
            }
            .body p {
              font-size: 15px;
              line-height: 1.6;
              color: #555;
              margin-bottom: 24px;
            }
            .otp-box {
              background: #fef3ec;
              border: 2px dashed #D97842;
              border-radius: 16px;
              padding: 20px;
              margin: 0 auto 24px;
              max-width: 240px;
            }
            .otp-box .label {
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #D97842;
              font-weight: 700;
              margin-bottom: 6px;
            }
            .otp-box .code {
              font-size: 36px;
              font-weight: 900;
              letter-spacing: 8px;
              color: #C2642C;
            }
            .expiry {
              font-size: 13px;
              color: #999;
            }
            .expiry strong { color: #D97842; }
            .footer {
              border-top: 1px solid #eee;
              padding: 20px 28px;
              text-align: center;
            }
            .footer p {
              font-size: 12px;
              color: #aaa;
              line-height: 1.6;
            }
          </style>
        </head>
        <body>
          <div class="wrapper">
            <div class="header">
              <div class="icon">🔐</div>
              <h1>Password Reset</h1>
            </div>
            <div class="body">
              <p>You requested to reset your password.<br/>Use the code below to proceed.</p>
              <div class="otp-box">
                <div class="label">Your OTP Code</div>
                <div class="code">${otp}</div>
              </div>
              <p class="expiry">This code expires in <strong>10 minutes</strong>.</p>
              <p style="font-size:13px; color:#999;">
                If you didn't request a password reset, please ignore this email<br/>or contact support if you have questions.
              </p>
            </div>
            <div class="footer">
              <p>© 2026 Layman App. All rights reserved.<br/>
                 123 News Street, City, State 12345</p>
            </div>
          </div>
        </body>
      </html>
    `,
  };

  await sgMail.send(msg);
};