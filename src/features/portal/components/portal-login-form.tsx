'use client';

import { panelReturnPath } from '@/lib/panel-url';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

import { TurnstileField, useTurnstileGate } from '@/components/public/turnstile-field';
import { Icons } from '@/components/icons';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PortalAuthButton } from '@/features/portal/components/portal-auth-button';
import { PortalAuthLogo } from '@/features/portal/components/portal-auth-logo';
import { PortalAuthShell } from '@/features/portal/components/portal-auth-shell';
import { bootstrapPortalProfile } from '@/features/portal/api/bootstrap-profile';
import { toPublicAuthError } from '@/lib/auth/public-auth-error';
import { createClient } from '@/lib/supabase/browser';
import { cn } from '@/lib/utils';

const REMEMBER_EMAIL_KEY = 'portal_remember_email';

const fieldClassName =
  'h-12 rounded-lg border-[#E5E7EB] bg-white px-4 text-[15px] text-[#2A2A2A] shadow-none placeholder:text-[#9CA3AF] focus-visible:border-[#004372] focus-visible:ring-[#004372]/20';

const labelClassName = 'text-[13px] font-normal text-[#9CA3AF]';

export function PortalLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const turnstile = useTurnstileGate();

  useEffect(() => {
    if (searchParams.get('confirm') === '1') {
      setInfo('Account created. Check your email for the 8-digit verification code, then sign in.');
    }
    if (searchParams.get('setup') === '1') {
      setInfo('Finishing account setup…');
    }
    if (searchParams.get('error') === 'auth') {
      setError(
        'This confirmation link is invalid or has expired. Enter the verification code from your email or request a new one.'
      );
    }
  }, [searchParams]);

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRememberMe(true);
      }
    } catch {
      // localStorage unavailable
    }
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (turnstile.required && !turnstile.token) {
      setError('Complete the security check before signing in.');
      return;
    }

    setIsLoading(true);

    try {
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
    } catch {
      // ignore
    }

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
      options: { captchaToken: turnstile.token ?? undefined }
    });

    if (signInError) {
      turnstile.resetTurnstile();
      setIsLoading(false);
      if (signInError.code === 'email_not_confirmed') {
        router.push(`/panel/login/verify?email=${encodeURIComponent(email)}`);
        return;
      }
      setError(toPublicAuthError(signInError, 'Email or password is incorrect.'));
      return;
    }

    const next = panelReturnPath(searchParams.get('next'));
    void bootstrapPortalProfile();
    router.push(next);
    router.refresh();
  }

  return (
    <PortalAuthShell>
      <div className='mx-auto w-full max-w-[360px]'>
        <PortalAuthLogo />

        <div className='mb-8 text-center'>
          <h1 className='text-[28px] font-semibold tracking-tight text-[#111827]'>Welcome back</h1>
          <p className='mt-2 text-[15px] text-[#6B7280]'>
            New here?{' '}
            <Link
              className='font-medium text-[#004372] hover:underline'
              href='/panel/login/sign-up'
            >
              Create an account
            </Link>
          </p>
        </div>

        <form className='space-y-5' onSubmit={handleSubmit}>
          <div className='space-y-2'>
            <Label className={labelClassName} htmlFor='email'>
              Email
            </Label>
            <Input
              autoComplete='email'
              className={fieldClassName}
              id='email'
              onChange={(event) => setEmail(event.target.value)}
              placeholder='user@email.com'
              required
              type='email'
              value={email}
            />
          </div>

          <div className='space-y-2'>
            <Label className={labelClassName} htmlFor='password'>
              Password
            </Label>
            <div className='relative'>
              <Input
                autoComplete='current-password'
                className={cn(fieldClassName, 'pr-12')}
                id='password'
                onChange={(event) => setPassword(event.target.value)}
                placeholder='••••••••'
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className='text-[#9CA3AF] hover:text-[#6B7280] absolute inset-y-0 right-0 flex items-center px-4'
                onClick={() => setShowPassword((current) => !current)}
                type='button'
              >
                {showPassword ? (
                  <Icons.eyeOff className='size-5' />
                ) : (
                  <Icons.eye className='size-5' />
                )}
              </button>
            </div>
          </div>

          <div className='flex items-center justify-between gap-3 pt-1'>
            <label htmlFor='remember-me' className='flex cursor-pointer items-center gap-2.5'>
              <Checkbox
                checked={rememberMe}
                className='border-[#D1D5DB] data-[state=checked]:border-[#004372] data-[state=checked]:bg-[#004372]'
                id='remember-me'
                onCheckedChange={(checked) => setRememberMe(checked === true)}
              />
              <span className='text-[14px] text-[#6B7280]'>Remember email</span>
            </label>
            <Link
              className='text-[14px] font-medium text-[#004372] hover:underline'
              href='/panel/login/forgot-password'
            >
              Forgot password?
            </Link>
          </div>

          {info ? <p className='text-[14px] text-[#004372]'>{info}</p> : null}
          {error ? <p className='text-[14px] text-red-600'>{error}</p> : null}

          <TurnstileField onTokenChange={turnstile.setToken} resetSignal={turnstile.resetSignal} />

          <PortalAuthButton disabled={!turnstile.canSubmit} isLoading={isLoading} type='submit'>
            Login
          </PortalAuthButton>
        </form>

        <p className='mt-8 text-center text-[13px] leading-relaxed text-[#9CA3AF]'>
          Mariners Ecoventures team panel. Access is limited to approved staff accounts.
        </p>
      </div>
    </PortalAuthShell>
  );
}
