import { NavGroup } from '@/types';

export const portalNavGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        title: 'Dashboard',
        url: '/panel',
        icon: 'dashboard',
        shortcut: ['d', 'd'],
        items: []
      },
      {
        title: 'Enquiries',
        url: '/panel/enquiries',
        icon: 'mail',
        shortcut: ['e', 'q'],
        access: { minRole: 'sales' },
        items: []
      }
    ]
  },
  {
    label: 'Safari Content',
    items: [
      {
        title: 'Destinations',
        url: '/panel/destinations',
        icon: 'mapPin',
        access: { minRole: 'viewer' },
        items: []
      },
      {
        title: 'Safari Tours',
        url: '/panel/tours',
        icon: 'compass',
        access: { minRole: 'viewer' },
        items: []
      },
      {
        title: 'Experiences',
        url: '/panel/experiences',
        icon: 'sparkles',
        access: { minRole: 'viewer' },
        items: []
      },
      {
        title: 'Accommodations',
        url: '/panel/accommodations',
        icon: 'lodging',
        access: { minRole: 'viewer' },
        items: []
      },
      {
        title: 'Our Fleet',
        url: '/panel/fleet',
        icon: 'fleet',
        access: { minRole: 'viewer' },
        items: []
      },
      {
        title: 'Team Members',
        url: '/panel/team-members',
        icon: 'profile',
        access: { minRole: 'editor' },
        items: []
      },
      {
        title: 'Blog',
        url: '/panel/blog',
        icon: 'post',
        access: { minRole: 'viewer' },
        items: []
      }
    ]
  },
  {
    label: 'Site Management',
    items: [
      {
        title: 'Subscribers',
        url: '/panel/subscribers',
        icon: 'send',
        access: { minRole: 'editor' },
        items: []
      },
      {
        title: 'Site Settings',
        url: '/panel/settings',
        icon: 'settings',
        access: { superAdminOnly: true },
        items: [
          {
            title: 'General',
            url: '/panel/settings',
            items: []
          },
          {
            title: 'Hero Sections',
            url: '/panel/settings/heroes',
            items: []
          }
        ]
      },
      {
        title: 'Media Library',
        url: '/panel/media',
        icon: 'media',
        access: { minRole: 'editor' },
        items: []
      },
      {
        title: 'Redirects',
        url: '/panel/redirects',
        icon: 'externalLink',
        access: { minRole: 'editor' },
        items: []
      },
      {
        title: 'Team & Roles',
        url: '/panel/team',
        icon: 'teams',
        access: { superAdminOnly: true },
        items: []
      }
    ]
  },
  {
    label: 'Public Site',
    items: [
      {
        title: 'View Website',
        url: '/',
        icon: 'world',
        external: true,
        items: []
      },
      {
        title: 'About Page',
        url: '/about',
        icon: 'page',
        external: true,
        items: []
      },
      {
        title: 'Contact Page',
        url: '/contact',
        icon: 'phone',
        external: true,
        items: []
      }
    ]
  }
];
