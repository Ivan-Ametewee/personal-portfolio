import type { AvailableDemo, DemoDefinition } from './demo.types';

/** Every demo, in display order. Each `load` is a dynamic import so demos are bundled separately. */
export const demos: readonly DemoDefinition[] = [
  {
    slug: 'regipay',
    name: 'RegiPay',
    description: 'Register for an event, pick a ticket and walk through a payment that succeeds or fails.',
    projectSlug: 'regipay-event-registration',
    simulationLabel: 'Payments are simulated. No Paystack transaction is made and no card details are collected.',
    availability: 'available',
    load: () => import('./components/regipay/RegiPayDemo'),
  },
  {
    slug: 'autodoc',
    name: 'AutoDoc',
    description: 'Connect to a simulated vehicle, scan for fault codes, watch live sensor data and clear a code.',
    projectSlug: 'autodoc-diagnostics',
    simulationLabel: 'The vehicle is simulated. No real vehicle is connected and no commands are sent.',
    availability: 'available',
    load: () => import('./components/autodoc/AutoDocDemo'),
  },
  {
    slug: 'ksji-connect',
    name: 'KSJI Connect',
    description: 'Pick a fictional member, trigger birthday and payment messages and follow them through delivery.',
    projectSlug: 'ksji-connect-automation',
    simulationLabel: 'Members and messages are fictional. No SMS is sent.',
    availability: 'available',
    load: () => import('./components/ksji/KsjiConnectDemo'),
  },
  {
    slug: 'foresight',
    name: 'ForeSight',
    description: 'Record sales and expenses for a sample business, check the cash position and ask a question about the numbers.',
    projectSlug: 'foresight-financial-copilot',
    simulationLabel: 'The business and its figures are made up. This is not an accounting service.',
    availability: 'available',
    load: () => import('./components/foresight/ForeSightDemo'),
  },
  {
    slug: 'network-monitoring',
    name: 'Network monitoring',
    description: 'Watch a fictional network, cause an outage and see how monitoring detects and reports it.',
    projectSlug: 'enterprise-network-monitoring',
    simulationLabel: 'The network, device names and addresses are fictional. No real network is connected.',
    availability: 'available',
    load: () => import('./components/network/NetworkMonitoringDemo'),
  },
  {
    slug: 'enterprise-it-solutions',
    name: 'Enterprise IT solutions',
    description: 'Explore the enterprise solution areas I work with, what customers typically need and how a demonstration and proof of concept run.',
    projectSlug: 'enterprise-it-solutions',
    noticeTitle: 'About this page.',
    simulationLabel:
      'General descriptions only. There are no customer names, configurations or unpublished details, and Huawei does not endorse this page.',
    availability: 'available',
    load: () => import('./components/enterprise/EnterpriseSolutionsDemo'),
  },
];

const isAvailable = (demo: DemoDefinition | undefined): demo is AvailableDemo => demo?.availability === 'available';

export const demoPath = (demo: Pick<DemoDefinition, 'slug'>) => `/demos/${demo.slug}`;

type ProjectDemoRef = { slug: string; demo: { type: string; path: string | null } | null };

/** Lookups over a list of demos; only available demos are ever returned. */
export function createDemoLookup(list: readonly DemoDefinition[]) {
  return {
    /** The demo at /demos/:slug, if it exists and is available. */
    findDemo(slug: string | undefined): AvailableDemo | undefined {
      const demo = list.find((d) => d.slug === slug);
      return isAvailable(demo) ? demo : undefined;
    },
    /**
     * The available demo for a project: registered for its slug, or the one its stored demo path points to.
     * Anything else (unknown paths, demos not built yet) gets no link, so there are no broken links.
     */
    demoForProject(project: ProjectDemoRef): AvailableDemo | undefined {
      const bySlug = list.find((d) => d.projectSlug === project.slug);
      if (isAvailable(bySlug)) return bySlug;
      const path = project.demo?.type === 'INTERACTIVE' ? project.demo.path : null;
      const byPath = path ? list.find((d) => demoPath(d) === path) : undefined;
      return isAvailable(byPath) ? byPath : undefined;
    },
  };
}

export const { findDemo, demoForProject } = createDemoLookup(demos);
