export function localePath(_locale: string, path = '/'): string {
  const relative = path.replace(/^\/+/, '').replace(/^(?:en|sw|fr|de|es|it|zh)(?:\/|$)/i, '');
  return '/' + relative.replace(/^\/+/, '');
}

export function stripLocalePrefix(pathname: string, locale: string): string {
  return localePath(locale, pathname);
}
