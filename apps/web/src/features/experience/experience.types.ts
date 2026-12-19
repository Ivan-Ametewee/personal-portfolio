export type EmploymentType = 'EMPLOYMENT' | 'INTERNSHIP' | 'NATIONAL_SERVICE' | 'CONTRACT' | 'OTHER';

/** Item of GET /experience (most recent first). */
export type Experience = {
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
};
