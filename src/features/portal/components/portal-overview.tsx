import Link from 'next/link';

import { Icons } from '@/components/icons';
import type { PortalOverviewStats } from '@/features/portal/api/types';
import { hasMinimumRole, isSuperAdmin, type PortalRole } from '@/lib/auth/roles';
import { publicPageUrl } from '@/lib/panel-url';
import { cn } from '@/lib/utils';

interface PortalOverviewProps {
  stats: PortalOverviewStats;
  userName: string;
  role: PortalRole;
}

const catalogue: Record<string, { icon: typeof Icons.post; action: string }> = {
  destinations: { icon: Icons.mapPin, action: 'Add destination' },
  tours: { icon: Icons.compass, action: 'Create safari tour' },
  experiences: { icon: Icons.sparkles, action: 'Add experience' },
  accommodations: { icon: Icons.lodging, action: 'Add accommodation' },
  blog: { icon: Icons.post, action: 'Write blog post' }
};

const surface =
  'rounded-2xl border border-[#dae5ec] bg-white shadow-[0_4px_14px_-6px_#082f4920,0_1px_2px_#082f4908]';
const interactive =
  'transition-colors hover:bg-[#f2f8fa] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#007859]';

export function PortalOverview({ stats, userName, role }: PortalOverviewProps) {
  const canEdit = hasMinimumRole(role, 'editor');
  const canReadEnquiries = hasMinimumRole(role, 'sales');
  const quickLinks = [
    { label: 'Subscribers', href: '/panel/subscribers', icon: Icons.send, show: canEdit },
    { label: 'Media Library', href: '/panel/media', icon: Icons.media, show: canEdit },
    {
      label: 'Site Settings',
      href: '/panel/settings',
      icon: Icons.settings,
      show: isSuperAdmin(role)
    },
    { label: 'Team & Roles', href: '/panel/team', icon: Icons.teams, show: isSuperAdmin(role) },
    { label: 'Redirects', href: '/panel/redirects', icon: Icons.externalLink, show: canEdit }
  ].filter((item) => item.show);
  const total = stats.modules.reduce((sum, item) => sum + item.total, 0);
  const published = stats.modules.reduce((sum, item) => sum + item.published, 0);
  const unpublished = total - published;
  const percent = total ? Math.round((100 * published) / total) : 0;
  const pending = stats.newEnquiries;
  const inbox = pending ? '/panel/enquiries?status=pending' : '/panel/enquiries';
  const date = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Nairobi'
  }).format(new Date());

  return (
    <div className='@container space-y-5 text-[#0a314a]'>
      <section className='relative isolate overflow-hidden rounded-2xl bg-[#072e48] px-6 py-7 text-white shadow-md @2xl:px-8 @2xl:py-8'>
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 -z-20 w-full bg-[url('/assets/journeys/dusk.webp')] bg-cover bg-[center_67%] @2xl:w-[68%]"
        />
        <div
          aria-hidden
          className='absolute inset-0 -z-10 bg-linear-to-r from-[#072e48] via-[#072e48]/85 to-black/30 @2xl:from-32% @2xl:via-[#072e48]/55 @2xl:via-55% @2xl:to-transparent'
        />
        <p className='flex items-center gap-2 text-sm font-medium text-[#e2f3fa]'>
          <Icons.calendar aria-hidden className='size-4 text-[#ffbf5c]' />
          {date}
        </p>
        <h2 className='mt-2 max-w-xl text-2xl font-semibold tracking-tight wrap-anywhere @2xl:text-3xl'>
          Welcome back, {userName}
        </h2>
        <div className='mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-semibold'>
          {canReadEnquiries && (
            <Link
              href={inbox}
              className='group inline-flex items-center gap-3 rounded-lg bg-[#ffbc56] px-4 py-2.5 text-[#082f49] transition-colors hover:bg-[#ffd08a]'
            >
              {pending ? 'Review pending enquiries' : 'View enquiries'}{' '}
              <Icons.arrowRight
                aria-hidden
                className='size-4 motion-safe:transition-transform group-hover:translate-x-0.5'
              />
            </Link>
          )}
          <a
            className='inline-flex items-center gap-2 py-2 hover:underline'
            href={publicPageUrl()}
            rel='noopener noreferrer'
            target='_blank'
          >
            View website <Icons.externalLink aria-hidden className='size-4' />
          </a>
        </div>
      </section>

      <div
        className={cn('grid grid-cols-2 gap-3 @2xl:gap-5', canReadEnquiries && '@3xl:grid-cols-3')}
      >
        {canReadEnquiries && (
          <Link
            href={inbox}
            className={cn(
              surface,
              interactive,
              'group col-span-2 flex items-center justify-between gap-2 p-5 @3xl:col-span-1'
            )}
          >
            <div>
              <p className='text-sm font-semibold'>Pending enquiries</p>
              <p className='mt-2 text-4xl font-bold tracking-tight tabular-nums'>{pending}</p>
              <p className='mt-2 text-xs text-slate-600'>
                {stats.totalEnquiries} {stats.totalEnquiries === 1 ? 'enquiry' : 'enquiries'} in
                total
              </p>
            </div>
            <span className='grid size-14 shrink-0 place-items-center rounded-2xl bg-[#e6f2fb] text-[#004372] motion-safe:transition-transform group-hover:-translate-y-1'>
              <Icons.mail aria-hidden className='size-7' />
            </span>
          </Link>
        )}
        <div
          className={cn(
            surface,
            'relative flex flex-wrap items-center justify-between gap-3 p-4 @2xl:p-5'
          )}
        >
          <div>
            <p className='text-sm font-semibold'>Published</p>
            <p className='mt-2 text-4xl font-bold tracking-tight text-[#006747] tabular-nums'>
              {published}
            </p>
            <p className='mt-2 text-xs text-slate-600'>Live on the website</p>
          </div>
          <div
            className='grid size-16 place-items-center rounded-full text-sm font-semibold text-[#006747]'
            style={{ background: `conic-gradient(#008462 ${percent}%, #e4f1eb 0)` }}
          >
            <span className='grid size-[52px] place-items-center rounded-full bg-white'>
              {percent}%
            </span>
          </div>
        </div>
        <a
          href='#catalogue'
          className={cn(
            surface,
            interactive,
            'group flex flex-wrap items-center justify-between gap-3 p-4 @2xl:p-5'
          )}
        >
          <div>
            <p className='text-sm font-semibold'>Unpublished</p>
            <p className='mt-2 text-4xl font-bold tracking-tight text-[#a35408] tabular-nums'>
              {unpublished}
            </p>
            <p className='mt-2 text-xs text-slate-600'>
              {unpublished ? 'Review by section' : 'All up to date'}
            </p>
          </div>
          <span className='grid size-14 place-items-center rounded-2xl bg-[#fff2db] text-[#a35408] motion-safe:transition-transform group-hover:-translate-y-1'>
            <Icons.edit aria-hidden className='size-7' />
          </span>
        </a>
      </div>

      <div
        className={cn(
          'grid items-start gap-5',
          quickLinks.length > 0 && '@4xl:grid-cols-[minmax(0,2fr)_minmax(14rem,1fr)]'
        )}
      >
        <section id='catalogue' className={cn(surface, 'scroll-mt-20 overflow-hidden')}>
          <div className='flex flex-wrap items-center justify-between gap-2 px-5 py-4'>
            <h2 className='text-lg font-semibold tracking-tight'>Content catalogue</h2>
            <span className='text-sm text-slate-600'>
              {total} {total === 1 ? 'item' : 'items'}
            </span>
          </div>
          <div className='divide-y divide-slate-100 border-t border-slate-100'>
            {stats.modules.map((item) => {
              const { icon: Icon, action } = catalogue[item.key] ?? {
                icon: Icons.page,
                action: 'Add item'
              };
              return (
                <div key={item.key} className='flex items-center'>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className={cn(
                      interactive,
                      'group grid min-w-0 flex-1 grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 px-4 py-3 @xl:grid-cols-[auto_minmax(9rem,1fr)_1fr] @xl:px-5'
                    )}
                  >
                    <span className='grid size-9 place-items-center rounded-xl bg-[#edf5f9] text-[#075477]'>
                      <Icon aria-hidden className='size-5' />
                    </span>
                    <span className='text-sm font-semibold group-hover:text-[#006747]'>
                      {item.label}
                    </span>
                    <div className='col-span-2 space-y-2 @xl:col-span-1'>
                      <div className='flex justify-between gap-2 text-xs tabular-nums text-slate-600'>
                        <span>{item.published} live</span>
                        <span className={cn(item.draft > 0 && 'font-medium text-[#914b00]')}>
                          {item.draft} unpublished
                        </span>
                      </div>
                      <div
                        className={cn(
                          'h-1.5 overflow-hidden rounded-full',
                          item.total ? 'bg-[#ffbf60]' : 'bg-slate-100'
                        )}
                        aria-hidden
                      >
                        <div
                          className='h-full rounded-full bg-[#008462]'
                          style={{
                            width: `${item.total ? (100 * item.published) / item.total : 0}%`
                          }}
                        />
                      </div>
                    </div>
                  </Link>
                  {canEdit && (
                    <Link
                      aria-label={action}
                      title={action}
                      prefetch={false}
                      href={item.href + '/new'}
                      className={cn(
                        interactive,
                        'mr-3 grid size-9 place-items-center rounded-lg border border-slate-200 text-[#004372] hover:border-[#004372]'
                      )}
                    >
                      <Icons.add aria-hidden className='size-4' />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>
        {quickLinks.length > 0 && (
          <section className={cn(surface, 'overflow-hidden')}>
            <h2 className='px-5 py-4 text-lg font-semibold tracking-tight'>Quick links</h2>
            <div className='divide-y divide-slate-100 border-t border-slate-100'>
              {quickLinks.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  prefetch={false}
                  className={cn(
                    interactive,
                    'group flex items-center gap-3 px-5 py-3 text-sm font-medium'
                  )}
                >
                  <span className='grid size-9 place-items-center rounded-xl bg-[#e8f5ef] text-[#006747]'>
                    <Icon aria-hidden className='size-4.5' />
                  </span>
                  {label}
                  <Icons.arrowRight
                    aria-hidden
                    className='ml-auto size-4 text-slate-500 motion-safe:transition-transform group-hover:translate-x-1'
                  />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
