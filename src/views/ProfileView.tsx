import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Handshake, LayoutGrid } from 'lucide-react';
import { ProfileSection } from '@/components/ProfileSection';
import { ViewBanner } from '@/components/ViewBanner';
import { Button } from '@/components/ui/Button';
import { useShowcase } from '@/store/ShowcaseContext';

export function ProfileView() {
  const navigate = useNavigate();
  const { profile, projects, certifications } = useShowcase();

  return (
    <div className="flex flex-col gap-section">
      <ViewBanner
        eyebrow="Profile"
        icon="services"
        title={profile.role}
        description="One operator across the design and the delivery — Figma systems in the morning, production TypeScript and Vercel releases in the afternoon."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate('/services')}
              leading={<Handshake size={18} aria-hidden />}
            >
              Start an enquiry
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              leading={<LayoutGrid size={18} aria-hidden />}
            >
              See the showcase
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        {[
          { label: 'Projects featured', value: projects.length },
          { label: 'Certifications', value: certifications.length },
          { label: 'Categories featured', value: new Set(projects.map((item) => item.category)).size },
          { label: 'Availability', value: profile.availability },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-md border border-secondary/20 bg-surface-container p-gutter-md transition-colors duration-state-change hover:border-secondary/60"
          >
            <p className="font-headline text-headline-md text-on-surface">{stat.value}</p>
            <p className="font-label text-label-sm text-on-surface-variant">{stat.label}</p>
          </div>
        ))}
      </div>

      <ProfileSection />

      <Button
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() => navigate('/')}
        leading={<ArrowLeft size={15} aria-hidden />}
      >
        Back to showcase
      </Button>
    </div>
  );
}
