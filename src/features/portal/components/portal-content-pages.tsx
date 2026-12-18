import PageContainer from '@/components/layout/page-container';
import { PortalModulePage } from '@/features/portal/components/portal-module-page';
import { getPortalContentList } from '@/features/portal/api/service';

type ModuleKey = 'destinations' | 'tours' | 'packages' | 'experiences' | 'accommodations' | 'fleet';

interface ModuleConfig {
  title: string;
  publicPath: string;
  /** Set once a module has a wizard, to enable the "Add new" and row-edit links. */
  newHref?: string;
  editBasePath?: string;
}

const MODULES: Record<ModuleKey, ModuleConfig> = {
  destinations: {
    title: 'Destinations',
    publicPath: '/destinations',
    newHref: '/panel/destinations/new',
    editBasePath: '/panel/destinations'
  },
  tours: {
    title: 'Safari Tours',
    publicPath: '/tours',
    newHref: '/panel/tours/new',
    editBasePath: '/panel/tours'
  },
  packages: {
    title: 'Safari Packages',
    publicPath: '/safari-packages',
    newHref: '/panel/packages/new',
    editBasePath: '/panel/packages'
  },
  experiences: {
    title: 'Experiences',
    publicPath: '/experiences',
    newHref: '/panel/experiences/new',
    editBasePath: '/panel/experiences'
  },
  accommodations: {
    title: 'Accommodations',
    publicPath: '/accommodations',
    newHref: '/panel/accommodations/new',
    editBasePath: '/panel/accommodations'
  },
  fleet: {
    title: 'Our Fleet',
    publicPath: '/our-fleet'
  }
};

export async function renderPortalContentPage(moduleKey: ModuleKey) {
  const config = MODULES[moduleKey];
  const data = await getPortalContentList(moduleKey);

  return (
    <PageContainer pageTitle={config.title}>
      <PortalModulePage
        data={data}
        publicPath={config.publicPath}
        newHref={config.newHref}
        editBasePath={config.editBasePath}
      />
    </PageContainer>
  );
}
