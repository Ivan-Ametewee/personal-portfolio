import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { PageHeader } from '@/components/shared/PageHeader';
import { usePageMeta } from '@/lib/seo/use-page-meta';
import { ExperienceEntry } from '../components/ExperienceEntry';
import { useExperience } from '../experience.api';

export function ExperiencePage() {
  const experience = useExperience();
  usePageMeta({ title: 'Experience', path: '/experience', description: 'Roles, internships and service, most recent first.' });

  return (
    <div className="pb-section">
      <PageHeader title="Experience" description="Roles, internships and service, most recent first." />
      <div className="container-page pt-12">
        {experience.isPending && <LoadingState label="Loading experience…" />}
        {experience.isError && (
          <ErrorState title="Experience could not be loaded" error={experience.error} onRetry={() => void experience.refetch()} />
        )}
        {experience.data?.length === 0 && <EmptyState title="No experience published yet" />}
        {experience.data && experience.data.length > 0 && (
          <ol className="border-b">
            {experience.data.map((item) => (
              <li key={item.id}>
                <ExperienceEntry experience={item} />
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
