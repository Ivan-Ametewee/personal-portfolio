import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { contactMethods } from '@/features/profile/contact-methods';
import { useProfile } from '@/features/profile/profile.api';

export function ContactCallToAction() {
  // Shares the cached profile query with the hero; contact methods simply stay hidden until it loads.
  const profile = useProfile();
  const methods = profile.data ? contactMethods(profile.data) : [];

  return (
    <section aria-labelledby="contact-cta-heading" className="container-page pt-section">
      <div className="grid gap-10 rounded-xl bg-secondary px-6 py-10 sm:px-10 md:grid-cols-[1fr_auto] md:items-center">
        <div className="max-w-reading">
          <h2 id="contact-cta-heading" className="text-3xl font-semibold">
            Get in touch
          </h2>
          <p className="mt-3 text-muted-foreground">
            Have a role, a project or a question in mind? Send a message and I will reply by email.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/contact">Send a message</Link>
          </Button>
        </div>
        {methods.length > 0 && (
          <dl className="grid gap-4 text-sm sm:grid-cols-2 md:grid-cols-1">
            {methods.map((method) => (
              <div key={method.label}>
                <dt className="text-muted-foreground">{method.label}</dt>
                <dd>
                  <a href={method.href} className="font-medium break-all text-foreground underline-offset-4 hover:underline">
                    {method.display}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
