import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { isAllowedPanelEmail } from '../src/lib/auth/signup-allowlist';

test('Panel requires an exact domain match and fails closed without configuration', () => {
  const saved = process.env.PORTAL_SIGNUP_ALLOWED_DOMAINS;
  try {
    delete process.env.PORTAL_SIGNUP_ALLOWED_DOMAINS;
    expect(isAllowedPanelEmail('staff@example.org')).toBe(false);
    process.env.PORTAL_SIGNUP_ALLOWED_DOMAINS = 'example.org, staff.example.net';
    expect(isAllowedPanelEmail('user+staff@EXAMPLE.ORG')).toBe(true);
    expect(isAllowedPanelEmail('user@staff.example.net')).toBe(true);
    for (const email of [
      undefined,
      '',
      '@example.org',
      'a@b@example.org',
      'a@sub.example.org',
      'a@notexample.org',
      'a@example.org.invalid',
      'a@example.org.',
      'a@example.org '
    ]) {
      expect(isAllowedPanelEmail(email)).toBe(false);
    }
  } finally {
    if (saved === undefined) delete process.env.PORTAL_SIGNUP_ALLOWED_DOMAINS;
    else process.env.PORTAL_SIGNUP_ALLOWED_DOMAINS = saved;
  }
});

test('confirmation supports both Supabase verification methods', () => {
  const html = readFileSync('supabase/templates/confirmation.html', 'utf8');
  for (const field of ['Token', 'ConfirmationURL', 'Email', 'full_name']) {
    expect(html).toContain('.' + field);
  }
  expect(html).toContain('Mariners Ecoventures Panel');
  expect(html).toContain('https://mecoventures.com/assets/mariners-ecoventures.jpg');
});
