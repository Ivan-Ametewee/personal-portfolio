import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { formatDateRange } from '@/lib/formatters';
import { splitParagraphs } from '@/lib/paragraphs';
import { safeHref } from '@/lib/safe-href';
import { PROJECT_TYPE_LABELS, TECHNOLOGY_CATEGORY_LABELS } from '../project-status';
import type { ProjectDetail, TechnologyCategory } from '../projects.types';
import { ProjectStatusBadge } from './ProjectStatusBadge';

/** Internal demo routes only: a single leading slash, never a protocol-relative or external URL. */
function demoRoute(demo: ProjectDetail['demo']): string | null {
  if (demo?.type !== 'INTERACTIVE' || !demo.path) return null;
  return /^\/(?!\/)/.test(demo.path) ? demo.path : null;
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="scroll-mt-24">
      <h2 id={id} className="text-2xl font-semibold">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

function Paragraphs({ text }: { text: string | null }) {
  return splitParagraphs(text).map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function groupTechnologies(technologies: ProjectDetail['technologies']) {
  const groups = new Map<TechnologyCategory, string[]>();
  for (const tech of technologies) groups.set(tech.category, [...(groups.get(tech.category) ?? []), tech.name]);
  return [...groups];
}

export function ProjectDetailView({ project }: { project: ProjectDetail }) {
  const repository = safeHref(project.repositoryUrl);
  const live = safeHref(project.liveUrl);
  const demo = demoRoute(project.demo);
  const dates = formatDateRange(project.startDate, project.endDate, project.status === 'IN_PROGRESS' && !project.endDate);
  const features = [...project.features].sort((a, b) => a.displayOrder - b.displayOrder);
  const technologyGroups = groupTechnologies(project.technologies);

  return (
    <article className="pb-section">
      <header className="container-page pt-12">
        <Link to="/projects" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          All projects
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <ProjectStatusBadge status={project.status} />
          <span>{PROJECT_TYPE_LABELS[project.projectType]}</span>
          {project.category && <span>{project.category.name}</span>}
          {dates && <span className="tabular-nums">{dates}</span>}
        </div>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold sm:text-5xl">{project.title}</h1>
        <p className="mt-4 max-w-reading text-lg text-muted-foreground">{project.shortDescription}</p>
        {(demo || live || repository) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {demo && (
              <Button asChild size="lg">
                <Link to={demo}>Open interactive demo</Link>
              </Button>
            )}
            {live && (
              <Button asChild size="lg" variant={demo ? 'outline' : 'default'}>
                <a href={live} target="_blank" rel="noopener noreferrer">
                  Visit live site
                  <ExternalLink aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            )}
            {repository && (
              <Button asChild size="lg" variant="outline">
                <a href={repository} target="_blank" rel="noopener noreferrer">
                  View source code
                  <ExternalLink aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </Button>
            )}
          </div>
        )}
      </header>

      {project.media[0] && (
        <figure className="container-page mt-12">
          <img src={project.media[0].url} alt={project.media[0].altText ?? ''} className="w-full rounded-lg border object-cover" />
          {project.media[0].caption && <figcaption className="mt-2 text-sm text-muted-foreground">{project.media[0].caption}</figcaption>}
        </figure>
      )}

      <div className="container-page mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-20">
        <div className="max-w-reading space-y-14">
          <Section id="overview" title="Overview">
            <Paragraphs text={project.overview} />
          </Section>
          {project.problemStatement && (
            <Section id="problem" title="Problem">
              <Paragraphs text={project.problemStatement} />
            </Section>
          )}
          {project.objectives.length > 0 && (
            <Section id="objectives" title="Objectives">
              <BulletList items={project.objectives} />
            </Section>
          )}
          {project.solution && (
            <Section id="solution" title="Solution">
              <Paragraphs text={project.solution} />
            </Section>
          )}
          {project.contribution && (
            <Section id="contribution" title="My contribution">
              <Paragraphs text={project.contribution} />
            </Section>
          )}
          {features.length > 0 && (
            <Section id="features" title="Features">
              <dl className="space-y-5">
                {features.map((feature) => (
                  <div key={feature.title}>
                    <dt className="font-semibold">{feature.title}</dt>
                    {feature.description && <dd className="mt-1 text-muted-foreground">{feature.description}</dd>}
                  </div>
                ))}
              </dl>
            </Section>
          )}
          {project.architecture && (
            <Section id="architecture" title="Architecture">
              <Paragraphs text={project.architecture} />
            </Section>
          )}
          {project.implementationDetails && (
            <Section id="implementation" title="Implementation">
              <Paragraphs text={project.implementationDetails} />
            </Section>
          )}
          {project.challenges.length > 0 && (
            <Section id="challenges" title="Challenges">
              <BulletList items={project.challenges} />
            </Section>
          )}
          {project.lessonsLearned.length > 0 && (
            <Section id="lessons" title="Lessons learned">
              <BulletList items={project.lessonsLearned} />
            </Section>
          )}
        </div>

        {technologyGroups.length > 0 && (
          <aside aria-labelledby="technologies" className="lg:sticky lg:top-24 lg:self-start">
            <h2 id="technologies" className="text-lg font-semibold">
              Technologies
            </h2>
            <dl className="mt-4 space-y-4 border-t pt-4 text-sm">
              {technologyGroups.map(([category, names]) => (
                <div key={category}>
                  <dt className="text-muted-foreground">{TECHNOLOGY_CATEGORY_LABELS[category]}</dt>
                  <dd className="mt-1">{names.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </aside>
        )}
      </div>

      {project.media.length > 1 && (
        <section aria-labelledby="gallery" className="container-page mt-section">
          <h2 id="gallery" className="text-2xl font-semibold">
            Screenshots
          </h2>
          <ul className="mt-6 grid gap-8 sm:grid-cols-2">
            {project.media.slice(1).map((item) => (
              <li key={item.url}>
                <figure>
                  <img src={item.url} alt={item.altText ?? ''} loading="lazy" className="w-full rounded-lg border object-cover" />
                  {item.caption && <figcaption className="mt-2 text-sm text-muted-foreground">{item.caption}</figcaption>}
                </figure>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
