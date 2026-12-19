export type ProjectStatus = 'CONCEPT' | 'IN_PROGRESS' | 'PROTOTYPE' | 'COMPLETED' | 'MAINTENANCE' | 'ARCHIVED';

export type ProjectImage = { url: string; altText: string | null };

/** Item of GET /projects and GET /projects/featured. */
export type ProjectSummary = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  category: { name: string; slug: string } | null;
  status: ProjectStatus;
  featured: boolean;
  coverImage: ProjectImage | null;
  technologies: { name: string; slug: string }[];
  startDate: string | null;
  endDate: string | null;
};

/** Item of GET /project-categories. */
export type ProjectCategory = { id: string; name: string; slug: string; description: string | null };

/** Catalogue filters, mirrored in the page URL. */
export type ProjectListFilters = { category?: string; search?: string };

export type ProjectType = 'PERSONAL' | 'ACADEMIC' | 'PROFESSIONAL' | 'CLIENT' | 'EXPERIMENTAL';

export type TechnologyCategory =
  | 'PROGRAMMING_LANGUAGE'
  | 'FRONTEND'
  | 'BACKEND'
  | 'DATABASE'
  | 'MOBILE'
  | 'NETWORKING'
  | 'EMBEDDED_SYSTEMS'
  | 'CLOUD_INFRASTRUCTURE'
  | 'MONITORING'
  | 'DEVELOPMENT_TOOLS'
  | 'AI_DATA'
  | 'PAYMENT_INTEGRATION'
  | 'OTHER';

/** GET /projects/:slug. Optional text is null and optional lists are empty when not provided. */
export type ProjectDetail = Omit<ProjectSummary, 'coverImage' | 'technologies'> & {
  overview: string;
  problemStatement: string | null;
  objectives: string[];
  solution: string | null;
  contribution: string | null;
  architecture: string | null;
  implementationDetails: string | null;
  challenges: string[];
  lessonsLearned: string[];
  projectType: ProjectType;
  technologies: { name: string; slug: string; category: TechnologyCategory }[];
  features: { title: string; description: string | null; displayOrder: number }[];
  media: { url: string; altText: string | null; caption: string | null }[];
  demo: { enabled: true; type: 'INTERACTIVE' | 'VIDEO' | 'SCREENSHOTS'; path: string | null } | null;
  repositoryUrl: string | null;
  liveUrl: string | null;
  publishedAt: string | null;
};
