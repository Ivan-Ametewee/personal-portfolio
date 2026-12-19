import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/lib/seo/use-page-meta';

type Props = { title?: string; description?: string; backTo?: string; backLabel?: string };

export function NotFoundPage({
  title = 'Page not found',
  description = 'The page you are looking for does not exist or has moved.',
  backTo = '/',
  backLabel = 'Back to home',
}: Props) {
  usePageMeta({ title, description, noindex: true });
  return (
    <section className="container-page py-section">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 text-muted-foreground">{description}</p>
      <Button asChild className="mt-6">
        <Link to={backTo}>{backLabel}</Link>
      </Button>
    </section>
  );
}
