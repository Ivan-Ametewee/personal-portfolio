import { MapPin } from 'lucide-react';
import { Link } from 'react-router';
import { ErrorState } from '@/components/shared/ErrorState';
import { LoadingState } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { biographyParagraphs, headlineRoles, useProfile } from '@/features/profile/profile.api';

/** Roles from the headline, as a list when there are several. */
function Headline({ headline }: { headline: string }) {
  const roles = headlineRoles(headline);
  const style = 'mt-5 text-lg font-medium text-primary sm:text-xl';
  if (roles.length < 2) return <p className={style}>{headline}</p>;
  return (
    <ul className={`${style} flex flex-wrap gap-x-4 gap-y-1`}>
      {roles.map((role) => (
        <li key={role} className="border-l border-primary/40 pl-4 first:border-0 first:pl-0">
          {role}
        </li>
      ))}
    </ul>
  );
}

export function HeroSection() {
  const profile = useProfile();

  return (
    <section aria-labelledby="hero-heading" className="container-page pt-section">
      {profile.isPending && <LoadingState label="Loading profile…" />}
      {profile.isError && <ErrorState title="The profile could not be loaded" error={profile.error} onRetry={() => void profile.refetch()} />}
      {profile.data && (
        <div className="max-w-3xl">
          <h1 id="hero-heading" className="text-display font-semibold">
            {profile.data.fullName}
          </h1>
          <Headline headline={profile.data.headline} />
          {/* The first biography paragraph doubles as the short introduction. */}
          {biographyParagraphs(profile.data.biography)[0] && (
            <p className="mt-6 max-w-reading text-base leading-relaxed text-muted-foreground sm:text-lg">
              {biographyParagraphs(profile.data.biography)[0]}
            </p>
          )}
          {profile.data.location && (
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin aria-hidden="true" className="size-4" />
              {profile.data.location}
            </p>
          )}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/projects">
                View projects
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/contact">Get in touch</Link>
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
