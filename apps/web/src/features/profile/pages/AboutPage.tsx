import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { PageHeader } from '@/components/shared/PageHeader';
import { EducationList } from '@/features/education/components/EducationList';
import { usePageMeta } from '@/lib/seo/use-page-meta';
import { useEducation } from '@/features/education/education.api';
import { SkillsSection } from '@/features/skills/components/SkillsSection';
import { biographyParagraphs, useProfile } from '../profile.api';

function BiographySection() {
  const profile = useProfile();
  const paragraphs = biographyParagraphs(profile.data?.biography ?? null);

  return (
    <section aria-labelledby="background-heading" className="container-page pt-12">
      <h2 id="background-heading" className="sr-only">
        Background
      </h2>
      {profile.isPending && <LoadingState label="Loading profile…" />}
      {profile.isError && <ErrorState title="The profile could not be loaded" error={profile.error} onRetry={() => void profile.refetch()} />}
      {profile.data && (
        <div className="max-w-reading space-y-5 text-lg leading-relaxed">
          <p className="font-medium text-primary">{profile.data.headline}</p>
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {profile.data.location && <p className="text-base text-muted-foreground">Based in {profile.data.location}.</p>}
        </div>
      )}
    </section>
  );
}

function EducationSection() {
  const education = useEducation();

  return (
    <section aria-labelledby="education-heading" className="container-page pt-section">
      <h2 id="education-heading" className="text-3xl font-semibold">
        Education
      </h2>
      <div className="mt-8">
        {education.isPending && <LoadingState label="Loading education…" />}
        {education.isError && (
          <ErrorState title="Education could not be loaded" error={education.error} onRetry={() => void education.refetch()} />
        )}
        {education.data?.length === 0 && <EmptyState title="No education records published yet" />}
        {education.data && education.data.length > 0 && <EducationList items={education.data} />}
      </div>
    </section>
  );
}

export function AboutPage() {
  usePageMeta({ title: 'About', path: '/about', description: 'Background, skills and education.' });
  return (
    <div className="pb-section">
      <PageHeader title="About" />
      <BiographySection />
      <SkillsSection />
      <EducationSection />
    </div>
  );
}
