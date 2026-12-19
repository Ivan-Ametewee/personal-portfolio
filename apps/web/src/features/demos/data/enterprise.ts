/**
 * General descriptions of enterprise solution areas. Deliberately contains no customer names, event
 * names, configurations, diagrams, deal outcomes or other unpublished information.
 */

export type SolutionArea = {
  id: string;
  name: string;
  summary: string;
  requirements: string[];
  demonstration: string[];
};

export const SOLUTION_AREAS: SolutionArea[] = [
  {
    id: 'servers-storage',
    name: 'Enterprise servers and storage',
    summary: 'Computing and storage platforms that run business applications and keep their data available and protected.',
    requirements: ['Capacity for growing applications and data', 'High availability and backup', 'Room to scale without replacing everything'],
    demonstration: [
      'How compute and storage fit together in a data centre',
      'Availability and data protection features',
      'Sizing considerations for different workloads',
    ],
  },
  {
    id: 'access-switching',
    name: 'Network access and switching',
    summary: 'Wireless access points and switches that connect people and devices across offices and campuses.',
    requirements: ['Reliable Wi-Fi coverage for staff and guests', 'Segmenting traffic with VLANs', 'Central management of many devices'],
    demonstration: ['Access point coverage and roaming', 'Switching and VLAN design for a site', 'Managing and monitoring devices from one place'],
  },
  {
    id: 'collaboration',
    name: 'Intelligent collaboration',
    summary: 'Interactive displays such as IdeaHub that combine video conferencing, whiteboarding and screen sharing for meeting rooms.',
    requirements: ['Hybrid meetings between rooms and remote staff', 'Simple wireless screen sharing', 'Whiteboarding that can be saved and shared'],
    demonstration: ['Joining and running a video meeting', 'Wireless projection from laptops and phones', 'Whiteboard annotation and sharing'],
  },
  {
    id: 'security',
    name: 'Smart security',
    summary: 'CCTV and surveillance systems for monitoring premises and reviewing recorded footage.',
    requirements: ['Coverage of entrances and key areas', 'Recording and retention of footage', 'Remote viewing for security staff'],
    demonstration: ['Camera placement and viewing', 'Recording and playback', 'How video storage is planned'],
  },
  {
    id: 'infrastructure',
    name: 'Infrastructure solutions',
    summary: 'Bringing computing, networking and collaboration together into an IT architecture that fits an organization’s needs.',
    requirements: ['A clear view of current infrastructure', 'A plan that matches budget and growth', 'Technologies that work well together'],
    demonstration: [
      'Mapping requirements to solution components',
      'Explaining how components connect',
      'Supporting technical proposals and planning',
    ],
  },
];

/** The general shape of an engagement, in the order it usually happens. */
export const ENGAGEMENT_STEPS = [
  { title: 'Understand the requirement', detail: 'Learn what the organization needs and what it already runs.' },
  { title: 'Demonstrate the solution', detail: 'Show how the relevant products address that need, in person or at an event.' },
  { title: 'Run a proof of concept', detail: 'Help set up a trial so the customer can test the solution in practice.' },
  { title: 'Support the proposal', detail: 'Answer technical questions and contribute to solution planning.' },
  { title: 'Follow up', detail: 'Support next steps such as deployment questions after a decision.' },
];

export const CONTRIBUTION = [
  'Product demonstrations and technical presentations',
  'Support for proof-of-concept activities',
  'Explaining solution capabilities to customers and internal teams',
  'Contributing to technical proposals and solution planning',
];
