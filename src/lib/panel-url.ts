import type { NextRequest } from 'next/server';

import { crawlAbsoluteUrl } from '@/lib/seo/absolute-url';

export function getSiteUrl() {
  return crawlAbsoluteUrl('/').replace(/\/$/, '');
}

export function publicPageUrl(path = '/'): string {
  return process.env.NODE_ENV === 'development' ? path : getSiteUrl() + path;
}

export function panelReturnPath(next: string | null, fallback = '/panel'): string {
  if (!next || !/^\/panel(?:\/|$|\?)/.test(next) || next.includes('\\')) return fallback;
  const target = new URL(next, 'https://panel.invalid');
  return target.pathname === '/panel' || target.pathname.startsWith('/panel/') ? next : fallback;
}

export function getPanelHost() {
  return (
    process.env.NEXT_PUBLIC_PANEL_HOST?.split(':')[0].toLowerCase() || 'panel.mecoventures.com'
  );
}

export function getPanelUrl() {
  if (process.env.NEXT_PUBLIC_PANEL_URL) {
    return process.env.NEXT_PUBLIC_PANEL_URL.replace(/\/$/, '');
  }

  const panelHost = getPanelHost();
  return panelHost ? `https://${panelHost}` : getSiteUrl();
}

export function isLoopbackHost(host: string): boolean {
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

export function panelAbsoluteUrl(path = '/') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const origin =
    typeof window !== 'undefined' && isLoopbackHost(window.location.hostname)
      ? window.location.origin
      : getPanelUrl();
  return `${origin}${normalizedPath}`;
}

export function getRequestHost(request: NextRequest) {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const host = forwardedHost?.split(',')[0]?.trim() || request.headers.get('host') || '';
  return host.split(':')[0].toLowerCase();
}

export function isPanelRequestHost(host: string) {
  const panelHost = getPanelHost();
  if (!panelHost) return false;
  return host === panelHost;
}
