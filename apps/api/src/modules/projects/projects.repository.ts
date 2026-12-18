import { MAX_PAGE_SIZE } from '../../common/pagination/cursor.js';
import type { Prisma, PrismaClient, ProjectStatus } from '../../generated/prisma/client.js';
import { getPrisma } from '../../integrations/prisma/prisma.client.js';

const publicImages = {
  where: { visibility: 'PUBLIC', mediaType: 'IMAGE' },
  orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
} satisfies Prisma.Project$mediaAssetsArgs;

const orderedTechnologies = {
  include: { technology: true },
  orderBy: [{ displayOrder: 'asc' }, { technologyId: 'asc' }],
} satisfies Prisma.Project$technologiesArgs;

const summaryInclude = {
  category: true,
  technologies: orderedTechnologies,
  mediaAssets: { ...publicImages, take: 1 },
} satisfies Prisma.ProjectInclude;

const detailInclude = {
  category: true,
  technologies: orderedTechnologies,
  features: { orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }] },
  mediaAssets: publicImages,
} satisfies Prisma.ProjectInclude;

export type ProjectSummaryRecord = Prisma.ProjectGetPayload<{ include: typeof summaryInclude }>;
export type ProjectDetailRecord = Prisma.ProjectGetPayload<{ include: typeof detailInclude }>;

export interface ProjectFilters {
  category?: string;
  featured?: boolean;
  status?: ProjectStatus;
  technology?: string;
  search?: string;
}

/** Position of the last item seen, matching the catalogue ordering. */
export interface ProjectCursor {
  displayOrder: number;
  id: string;
}

export interface ProjectRepository {
  /** Up to `limit + 1` published projects after `cursor`, so callers can detect a next page. */
  findPublished(filters: ProjectFilters, limit: number, cursor?: ProjectCursor): Promise<ProjectSummaryRecord[]>;
  findFeatured(): Promise<ProjectSummaryRecord[]>;
  findPublishedBySlug(slug: string): Promise<ProjectDetailRecord | null>;
}

/** Visibility rule for every public query: published and not archived. */
export const PUBLIC_PROJECT_WHERE = {
  published: true,
  status: { not: 'ARCHIVED' },
} satisfies Prisma.ProjectWhereInput;

export const CATALOGUE_ORDER = [{ displayOrder: 'asc' }, { id: 'asc' }] satisfies Prisma.ProjectOrderByWithRelationInput[];

/** Filter and keyset-cursor conditions shared by the public and administrative listings. */
export function projectListConditions(filters: ProjectFilters, cursor?: ProjectCursor): Prisma.ProjectWhereInput[] {
  const and: Prisma.ProjectWhereInput[] = [];
  if (filters.category) and.push({ category: { slug: filters.category } });
  if (filters.featured !== undefined) and.push({ featured: filters.featured });
  if (filters.status) and.push({ status: filters.status });
  if (filters.technology) and.push({ technologies: { some: { technology: { slug: filters.technology } } } });
  if (filters.search) {
    and.push({
      OR: [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { shortDescription: { contains: filters.search, mode: 'insensitive' } },
      ],
    });
  }
  if (cursor) {
    and.push({
      OR: [{ displayOrder: { gt: cursor.displayOrder } }, { displayOrder: cursor.displayOrder, id: { gt: cursor.id } }],
    });
  }
  return and;
}

export function buildPublishedWhere(filters: ProjectFilters, cursor?: ProjectCursor): Prisma.ProjectWhereInput {
  return { AND: [PUBLIC_PROJECT_WHERE, ...projectListConditions(filters, cursor)] };
}

/** `prisma` is resolved per query so building the app never requires a database. */
export function createProjectRepository(prisma?: Pick<PrismaClient, 'project'>): ProjectRepository {
  const db = () => prisma ?? getPrisma();
  return {
    findPublished: (filters, limit, cursor) =>
      db().project.findMany({
        where: buildPublishedWhere(filters, cursor),
        include: summaryInclude,
        orderBy: CATALOGUE_ORDER,
        take: limit + 1,
      }),

    findFeatured: () =>
      db().project.findMany({
        where: { AND: [PUBLIC_PROJECT_WHERE, { featured: true }] },
        include: summaryInclude,
        orderBy: CATALOGUE_ORDER,
        take: MAX_PAGE_SIZE,
      }),

    findPublishedBySlug: (slug) =>
      db().project.findFirst({ where: { AND: [PUBLIC_PROJECT_WHERE, { slug }] }, include: detailInclude }),
  };
}
