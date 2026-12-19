import { headlineRoles, useProfile } from '@/features/profile/profile.api';
import { usePageMeta } from '@/lib/seo/use-page-meta';
import { ContactCallToAction } from '../components/ContactCallToAction';
import { ExperiencePreviewSection } from '../components/ExperiencePreviewSection';
import { FeaturedProjectsSection } from '../components/FeaturedProjectsSection';
import { HeroSection } from '../components/HeroSection';

/** Homepage sections carry top padding only; the page adds one bottom pad so gaps never double. */
export function HomePage() {
  const profile = useProfile();
  usePageMeta({
    path: '/',
    type: 'profile',
    description: profile.data ? `${profile.data.fullName}: ${headlineRoles(profile.data.headline).join(', ')}.` : undefined,
  });
  return (
    <div className="pb-section">
      <HeroSection />
      <FeaturedProjectsSection />
      <ExperiencePreviewSection />
      <ContactCallToAction />
    </div>
  );
}
