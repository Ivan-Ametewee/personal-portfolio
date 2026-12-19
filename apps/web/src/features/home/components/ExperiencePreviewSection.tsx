import { Link } from 'react-router';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { CurrentRoleBadge } from '@/features/experience/components/CurrentRoleBadge';
import { ExperienceDates } from '@/features/experience/components/ExperienceDates';
import { EMPLOYMENT_TYPE_LABELS, useExperience } from '@/features/experience/experience.api';

const PREVIEW_COUNT = 3;

export function ExperiencePreviewSection() {
  const experience = useExperience();

  return (
    <section aria-labelledby="experience-heading" className="container-page pt-section">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="experience-heading" className="text-3xl font-semibold">
          Experience
        </h2>
        <Link to="/experience" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Full experience
        </Link>
      </div>
      <div className="mt-10">
        {experience.isPending && <LoadingState label="Loading experience…" />}
        {experience.isError && (
          <ErrorState title="Experience could not be loaded" error={experience.error} onRetry={() => void experience.refetch()} />
        )}
        {experience.data?.length === 0 && <EmptyState title="No experience published yet" />}
        {experience.data && experience.data.length > 0 && (
          <ol className="border-b">
            {experience.data.slice(0, PREVIEW_COUNT).map((item) => (
              <li key={item.id} className="grid gap-2 border-t py-6 md:grid-cols-[12rem_1fr] md:gap-8">
                <ExperienceDates experience={item} />
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <h3 className="text-lg font-semibold">{item.position}</h3>
                    {item.current && <CurrentRoleBadge />}
                  </div>
                  <p className="mt-1">
                    {item.organization}
                    {/* Regular employment is the default and goes unstated. */}
                    {item.employmentType !== 'EMPLOYMENT' && (
                      <span className="text-muted-foreground">, {EMPLOYMENT_TYPE_LABELS[item.employmentType].toLowerCase()}</span>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
