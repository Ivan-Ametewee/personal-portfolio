/** Item of GET /education. */
export type Education = {
  id: string;
  institution: string;
  qualification: string;
  specialization: string | null;
  grade: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
};
