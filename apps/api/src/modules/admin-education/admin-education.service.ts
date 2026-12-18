import { AppError } from '../../common/errors/app-error.js';
import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { isRecordNotFound } from '../../common/errors/prisma-errors.js';
import { fromDateOnly, toDateOnly, toIsoTimestamp } from '../../common/mapping/serialize.js';
import type { Education } from '../../generated/prisma/client.js';
import { type EducationDto, toEducationDto } from '../education/education.service.js';
import type { AdminEducationRepository } from './admin-education.repository.js';
import { type CreateEducationInput, educationRuleViolations, type UpdateEducationInput } from './admin-education.schema.js';

export const EDUCATION_NOT_FOUND_MESSAGE = 'Education record not found.';

export interface AdminEducationDto extends EducationDto {
  displayOrder: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

const toAdminEducationDto = (e: Education): AdminEducationDto => ({
  ...toEducationDto(e),
  displayOrder: e.displayOrder,
  published: e.published,
  createdAt: toIsoTimestamp(e.createdAt),
  updatedAt: toIsoTimestamp(e.updatedAt),
});

function toColumns<T extends UpdateEducationInput>({ startDate, endDate, ...rest }: T) {
  return {
    ...rest,
    ...(startDate !== undefined && { startDate: fromDateOnly(startDate) }),
    ...(endDate !== undefined && { endDate: fromDateOnly(endDate) }),
  };
}

async function orNotFound<T>(op: () => Promise<T>): Promise<T> {
  try {
    return await op();
  } catch (err) {
    if (isRecordNotFound(err)) throw AppError.notFound(EDUCATION_NOT_FOUND_MESSAGE);
    throw err;
  }
}

export interface AdminEducationService {
  list(): Promise<AdminEducationDto[]>;
  create(input: CreateEducationInput): Promise<AdminEducationDto>;
  update(id: string, input: UpdateEducationInput): Promise<AdminEducationDto>;
  delete(id: string): Promise<void>;
}

export function createAdminEducationService(repository: AdminEducationRepository): AdminEducationService {
  return {
    async list() {
      return (await withDatabaseErrors(() => repository.findAll())).map(toAdminEducationDto);
    },

    async create(input) {
      return withDatabaseErrors(async () => {
        const profileId = await repository.findPrimaryProfileId();
        if (!profileId) throw AppError.conflict('Create the profile before adding education.');
        return toAdminEducationDto(await repository.create({ ...toColumns(input), profileId }));
      });
    },

    async update(id, input) {
      return withDatabaseErrors(async () => {
        const current = await repository.findById(id);
        if (!current) throw AppError.notFound(EDUCATION_NOT_FOUND_MESSAGE);
        const issues = educationRuleViolations({
          startDate: input.startDate !== undefined ? input.startDate : toDateOnly(current.startDate),
          endDate: input.endDate !== undefined ? input.endDate : toDateOnly(current.endDate),
        });
        if (issues.length) throw AppError.validation(issues);
        return toAdminEducationDto(await orNotFound(() => repository.update(id, toColumns(input))));
      });
    },

    async delete(id) {
      await withDatabaseErrors(() => orNotFound(() => repository.delete(id)));
    },
  };
}
