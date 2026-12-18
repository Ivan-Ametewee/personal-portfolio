import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { type Mapper, toDateOnly } from '../../common/mapping/serialize.js';
import type { Education } from '../../generated/prisma/client.js';
import type { EducationRepository } from './education.repository.js';

export interface EducationDto {
  id: string;
  institution: string;
  qualification: string;
  specialization: string | null;
  grade: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
}

export const toEducationDto: Mapper<Education, EducationDto> = (e) => ({
  id: e.id,
  institution: e.institution,
  qualification: e.qualification,
  specialization: e.specialization,
  grade: e.grade,
  startDate: toDateOnly(e.startDate),
  endDate: toDateOnly(e.endDate),
  description: e.description,
});

export interface EducationService {
  listPublished(): Promise<EducationDto[]>;
}

export function createEducationService(repository: EducationRepository): EducationService {
  return {
    async listPublished() {
      return (await withDatabaseErrors(() => repository.findPublished())).map(toEducationDto);
    },
  };
}
