import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound, isUniqueViolation } from '../../common/errors/prisma-errors.js';
import { toIsoTimestamp } from '../../common/mapping/serialize.js';
import type { TechnologyCategory } from '../../generated/prisma/client.js';
import type { AdminTechnologyRecord, AdminTechnologyRepository } from './admin-technologies.repository.js';
import type { CreateTechnologyInput, UpdateTechnologyInput } from './admin-technologies.schema.js';

export const TECHNOLOGY_NOT_FOUND_MESSAGE = 'Technology not found.';

export interface AdminTechnologyDto {
  id: string;
  name: string;
  slug: string;
  category: TechnologyCategory;
  iconUrl: string | null;
  websiteUrl: string | null;
  /** Projects currently using the technology; deletion is refused while non-zero. */
  projectCount: number;
  createdAt: string;
  updatedAt: string;
}

const toAdminTechnologyDto = (t: AdminTechnologyRecord): AdminTechnologyDto => ({
  id: t.id,
  name: t.name,
  slug: t.slug,
  category: t.category,
  iconUrl: t.iconUrl,
  websiteUrl: t.websiteUrl,
  projectCount: t._count.projects,
  createdAt: toIsoTimestamp(t.createdAt),
  updatedAt: toIsoTimestamp(t.updatedAt),
});

export interface AdminTechnologyService {
  list(): Promise<AdminTechnologyDto[]>;
  create(input: CreateTechnologyInput): Promise<AdminTechnologyDto>;
  update(id: string, input: UpdateTechnologyInput): Promise<AdminTechnologyDto>;
  delete(id: string): Promise<void>;
}

async function write(op: () => Promise<AdminTechnologyRecord>) {
  try {
    return toAdminTechnologyDto(await op());
  } catch (err) {
    if (isUniqueViolation(err)) throw AppError.conflict('A technology with this name or slug already exists.');
    if (isRecordNotFound(err)) throw AppError.notFound(TECHNOLOGY_NOT_FOUND_MESSAGE);
    throw err;
  }
}

export function createAdminTechnologyService(repository: AdminTechnologyRepository): AdminTechnologyService {
  return {
    async list() {
      return (await withDatabaseErrors(() => repository.findAll())).map(toAdminTechnologyDto);
    },
    create: (input) => withDatabaseErrors(() => write(() => repository.create(input))),
    update: (id, input) => withDatabaseErrors(() => write(() => repository.update(id, input))),
    async delete(id) {
      await withDatabaseErrors(async () => {
        const links = await repository.countProjectLinks(id);
        if (links === null) throw AppError.notFound(TECHNOLOGY_NOT_FOUND_MESSAGE);
        // Deleting would silently strip the technology from projects (ON DELETE CASCADE).
        if (links > 0) {
          throw AppError.conflict(`Technology is used by ${links} project(s). Remove it from those projects first.`);
        }
        try {
          await repository.delete(id);
        } catch (err) {
          if (isRecordNotFound(err)) throw AppError.notFound(TECHNOLOGY_NOT_FOUND_MESSAGE);
          throw err;
        }
      });
    },
  };
}
