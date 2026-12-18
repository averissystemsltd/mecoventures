import { expect, mock, test } from 'bun:test';
import { BRAND_WHATSAPP } from '../src/config/brand';
import { whatsAppHref } from '../src/lib/public/whatsapp';
import { buildWhatsAppEnquirySummary } from '../src/lib/enquiries/whatsapp-summary';

const messages = [];
mock.module('nodemailer', () => ({
  default: {
    createTransport: () => ({
      sendMail: async (message) => messages.push(message)
    })
  }
}));

const { sendEnquiryNotificationEmail } = await import('../src/lib/email/send-enquiry-notification');
const { sendGuestEnquiryConfirmationEmail } = await import('../src/lib/email/send-guest-enquiry-confirmation');

test('staff and guest emails share the saved reference across year boundaries', async () => {
  const settings = {
    SMTP_HOST: 'smtp.invalid',
    SMTP_PASSWORD: 'fixture',
    ENABLE_ENQUIRY_NOTIFICATIONS: 'true',
    ENABLE_GUEST_ENQUIRY_CONFIRMATION: 'true',
    ENQUIRY_NOTIFICATION_EMAIL: 'info@mecoventures.com'
  };
  const previous = { ...process.env };
  Object.assign(process.env, settings);
  try {
    for (const referenceCode of ['ME-2026-001', 'ME-2026-1000', 'ME-2027-001']) {
      const enquiry = {
        name: 'Test Guest',
        email: 'guest@example.invalid',
        message: 'Kenya safari',
        locale: 'en',
        enquiryType: 'general',
        referenceCode
      };
      messages.length = 0;
      await sendEnquiryNotificationEmail(enquiry);
      await sendGuestEnquiryConfirmationEmail(enquiry);
      expect(messages.map((m) => m.to)).toEqual(['info@mecoventures.com', enquiry.email]);
      for (const message of messages) {
        for (const field of ['subject', 'text', 'html']) {
          expect(message[field]).toContain('Mariners Ecoventures');
          expect(message[field]).toContain(referenceCode);
        }
      }
      expect(buildWhatsAppEnquirySummary(enquiry)).toContain(referenceCode);
    }
  } finally {
    for (const key of Object.keys(settings)) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test('WhatsApp opens a branded chat with Mariners', () => {
  const url = new URL(whatsAppHref(BRAND_WHATSAPP.phone, BRAND_WHATSAPP.message));
  expect(url.pathname).toBe('/254792202967');
  expect(url.searchParams.get('text')).toContain('Mariners Ecoventures');
});
