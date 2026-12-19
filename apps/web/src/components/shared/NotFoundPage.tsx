import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/lib/seo/use-page-meta';

type Props = { title?: string; description?: string; backTo?: string; backLabel?: string };

/** Not-found page: the primary action is `backTo`; home and the catalogue are always one click away. */
export function NotFoundPage({
  title = 'Page not found',
  description = 'The page you are looking for does not exist or has moved.',
  backTo = '/',
  backLabel = 'Back to home',
}: Props) {
  usePageMeta({ title, description, noindex: true });
  const secondary = backTo === '/' ? { to: '/projects', label: 'Browse projects' } : { to: '/', label: 'Back to home' };

  return (
    <section aria-labelledby="not-found-heading" className="container-page flex min-h-[60vh] flex-col justify-center py-section">
      <p className="text-sm font-medium text-muted-foreground">Error 404</p>
      <h1 id="not-found-heading" className="mt-2 text-4xl font-semibold sm:text-5xl">
        {title}
      </h1>
      <p className="mt-4 max-w-reading text-lg text-muted-foreground">{description}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to={backTo}>{backLabel}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to={secondary.to}>{secondary.label}</Link>
        </Button>
      </div>
    </section>
  );
}
