import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService implements OnModuleInit {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;
  private fromAddress = '';

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const user = this.configService.get<string>('gmail.user');
    const pass = this.configService.get<string>('gmail.appPassword');

    if (!user || !pass) {
      this.logger.warn('GMAIL_USER / GMAIL_APP_PASSWORD not set — emails will be logged, not sent.');
      return;
    }

    this.fromAddress = user;
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });

    this.transporter.verify((err) => {
      if (err) this.logger.error(`Gmail SMTP connection failed: ${err.message}`);
      else this.logger.log(`Gmail SMTP connected as ${user}`);
    });
  }

  get isConfigured() {
    return this.transporter !== null;
  }

  async sendPasswordResetEmail(to: string, resetUrl: string) {
    const subject = 'Reset your RoomRent Nepal password';
    const html = `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #4C1D95;">Reset your password</h2>
        <p>We received a request to reset the password for your RoomRent Nepal account.</p>
        <p><a href="${resetUrl}" style="display:inline-block;background:#7C3AED;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">Reset Password</a></p>
        <p>Or copy this link: <br/><span style="color:#6B7280;font-size:13px;">${resetUrl}</span></p>
        <p style="color:#9CA3AF;font-size:12px;">This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
      </div>
    `;

    if (!this.transporter) {
      this.logger.warn(`Email not configured — would have sent to ${to}: ${resetUrl}`);
      return false;
    }

    try {
      await this.transporter.sendMail({ from: `RoomRent Nepal <${this.fromAddress}>`, to, subject, html });
      this.logger.log(`Password reset email sent to ${to}`);
      return true;
    } catch (err) {
      this.logger.error(`Failed to send password reset email to ${to}: ${(err as Error).message}`);
      return false;
    }
  }
}
