/**
 * Development seed data. Every record is synthetic and labelled "[DEV]" or
 * "dev-" so it cannot be mistaken for real portfolio content.
 * Idempotent: records are upserted by fixed IDs or unique slugs.
 */
import { getPrisma } from '../src/integrations/prisma/prisma.client.js';
import type { TechnologyCategory } from '../src/generated/prisma/client.js';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Refusing to seed development data in production.');
}

const prisma = getPrisma();

const PROFILE_ID = '00000000-0000-4000-8000-000000000001';
const EXPERIENCE_IDS = ['00000000-0000-4000-8000-000000000101', '00000000-0000-4000-8000-000000000102'];
const EDUCATION_ID = '00000000-0000-4000-8000-000000000201';

const categories = [
  { name: 'Software Engineering', slug: 'software-engineering' },
  { name: 'Mobile Application Development', slug: 'mobile-application-development' },
  { name: 'Networking and Infrastructure', slug: 'networking-and-infrastructure' },
];

const technologies: { name: string; slug: string; category: TechnologyCategory }[] = [
  { name: 'TypeScript', slug: 'typescript', category: 'PROGRAMMING_LANGUAGE' },
  { name: 'React', slug: 'react', category: 'FRONTEND' },
  { name: 'Node.js', slug: 'nodejs', category: 'BACKEND' },
  { name: 'PostgreSQL', slug: 'postgresql', category: 'DATABASE' },
];

const skillCategories = [
  { name: '[DEV] Programming', skills: ['TypeScript', 'Python'] },
  { name: '[DEV] Networking', skills: ['VLANs', 'DHCP'] },
];

async function main() {
  await prisma.profile.upsert({
    where: { id: PROFILE_ID },
    update: {},
    create: {
      id: PROFILE_ID,
      fullName: '[DEV] Sample Profile',
      headline: '[DEV] Development seed profile',
      biography: 'Synthetic profile for local development. Not real content.',
      location: 'Example City',
      email: 'dev-profile@example.com',
    },
  });

  const categoryIds: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const row = await prisma.projectCategory.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, displayOrder: i },
    });
    categoryIds[c.slug] = row.id;
  }

  const technologyIds: Record<string, string> = {};
  for (const t of technologies) {
    technologyIds[t.slug] = (await prisma.technology.upsert({ where: { slug: t.slug }, update: {}, create: t })).id;
  }

  const projects = [
    {
      slug: 'dev-sample-web-app',
      title: '[DEV] Sample Web Application',
      categorySlug: 'software-engineering',
      status: 'COMPLETED' as const,
      featured: true,
      published: true,
      techs: ['typescript', 'react', 'nodejs', 'postgresql'],
    },
    {
      slug: 'dev-sample-mobile-app',
      title: '[DEV] Sample Mobile Application',
      categorySlug: 'mobile-application-development',
      status: 'PROTOTYPE' as const,
      featured: false,
      published: true,
      techs: ['typescript', 'react'],
    },
    {
      slug: 'dev-sample-draft',
      title: '[DEV] Sample Unpublished Draft',
      categorySlug: 'networking-and-infrastructure',
      status: 'CONCEPT' as const,
      featured: false,
      published: false,
      techs: [],
    },
  ];

  for (const [i, p] of projects.entries()) {
    const data = {
      title: p.title,
      shortDescription: 'Synthetic development project. Not real content.',
      overview: 'Synthetic overview used to exercise the public and admin APIs.',
      problemStatement: 'Example problem statement.',
      solution: 'Example solution.',
      contribution: 'Example contribution description.',
      categoryId: categoryIds[p.categorySlug] ?? null,
      status: p.status,
      featured: p.featured,
      published: p.published,
      publishedAt: p.published ? new Date('2026-01-01T00:00:00Z') : null,
      displayOrder: i,
    };
    const project = await prisma.project.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });

    // Replace children so re-running converges on the same state.
    await prisma.projectFeature.deleteMany({ where: { projectId: project.id } });
    await prisma.projectTechnology.deleteMany({ where: { projectId: project.id } });
    await prisma.projectFeature.createMany({
      data: [1, 2].map((n) => ({ projectId: project.id, title: `[DEV] Feature ${n}`, description: 'Synthetic feature.', displayOrder: n })),
    });
    await prisma.projectTechnology.createMany({
      data: p.techs.map((slug, order) => ({ projectId: project.id, technologyId: technologyIds[slug]!, displayOrder: order })),
    });
  }

  const experiences = [
    {
      id: EXPERIENCE_IDS[0]!,
      organization: '[DEV] Example Company',
      position: 'Example Engineer',
      employmentType: 'EMPLOYMENT' as const,
      startDate: new Date('2025-11-01'),
      endDate: null,
      currentlyWorking: true,
    },
    {
      id: EXPERIENCE_IDS[1]!,
      organization: '[DEV] Example Networks Ltd',
      position: 'Example Intern',
      employmentType: 'INTERNSHIP' as const,
      startDate: new Date('2024-09-01'),
      endDate: new Date('2024-11-30'),
      currentlyWorking: false,
    },
  ];
  for (const [i, e] of experiences.entries()) {
    const data = { ...e, profileId: PROFILE_ID, displayOrder: i, responsibilities: ['Synthetic responsibility.'], location: 'Example City' };
    await prisma.experience.upsert({ where: { id: e.id }, update: data, create: data });
  }

  const education = {
    id: EDUCATION_ID,
    profileId: PROFILE_ID,
    institution: '[DEV] Example University',
    qualification: 'BSc. Example Engineering',
    grade: 'Example Grade',
    startDate: new Date('2021-09-01'),
    endDate: new Date('2025-07-31'),
  };
  await prisma.education.upsert({ where: { id: EDUCATION_ID }, update: education, create: education });

  for (const [i, sc] of skillCategories.entries()) {
    const category = await prisma.skillCategory.upsert({ where: { name: sc.name }, update: {}, create: { name: sc.name, displayOrder: i } });
    for (const [order, name] of sc.skills.entries()) {
      await prisma.skill.upsert({
        where: { categoryId_name: { categoryId: category.id, name } },
        update: {},
        create: { categoryId: category.id, name, displayOrder: order },
      });
    }
  }

  console.log('Development seed complete.');
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
