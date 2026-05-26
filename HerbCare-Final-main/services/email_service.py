# ============================================================
# services/email_service.py — OTP SMTP Email Service
# ============================================================

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from loguru import logger
from config import settings

def send_otp_email(to_email: str, full_name: str, otp: str) -> bool:
    """
    Sends an OTP verification email to the user.
    If SMTP credentials are not configured or if sending fails,
    logs the OTP to the console so the user can easily proceed with testing.
    """
    # 1. Fallback / Dev Mode Check
    if not settings.smtp_username or not settings.smtp_password or "@gmail.com" not in settings.smtp_username:
        logger.warning("=" * 60)
        logger.warning("📧 DEVELOPER MODE / DEMO OTP ACTIVATED")
        logger.warning(f"OTP for User '{full_name}' ({to_email}) is: {otp}")
        logger.warning("To enable actual emails, configure SMTP_USERNAME and SMTP_PASSWORD (Gmail App Password) in your .env file.")
        logger.warning("=" * 60)
        return True

    # 2. Construct Email
    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"🌿 HerbCare — Verify Your Account (OTP: {otp})"
    msg["From"] = f"HerbCare AI <{settings.smtp_username}>"
    msg["To"] = to_email

    # HTML Email Template
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            .email-container {{
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                max-width: 600px;
                margin: 0 auto;
                background-color: #0f172a;
                color: #e2e8f0;
                padding: 30px;
                border-radius: 12px;
                border: 1px solid #1e293b;
            }}
            .logo {{
                color: #10b981;
                font-size: 28px;
                font-weight: bold;
                text-align: center;
                margin-bottom: 20px;
            }}
            .header {{
                font-size: 22px;
                font-weight: 600;
                text-align: center;
                margin-bottom: 20px;
                color: #ffffff;
            }}
            .content {{
                font-size: 16px;
                line-height: 1.6;
                margin-bottom: 30px;
                color: #94a3b8;
            }}
            .otp-box {{
                background-color: #1e293b;
                border: 2px dashed #10b981;
                color: #10b981;
                font-size: 32px;
                font-weight: bold;
                letter-spacing: 6px;
                text-align: center;
                padding: 15px;
                border-radius: 8px;
                margin: 20px 0;
            }}
            .footer {{
                font-size: 12px;
                text-align: center;
                color: #64748b;
                margin-top: 40px;
                border-top: 1px solid #1e293b;
                padding-top: 20px;
            }}
        </style>
    </head>
    <body>
        <div class="email-container">
            <div class="logo">🌿 HerbCare</div>
            <div class="header">Verify Your Email Address</div>
            <div class="content">
                <p>Hello <strong>{full_name}</strong>,</p>
                <p>Thank you for signing up with HerbCare! To activate your account and start diagnosing plant diseases, please enter the following 6-digit verification code:</p>
                <div class="otp-box">{otp}</div>
                <p>This verification code is valid for <strong>10 minutes</strong>. If you did not request this code, you can safely ignore this email.</p>
            </div>
            <div class="footer">
                <p>This is an automated message from the HerbCare System.</p>
                <p>© 2026 HerbCare. All rights reserved.</p>
            </div>
        </div>
    </body>
    </html>
    """

    # Plain text alternative
    text_content = f"Hello {full_name},\n\nThank you for signing up with HerbCare! Your 6-digit account verification code is: {otp}\n\nThis code will expire in 10 minutes.\n\nBest,\nThe HerbCare Team"

    msg.attach(MIMEText(text_content, "plain"))
    msg.attach(MIMEText(html_content, "html"))

    # 3. SMTP Client Send
    try:
        server = smtplib.SMTP(settings.smtp_host, settings.smtp_port)
        server.starttls()
        server.login(settings.smtp_username, settings.smtp_password)
        server.sendmail(settings.smtp_username, to_email, msg.as_string())
        server.close()
        logger.info(f"📬 Verification OTP email successfully sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"❌ Failed to send SMTP email to {to_email}: {e}")
        logger.warning(f"👉 Fallback Dev Code is: {otp}")
        return False
