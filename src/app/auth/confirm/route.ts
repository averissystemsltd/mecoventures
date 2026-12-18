import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';

import { createClient } from '@/lib/supabase/server';

import { panelReturnPath } from '@/lib/panel-url';

function defaultNextPath(type: string | null): string {
  return type === 'recovery' ? '/panel/login/reset-password' : '/panel';
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const code = searchParams.get('code');
  const next = panelReturnPath(searchParams.get('next'), defaultNextPath(type));

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      redirect(next);
    }

    redirect('/panel/login?error=auth');
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash
    });

    if (!error) {
      redirect(next);
    }
  }

  redirect('/panel/login?error=auth');
}
