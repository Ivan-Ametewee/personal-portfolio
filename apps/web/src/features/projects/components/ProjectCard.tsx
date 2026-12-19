import { Link } from 'react-router';
import type { ProjectSummary } from '../projects.types';
import { ProjectStatusBadge } from './ProjectStatusBadge';

const MAX_TECHNOLOGIES = 4;

/** A project summary whose title links to the case study; the whole card is the link's hit area. */
export function ProjectCard({ project, headingLevel: Heading = 'h3' }: { project: ProjectSummary; headingLevel?: 'h2' | 'h3' }) {
  const technologies = project.technologies.slice(0, MAX_TECHNOLOGIES).map((tech) => tech.name);
  const hiddenCount = project.technologies.length - technologies.length;

  return (
    <article className="group relative flex w-full flex-col gap-3 border-t-2 border-foreground pt-5 focus-within:outline-none">
      {project.coverImage && (
        <img
          src={project.coverImage.url}
          alt={project.coverImage.altText ?? ''}
          loading="lazy"
          className="aspect-video w-full rounded-md border object-cover"
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ProjectStatusBadge status={project.status} />
        {project.category && <span className="text-sm text-muted-foreground">{project.category.name}</span>}
      </div>
      <Heading className="text-xl font-semibold">
        <Link
          to={`/projects/${project.slug}`}
          className="rounded-sm decoration-primary decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 focus-visible:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {project.title}
        </Link>
      </Heading>
      <p className="text-muted-foreground">{project.shortDescription}</p>
      {technologies.length > 0 && (
        <p className="mt-auto text-sm">
          <span className="sr-only">Technologies: </span>
          {technologies.join(', ')}
          {hiddenCount > 0 && <span className="text-muted-foreground"> and {hiddenCount} more</span>}
        </p>
      )}
    </article>
  );
}
