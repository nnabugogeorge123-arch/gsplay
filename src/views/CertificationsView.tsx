import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Handshake, Plus } from 'lucide-react';
import { CertificationsSection } from '@/components/CertificationsSection';
import { ViewBanner } from '@/components/ViewBanner';
import { Button } from '@/components/ui/Button';
import { useShowcase } from '@/store/ShowcaseContext';

export function CertificationsView() {
  const navigate = useNavigate();
  const { certifications, openUpload } = useShowcase();
  const earned = certifications.filter((item) => !item.isSample).length;
  const attached = certifications.filter((item) => item.attachment).length;

  return (
    <div className="flex flex-col gap-section">
      <ViewBanner
        eyebrow="Verified credentials"
        icon="certificate"
        title="Technical certifications"
        description="Credentials across design systems, accessible frontend engineering and cloud delivery — each one linked to its issuer, with the certificate file attached where you have uploaded it."
        actions={
          <>
            <Button onClick={() => openUpload('certificate')} leading={<Plus size={18} aria-hidden />}>
              Upload certificate
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/services')}
              leading={<Handshake size={18} aria-hidden />}
            >
              Collaborate with me
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        {[
          { label: 'Total credentials', value: certifications.length, icon: BadgeCheck },
          { label: 'Uploaded by you', value: earned, icon: Plus },
          { label: 'Certificate files', value: attached, icon: BadgeCheck },
          { label: 'Tracks covered', value: new Set(certifications.map((item) => item.track)).size, icon: BadgeCheck },
        ].map((stat) => {
          const Glyph = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-gutter-sm rounded-md border border-secondary/20 bg-surface-container p-gutter-md transition-colors duration-state-change hover:border-secondary/60"
            >
              <div>
                <p className="font-headline text-headline-md text-on-surface">{stat.value}</p>
                <p className="font-label text-label-sm text-on-surface-variant">{stat.label}</p>
              </div>
              <Glyph size={18} className="text-secondary/70" aria-hidden />
            </div>
          );
        })}
      </div>

      <CertificationsSection />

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
