import { ContactCallToAction } from '../components/ContactCallToAction';
import { ExperiencePreviewSection } from '../components/ExperiencePreviewSection';
import { FeaturedProjectsSection } from '../components/FeaturedProjectsSection';
import { HeroSection } from '../components/HeroSection';

/** Homepage sections carry top padding only; the page adds one bottom pad so gaps never double. */
export function HomePage() {
  return (
    <div className="pb-section">
      <HeroSection />
      <FeaturedProjectsSection />
      <ExperiencePreviewSection />
      <ContactCallToAction />
    </div>
  );
}
