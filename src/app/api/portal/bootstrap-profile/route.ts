import { NextResponse } from 'next/server';
import { getPortalSession } from '@/lib/auth/portal';

// Supabase provisions profiles on signup. Never change roles or reactivate a user here.
export async function POST() {
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ error: 'Unable to access this account.' }, { status: 403 });
  }
  return NextResponse.json({ success: true });
}
