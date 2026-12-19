import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { PROFICIENCY_LABELS, useSkillCategories } from '../skills.api';

export function SkillsSection() {
  const categories = useSkillCategories();

  return (
    <section id="skills" aria-labelledby="skills-heading" className="container-page scroll-mt-24 pt-section">
      <h2 id="skills-heading" className="text-3xl font-semibold">
        Skills
      </h2>
      <p className="mt-3 max-w-reading text-muted-foreground">
        Labels describe how I have used each skill. They are not certifications.
      </p>
      <div className="mt-8">
        {categories.isPending && <LoadingState label="Loading skills…" />}
        {categories.isError && <ErrorState title="Skills could not be loaded" error={categories.error} onRetry={() => void categories.refetch()} />}
        {categories.data?.length === 0 && <EmptyState title="No skills published yet" />}
        {categories.data && categories.data.length > 0 && (
          <div className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {categories.data.map((category) => (
              <section key={category.id} aria-labelledby={`skills-${category.id}`}>
                <h3 id={`skills-${category.id}`} className="text-lg font-semibold">
                  {category.name}
                </h3>
                <ul className="mt-3 border-t">
                  {category.skills.map((skill) => (
                    <li key={skill.id} className="flex items-baseline justify-between gap-4 border-b py-2.5">
                      <span>{skill.name}</span>
                      {skill.proficiencyLevel && (
                        <span className="text-right text-sm text-muted-foreground">{PROFICIENCY_LABELS[skill.proficiencyLevel]}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
