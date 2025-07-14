import nodemailer from 'nodemailer';

// Create reusable transporter using SendGrid SMTP
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.sendgrid.net',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || 'apikey',
    pass: process.env.SMTP_PASS || process.env.SENDGRID_API_KEY || '',
  },
});

interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

/**
 * Send email using SendGrid
 * 
 * This service is for user communications like welcome emails,
 * notifications, etc. Authentication emails are handled by Supabase.
 */
export async function sendEmail({ to, subject, html, text, from }: EmailOptions) {
  try {
    // Format the from field
    const defaultFrom = process.env.EMAIL_FROM || 'noreply@example.com';
    const appName = process.env.NEXT_PUBLIC_APP_NAME || 'AI App';
    const fromAddress = from || `"${appName}" <${defaultFrom}>`;
    
    const info = await transporter.sendMail({
      from: fromAddress,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject,
      html,
      text: text || '',
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    throw error;
  }
}

// Email templates for user communications
export const emailTemplates = {
  welcome: (data: {
    email: string;
    name?: string;
  }) => {
    return {
      subject: `Welcome to ${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #0070f3; padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #0070f3; margin-bottom: 20px;">Welcome aboard!</h2>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              ${data.name ? `Hi ${data.name},` : 'Hi there,'}
            </p>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              Your account has been created successfully. You can now sign in using the magic link sent to your email.
            </p>
            
            <div style="background-color: #E3F2FD; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <h3 style="color: #0070f3; margin-top: 0;">What's next?</h3>
              <ul style="color: #333; line-height: 1.8;">
                <li>Check your email for the login link</li>
                <li>Sign in to explore the app</li>
                <li>Start building amazing things with AI</li>
              </ul>
            </div>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              If you have any questions, feel free to reach out to our support team.
            </p>
          </div>
          
          <div style="background-color: #333; padding: 20px; text-align: center;">
            <p style="color: #ccc; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} ${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}. All rights reserved.
            </p>
          </div>
        </div>
      `,
      text: `
Welcome to ${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}!

${data.name ? `Hi ${data.name},` : 'Hi there,'}

Your account has been created successfully. You can now sign in using the magic link sent to your email.

What's next?
- Check your email for the login link
- Sign in to explore the app
- Start building amazing things with AI

If you have any questions, feel free to reach out to our support team.

© ${new Date().getFullYear()} ${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}. All rights reserved.
      `.trim()
    };
  },

  notification: (data: {
    email: string;
    name?: string;
    title: string;
    message: string;
  }) => {
    return {
      subject: data.title,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #0070f3; padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0;">${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}</h1>
          </div>
          
          <div style="padding: 30px; background-color: #f8f9fa;">
            <h2 style="color: #0070f3; margin-bottom: 20px;">${data.title}</h2>
            
            <p style="font-size: 16px; color: #333; line-height: 1.6;">
              ${data.name ? `Hi ${data.name},` : 'Hi there,'}
            </p>
            
            <div style="font-size: 16px; color: #333; line-height: 1.6;">
              ${data.message}
            </div>
          </div>
          
          <div style="background-color: #333; padding: 20px; text-align: center;">
            <p style="color: #ccc; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} ${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}. All rights reserved.
            </p>
          </div>
        </div>
      `,
      text: `
${data.title}

${data.name ? `Hi ${data.name},` : 'Hi there,'}

${data.message}

© ${new Date().getFullYear()} ${process.env.NEXT_PUBLIC_APP_NAME || 'AI App'}. All rights reserved.
      `.trim()
    };
  }
};

// Helper functions for specific email types
export async function sendWelcomeEmail(email: string, name?: string) {
  const template = emailTemplates.welcome({ email, name });
  return sendEmail({
    to: email,
    ...template
  });
}

export async function sendNotificationEmail(
  email: string,
  title: string,
  message: string,
  name?: string
) {
  const template = emailTemplates.notification({ email, name, title, message });
  return sendEmail({
    to: email,
    ...template
  });
}