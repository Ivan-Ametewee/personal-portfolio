import { withDatabaseErrors } from '../../common/errors/database-error.js';
import { type Mapper, toDateOnly, toStringArray } from '../../common/mapping/serialize.js';
import type { EmploymentType, Experience } from '../../generated/prisma/client.js';
import type { ExperienceRepository } from './experience.repository.js';

export interface ExperienceDto {
  id: string;
  organization: string;
  position: string;
  employmentType: EmploymentType;
  location: string | null;
  description: string | null;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
  startDate: string;
  endDate: string | null;
  current: boolean;
}

export const toExperienceDto: Mapper<Experience, ExperienceDto> = (e) => ({
  id: e.id,
  organization: e.organization,
  position: e.position,
  employmentType: e.employmentType,
  location: e.location,
  description: e.description,
  responsibilities: toStringArray(e.responsibilities),
  achievements: toStringArray(e.achievements),
  technologies: toStringArray(e.technologies),
  startDate: toDateOnly(e.startDate),
  endDate: toDateOnly(e.endDate),
  current: e.currentlyWorking,
});

export interface ExperienceService {
  listPublished(): Promise<ExperienceDto[]>;
}

export function createExperienceService(repository: ExperienceRepository): ExperienceService {
  return {
    async listPublished() {
      return (await withDatabaseErrors(() => repository.findPublished())).map(toExperienceDto);
    },
  };
}
