// Server-side only. Mirror the exact domains in private.panel_domains.
export function isAllowedPanelEmail(email: unknown): email is string {
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+$/.test(email)) return false;
  const domain = email.split('@')[1].toLowerCase();
  return (process.env.PORTAL_SIGNUP_ALLOWED_DOMAINS ?? '')
    .split(',')
    .some((allowed) => allowed.trim().toLowerCase() === domain);
}
