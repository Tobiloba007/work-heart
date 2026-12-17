import { logger } from '../config/logger';

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

/**
 * Email is a side effect, never a reason for a request to fail. The transport
 * is a log sink in development; swap this function for the provider adapter.
 */
export async function sendEmail(message: EmailMessage): Promise<void> {
  logger.info(
    { to: message.to, subject: message.subject },
    `[email] ${message.text.slice(0, 240)}`,
  );
}

export function inviteEmail(input: {
  to: string;
  firstName: string;
  tenantName: string;
  inviteUrl: string;
  message?: string;
}): EmailMessage {
  return {
    to: input.to,
    subject: `You're invited to ${input.tenantName} on WorkHeart`,
    text: [
      `Hi ${input.firstName},`,
      `${input.tenantName} has invited you to WorkHeart.`,
      input.message ? `\n"${input.message}"\n` : '',
      `Accept your invite: ${input.inviteUrl}`,
      'This link is single-use and expires in 7 days.',
    ].join('\n'),
  };
}

export function resetCodeEmail(input: { to: string; code: string }): EmailMessage {
  return {
    to: input.to,
    subject: 'Your WorkHeart password reset code',
    text: `Your reset code is ${input.code}. It expires in 10 minutes. If you did not ask for this, ignore this email.`,
  };
}

export function verificationCodeEmail(input: { to: string; code: string }): EmailMessage {
  return {
    to: input.to,
    subject: 'Verify your WorkHeart email',
    text: `Your verification code is ${input.code}. It expires in 10 minutes.`,
  };
}
