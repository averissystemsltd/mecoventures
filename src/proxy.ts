import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

import { pathnameHasLocale } from '@/lib/i18n';
import {
  getPanelHost,
  getPanelUrl,
  getRequestHost,
  getSiteUrl,
  isLoopbackHost,
  isPanelRequestHost
} from '@/lib/panel-url';
import { isEdgeBlockedScraper } from '@/lib/seo/ai-crawler-agents';

const PUBLIC_FILE = /\.(.*)$/;

function redirectTo(url: string | URL) {
  return NextResponse.redirect(url, 302);
}

export async function proxy(request: NextRequest) {
  if (isEdgeBlockedScraper(request.headers.get('user-agent'))) {
    return new NextResponse(null, {
      status: 403,
      headers: { 'Cache-Control': 'public, max-age=86400' }
    });
  }

  const original = request.nextUrl.pathname;
  const search = request.nextUrl.search;
  const requestHost = getRequestHost(request);
  const onPanelHost = isPanelRequestHost(requestHost);
  const panelHostConfigured = Boolean(getPanelHost());

  const local = isLoopbackHost(requestHost);
  const panelOrigin = local ? request.nextUrl.origin : getPanelUrl();
  const legacy = /^\/(?:portal|admin|dashboard)(?=\/|$)/;
  if (legacy.test(original)) {
    const target = original.replace(legacy, '/panel');
    return redirectTo(new URL(target + search, panelOrigin));
  }
  // Serve the panel dashboard and login directly at the subdomain root and /login.
  const alias = onPanelHost && (original === '/' || /^\/login(?:\/|$)/.test(original));
  const pathname = alias ? (original === '/' ? '/panel' : '/panel' + original) : original;
  const isPanelRoute = pathname === '/panel' || pathname.startsWith('/panel/');
  const forward = () => {
    if (!alias) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    return NextResponse.rewrite(url, { request: { headers: request.headers } });
  };
  let response = forward();
  const isMetadataAsset =
    pathname === '/icon' ||
    pathname === '/apple-icon' ||
    pathname.startsWith('/icon/') ||
    pathname.startsWith('/apple-icon/');

  const isAuthExempt =
    pathname.startsWith('/_next') ||
    pathname.startsWith('/media/') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/auth') ||
    isPanelRoute ||
    isMetadataAsset ||
    PUBLIC_FILE.test(pathname);

  if (!onPanelHost && !local && panelHostConfigured && isPanelRoute) {
    const target =
      pathname === '/panel' ? '/' : pathname.replace(/^\/panel\/login(?=\/|$)/, '/login');
    return redirectTo(new URL(target + search, panelOrigin));
  }

  if (onPanelHost) {
    if (pathnameHasLocale(pathname) || !isAuthExempt) {
      const site = new URL(getSiteUrl());
      site.pathname = pathname;
      site.search = search;
      return redirectTo(site);
    }
  }

  if (isPanelRoute || pathname.startsWith('/api/portal/')) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => {
              request.cookies.set(name, value);
            });
            response = forward();
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          }
        }
      }
    );

    const isLoginRoute = /^\/panel\/login(?:\/|$)/.test(pathname);
    const hasAuthCookie = request.cookies
      .getAll()
      .some((cookie) => cookie.name.includes('-auth-token'));

    // Signed-in panel page navigations skip the Auth round-trip so sidebar
    // clicks can paint immediately. Login and cookieless requests still verify.
    if (isPanelRoute && !isLoginRoute && hasAuthCookie) {
      return response;
    }

    const { data: claimsData } = await supabase.auth.getClaims();
    const signedIn = Boolean(claimsData?.claims);

    if (isPanelRoute && !isLoginRoute && !signedIn) {
      const loginUrl = new URL(onPanelHost ? '/login' : '/panel/login', panelOrigin);
      loginUrl.searchParams.set('next', pathname);
      return redirectTo(loginUrl);
    }

    return response;
  }

  if (isAuthExempt) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  const prefix = /^\/(?:en|sw|fr|de|es|it|zh)(?=\/|$)/i;
  if (prefix.test(pathname)) {
    url.pathname = '/' + pathname.replace(prefix, '').replace(/^\/+/, '');
    return NextResponse.redirect(url, 308);
  }
  return response;
}

// Next.js Proxy matcher (must be `config`, not a custom export name).
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)'
  ]
};
