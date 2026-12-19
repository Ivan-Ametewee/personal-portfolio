import { PageHeader } from '@/components/shared/PageHeader';
import { contactMethods } from '@/features/profile/contact-methods';
import { useProfile } from '@/features/profile/profile.api';
import { usePageMeta } from '@/lib/seo/use-page-meta';
import { ContactForm } from '../components/ContactForm';

function OtherContactMethods() {
  const profile = useProfile();
  const methods = profile.data ? contactMethods(profile.data) : [];
  if (methods.length === 0) return null;

  return (
    <aside aria-labelledby="other-contact-heading">
      <h2 id="other-contact-heading" className="text-lg font-semibold">
        Other ways to reach me
      </h2>
      <dl className="mt-4 space-y-4 border-t pt-4 text-sm">
        {methods.map((method) => (
          <div key={method.label}>
            <dt className="text-muted-foreground">{method.label}</dt>
            <dd>
              <a href={method.href} className="font-medium break-all underline-offset-4 hover:underline">
                {method.display}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

export function ContactPage() {
  usePageMeta({ title: 'Contact', path: '/contact', description: 'Send a message about a project, a role or a collaboration.' });
  return (
    <div className="pb-section">
      <PageHeader title="Contact" description="Questions about a project, a role or a collaboration are welcome. Messages are read personally." />
      <div className="container-page grid gap-14 pt-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-20">
        <div className="max-w-2xl">
          <ContactForm />
        </div>
        <OtherContactMethods />
      </div>
    </div>
  );
}
