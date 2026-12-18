import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound } from '../../common/errors/prisma-errors.js';
import { fromDateOnly, toDateOnly, toIsoTimestamp } from '../../common/mapping/serialize.js';
import type { Experience } from '../../generated/prisma/client.js';
import { type ExperienceDto, toExperienceDto } from '../experience/experience.service.js';
import type { AdminExperienceRepository } from './admin-experience.repository.js';
import {
  type CreateExperienceInput,
  experienceRuleViolations,
  type UpdateExperienceInput,
} from './admin-experience.schema.js';

export const EXPERIENCE_NOT_FOUND_MESSAGE = 'Experience record not found.';

export interface AdminExperienceDto extends ExperienceDto {
  displayOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

const toAdminExperienceDto = (e: Experience): AdminExperienceDto => ({
  ...toExperienceDto(e),
  displayOrder: e.displayOrder,
  published: e.published,
  createdAt: toIsoTimestamp(e.createdAt),
  updatedAt: toIsoTimestamp(e.updatedAt),
});

/** Maps API field names and date strings onto columns, leaving omitted fields omitted. */
function toColumns<T extends UpdateExperienceInput>({ current, startDate, endDate, ...rest }: T) {
  return {
    ...rest,
    ...(current !== undefined && { currentlyWorking: current }),
    ...(startDate !== undefined && { startDate: fromDateOnly(startDate) }),
    ...(endDate !== undefined && { endDate: fromDateOnly(endDate) }),
  };
}

async function orNotFound<T>(op: () => Promise<T>): Promise<T> {
  try {
    return await op();
  } catch (err) {
    if (isRecordNotFound(err)) throw AppError.notFound(EXPERIENCE_NOT_FOUND_MESSAGE);
    throw err;
  }
}

export interface AdminExperienceService {
  list(): Promise<AdminExperienceDto[]>;
  create(input: CreateExperienceInput): Promise<AdminExperienceDto>;
  update(id: string, input: UpdateExperienceInput): Promise<AdminExperienceDto>;
  delete(id: string): Promise<void>;
}

export function createAdminExperienceService(repository: AdminExperienceRepository): AdminExperienceService {
  return {
    async list() {
      return (await withDatabaseErrors(() => repository.findAll())).map(toAdminExperienceDto);
    },

    async create(input) {
      return withDatabaseErrors(async () => {
        const profileId = await repository.findPrimaryProfileId();
        if (!profileId) throw AppError.conflict('Create the profile before adding experience.');
        const data = { ...toColumns(input), startDate: fromDateOnly(input.startDate), profileId };
        return toAdminExperienceDto(await repository.create(data));
      });
    },

    async update(id, input) {
      return withDatabaseErrors(async () => {
        const current = await repository.findById(id);
        if (!current) throw AppError.notFound(EXPERIENCE_NOT_FOUND_MESSAGE);
        const issues = experienceRuleViolations({
          startDate: input.startDate ?? toDateOnly(current.startDate),
          endDate: input.endDate !== undefined ? input.endDate : toDateOnly(current.endDate),
          current: input.current ?? current.currentlyWorking,
        });
        if (issues.length) throw AppError.validation(issues);
        return toAdminExperienceDto(await orNotFound(() => repository.update(id, toColumns(input))));
      });
    },

    async delete(id) {
      await withDatabaseErrors(() => orNotFound(() => repository.delete(id)));
    },
  };
}
