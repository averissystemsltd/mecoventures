'use server';

import { headers } from 'next/headers';
import { portalSignUpSchema, type PortalSignUpValues } from '@/features/portal/schemas/sign-up';
import { isAllowedPanelEmail } from '@/lib/auth/signup-allowlist';
import { toPublicAuthError } from '@/lib/auth/public-auth-error';
import { getPanelUrl } from '@/lib/panel-url';
import { createClient } from '@/lib/supabase/server';

export async function signInToPanel(email: string, password: string, captchaToken?: string) {
  const invalid = { error: 'Email or password is incorrect.', verify: false };
  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !isAllowedPanelEmail(email.trim())
  )
    return invalid;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
    options: { captchaToken }
  });
  if (error) return { ...invalid, verify: error.code === 'email_not_confirmed' };
  if (!data.user.email_confirmed_at || !isAllowedPanelEmail(data.user.email)) {
    await supabase.auth.signOut({ scope: 'local' });
    return invalid;
  }
  return { error: null, verify: false };
}

export async function registerForPanel(input: PortalSignUpValues, captchaToken?: string) {
  const parsed = portalSignUpSchema.safeParse(input);
  const denied = {
    error: 'Unable to create this account. Please contact your administrator.',
    signedIn: false
  };
  if (!parsed.success || !isAllowedPanelEmail(parsed.data.email)) return denied;

  const { email, password, fullName } = parsed.data;
  const origin = (await headers()).get('origin') ?? '';
  const base =
    process.env.NODE_ENV === 'development' &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ? origin
      : getPanelUrl();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      captchaToken,
      data: { full_name: fullName },
      emailRedirectTo: base + '/auth/confirm?next=/panel'
    }
  });
  if (error) return { ...denied, error: toPublicAuthError(error, denied.error) };
  return { error: null, signedIn: Boolean(data.session) };
}
