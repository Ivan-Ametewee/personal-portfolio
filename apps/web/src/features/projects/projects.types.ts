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
