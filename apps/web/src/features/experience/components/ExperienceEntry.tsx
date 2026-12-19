import { splitParagraphs } from '@/lib/paragraphs';
import { EMPLOYMENT_TYPE_LABELS } from '../experience.api';
import type { Experience } from '../experience.types';
import { CurrentRoleBadge } from './CurrentRoleBadge';
import { ExperienceDates } from './ExperienceDates';

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 marker:text-primary">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function ExperienceEntry({ experience }: { experience: Experience }) {
  return (
    <article className="grid gap-3 border-t py-10 md:grid-cols-[12rem_1fr] md:gap-8">
      <div className="space-y-1">
        <ExperienceDates experience={experience} />
        {experience.location && <p className="text-sm text-muted-foreground">{experience.location}</p>}
      </div>
      <div className="max-w-reading">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 className="text-xl font-semibold">{experience.position}</h2>
          {experience.current && <CurrentRoleBadge />}
        </div>
        <p className="mt-1">
          {experience.organization}
          {experience.employmentType !== 'EMPLOYMENT' && (
            <span className="text-muted-foreground">, {EMPLOYMENT_TYPE_LABELS[experience.employmentType].toLowerCase()}</span>
          )}
        </p>
        <div className="mt-5 space-y-5 leading-relaxed">
          {splitParagraphs(experience.description).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <DetailList title="Responsibilities" items={experience.responsibilities} />
          <DetailList title="Achievements" items={experience.achievements} />
          {experience.technologies.length > 0 && (
            <p className="text-sm">
              <span className="text-muted-foreground">Technologies: </span>
              {experience.technologies.join(', ')}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
