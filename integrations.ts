import { getSettings } from './settings';

export async function sendEmail(opts: { to: string; subject: string; text: string; html?: string }): Promise<{ sent: boolean; reason?: string }> {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    if (process.env.NODE_ENV !== 'production') {
      console.info(`[Email template prepared — NOT SENT] To: ${opts.to} | ${opts.subject}\n${opts.text}`);
    }
    return { sent: false, reason: 'SMTP is not configured. Email was not sent.' };
  }
  try {
    const nodemailer = await import('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
    });
    return { sent: true };
  } catch (error) {
    console.error('Email delivery failed:', error);
    return { sent: false, reason: 'Email delivery failed.' };
  }
}

export async function whatsappLink(message?: string): Promise<string | null> {
  const settings = await getSettings();
  const number = settings.whatsapp_number.replace(/[^\d]/g, '');
  if (!number) return null;
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
}

export async function sendWhatsAppNotification(message: string): Promise<{ sent: boolean; reason?: string }> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_BUSINESS_NUMBER;
  if (!token || !phoneId || !to) {
    return { sent: false, reason: 'WhatsApp Business API is not configured. No message was sent.' };
  }
  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body: message },
        }),
      },
    );
    if (!response.ok) throw new Error(await response.text());
    return { sent: true };
  } catch (error) {
    console.error('WhatsApp notification failed:', error);
    return { sent: false, reason: 'WhatsApp notification failed.' };
  }
}

export async function enabledPaymentMethods() {
  const settings = await getSettings();
  const methods = settings.payment_methods;
  return Object.entries(methods)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);
}
