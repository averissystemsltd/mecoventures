import { publicSiteFontClassName } from '@/components/themes/font.config';
import { cn } from '@/lib/utils';

/**
 * Light-theme scope for public-site Radix dialogs (portaled to document.body).
 * Without this, dialogs inherit the dashboard/root dark tokens and render black.
 */
export const PUBLIC_LIGHT_DIALOG = cn(
  'public-site',
  publicSiteFontClassName,
  'border-[var(--brand-line)] bg-white text-[var(--brand-ink)]',
  '[--brand-primary:#004372] [--brand-primary-dark:#062e49] [--brand-primary-light:#155b82]',
  '[--brand-accent:#004372] [--brand-accent-hover:#ffba55] [--brand-lime:#ffba55]',
  '[--brand-ivory:#faf5e9] [--brand-ink:#132e40] [--brand-muted:#4b6471] [--brand-line:#d9e7ea]',
  '[--background:#ffffff] [--foreground:#132e40] [--card:#ffffff]',
  '[--popover:#ffffff] [--popover-foreground:#132e40]',
  '[--muted:#faf5e9] [--muted-foreground:#4b6471]',
  '[--accent:#faf5e9] [--accent-foreground:#132e40]',
  '[--border:#d9e7ea] [--input:#d9e7ea] [--ring:#004372]',
  '[&>button]:text-[var(--brand-ink)] [&>button]:opacity-70 [&>button]:hover:opacity-100'
);
