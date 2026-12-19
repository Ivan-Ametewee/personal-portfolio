import { describe, expect, it } from 'vitest';
import {
  type AdminEducation,
  EMPTY_EDUCATION_FORM,
  educationFormSchema,
  toEducationBody,
  toEducationFormValues,
} from '@/features/admin-education/education-form.schema';
import {
  type AdminExperience,
  EMPTY_EXPERIENCE_FORM,
  experienceFormSchema,
  toExperienceBody,
  toExperienceFormValues,
} from '@/features/admin-experience/experience-form.schema';
import { type AdminProfile, profileFormSchema, toProfileBody, toProfileFormValues } from '@/features/admin-profile/profile-form.schema';
import { type AdminSkill, emptySkillForm, skillFormSchema, toSkillBody, toSkillFormValues } from '@/features/admin-skills/skill-form.schema';
import {
  type AdminTechnology,
  EMPTY_TECHNOLOGY_FORM,
  technologyFormSchema,
  toTechnologyBody,
  toTechnologyFormValues,
} from '@/features/admin-technologies/technology-form.schema';

/** Error messages by field path, for compact assertions. */
function errors(result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  return Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join('.'), i.message]));
}

const STAMPS = { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-02T00:00:00Z' };

describe('education form', () => {
  const valid = { ...EMPTY_EDUCATION_FORM, institution: 'University of Ghana', qualification: 'BSc Computer Engineering' };

  it('requires the institution and qualification', () => {
    expect(errors(educationFormSchema.safeParse(EMPTY_EDUCATION_FORM))).toEqual({
      institution: 'Institution is required.',
      qualification: 'Qualification is required.',
    });
    expect(educationFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects an end date before the start date and a negative display order', () => {
    const result = educationFormSchema.safeParse({ ...valid, startDate: '2024-09-01', endDate: '2024-01-01', displayOrder: '-1' });
    expect(errors(result)).toEqual({
      endDate: 'End date cannot be before the start date.',
      displayOrder: 'Display order must be a whole number of 0 or more.',
    });
  });

  it('maps a record to form values and back, sending blanks as null', () => {
    const record: AdminEducation = {
      id: 'e1',
      institution: 'University of Ghana',
      qualification: 'BSc',
      specialization: null,
      grade: 'First class',
      description: null,
      startDate: '2020-09-01',
      endDate: null,
      displayOrder: 2,
      published: false,
      ...STAMPS,
    } as AdminEducation;
    const values = toEducationFormValues(record);
    expect(values).toMatchObject({ specialization: '', endDate: '', displayOrder: '2' });
    expect(toEducationBody({ ...values, institution: '  University of Ghana  ' })).toEqual({
      institution: 'University of Ghana',
      qualification: 'BSc',
      specialization: null,
      grade: 'First class',
      description: null,
      startDate: '2020-09-01',
      endDate: null,
      published: false,
      displayOrder: 2,
    });
  });
});

describe('experience form', () => {
  const valid = { ...EMPTY_EXPERIENCE_FORM, organization: 'Vobiss Solutions', position: 'Intern', startDate: '2024-09-01', endDate: '2024-11-30' };

  it('enforces the current-position and date rules', () => {
    expect(experienceFormSchema.safeParse(valid).success).toBe(true);
    expect(errors(experienceFormSchema.safeParse({ ...valid, current: true }))).toEqual({ endDate: 'A current position cannot have an end date.' });
    expect(errors(experienceFormSchema.safeParse({ ...valid, endDate: '' }))).toEqual({
      endDate: 'An end date is required unless the position is current.',
    });
    expect(errors(experienceFormSchema.safeParse({ ...valid, endDate: '2024-01-01' }))).toEqual({
      endDate: 'End date cannot be before the start date.',
    });
    expect(experienceFormSchema.safeParse({ ...valid, current: true, endDate: '' }).success).toBe(true);
  });

  it('limits list fields to 50 entries', () => {
    const many = Array.from({ length: 51 }, (_, i) => `Item ${i}`).join('\n');
    expect(errors(experienceFormSchema.safeParse({ ...valid, achievements: many }))).toEqual({ achievements: 'Achievements: at most 50 entries.' });
  });

  it('turns one-per-line text into lists and drops the end date of a current role', () => {
    const body = toExperienceBody({ ...valid, current: true, endDate: '2024-11-30', responsibilities: ' Monitoring \n\n Support ', location: ' ' });
    expect(body).toMatchObject({ responsibilities: ['Monitoring', 'Support'], achievements: [], endDate: null, location: null, displayOrder: 0 });
  });

  it('round-trips a stored record', () => {
    const record = {
      id: 'x1',
      organization: 'Org',
      position: 'Role',
      employmentType: 'INTERNSHIP',
      location: null,
      description: 'Did things.',
      responsibilities: ['A', 'B'],
      achievements: [],
      technologies: ['LibreNMS'],
      startDate: '2023-11-01',
      endDate: '2023-12-20',
      current: false,
      displayOrder: 1,
      published: true,
      ...STAMPS,
    } as unknown as AdminExperience;
    const body = toExperienceBody(toExperienceFormValues(record));
    expect(body).toMatchObject({
      responsibilities: ['A', 'B'],
      technologies: ['LibreNMS'],
      endDate: '2023-12-20',
      location: null,
      employmentType: 'INTERNSHIP',
    });
  });
});

describe('profile form', () => {
  const profile: AdminProfile = {
    id: 'p1',
    fullName: 'Sample Person',
    headline: 'Engineer',
    biography: null,
    email: 'person@example.com',
    location: null,
    githubUrl: null,
    linkedinUrl: 'https://www.linkedin.com/in/sample',
    websiteUrl: null,
    ...STAMPS,
  };

  it('accepts blank optional links but rejects malformed ones', () => {
    const values = toProfileFormValues(profile);
    expect(profileFormSchema.safeParse(values).success).toBe(true);
    const bad = errors(profileFormSchema.safeParse({ ...values, githubUrl: 'not a url', email: 'nope', fullName: ' ' }));
    expect(Object.keys(bad).sort()).toEqual(['email', 'fullName', 'githubUrl']);
  });

  it('sends cleared fields as null so the API removes them', () => {
    expect(toProfileBody({ ...toProfileFormValues(profile), linkedinUrl: '  ', email: '' })).toEqual({
      fullName: 'Sample Person',
      headline: 'Engineer',
      biography: null,
      email: null,
      location: null,
      githubUrl: null,
      linkedinUrl: null,
      websiteUrl: null,
    });
  });
});

describe('skill form', () => {
  it('requires a name and category', () => {
    expect(errors(skillFormSchema.safeParse(emptySkillForm()))).toEqual({ name: 'Name is required.', categoryId: 'Choose a category.' });
  });

  it('maps a stored skill to a request body', () => {
    const skill: AdminSkill = {
      id: 's1',
      name: 'TypeScript',
      description: null,
      proficiencyLevel: 'HANDS_ON_EXPERIENCE',
      category: { id: 'c1', name: 'Programming' },
      displayOrder: 3,
      published: true,
      ...STAMPS,
    };
    expect(toSkillBody(toSkillFormValues(skill))).toEqual({
      name: 'TypeScript',
      categoryId: 'c1',
      proficiencyLevel: 'HANDS_ON_EXPERIENCE',
      description: null,
      displayOrder: 3,
      published: true,
    });
  });
});

describe('technology form', () => {
  const schema = technologyFormSchema({ names: new Set(['react']), slugs: new Set(['react']) });

  it('catches duplicate names case-insensitively and duplicate slugs', () => {
    expect(errors(schema.safeParse({ ...EMPTY_TECHNOLOGY_FORM, name: ' React ', slug: 'react' }))).toEqual({
      name: 'A technology with this name already exists.',
      slug: 'A technology with this slug already exists.',
    });
    expect(schema.safeParse({ ...EMPTY_TECHNOLOGY_FORM, name: 'Vue', slug: 'vue' }).success).toBe(true);
  });

  it('rejects slugs with capitals or spaces', () => {
    expect(Object.keys(errors(schema.safeParse({ ...EMPTY_TECHNOLOGY_FORM, name: 'Next', slug: 'Next JS' })))).toEqual(['slug']);
  });

  it('maps a stored technology to a request body', () => {
    const tech = {
      id: 't1',
      name: 'Grafana',
      slug: 'grafana',
      category: 'MONITORING',
      iconUrl: null,
      websiteUrl: 'https://grafana.com',
      projectCount: 0,
      ...STAMPS,
    } as AdminTechnology;
    expect(toTechnologyBody(toTechnologyFormValues(tech))).toEqual({
      name: 'Grafana',
      slug: 'grafana',
      category: 'MONITORING',
      iconUrl: null,
      websiteUrl: 'https://grafana.com',
    });
  });
});
