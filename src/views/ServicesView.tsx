import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Upload, User } from 'lucide-react';
import { EnquiryForm } from '@/components/EnquiryForm';
import { ServicesSection } from '@/components/ServicesSection';
import { ViewBanner } from '@/components/ViewBanner';
import { Button } from '@/components/ui/Button';
import { useShowcase } from '@/store/ShowcaseContext';
import type { EnquiryType } from '@/types';

export function ServicesView() {
  const navigate = useNavigate();
  const { profile, openUpload } = useShowcase();
  const [preselected, setPreselected] = useState<EnquiryType>('Job Enquiry');
  const [signal, setSignal] = useState(0);

  return (
    <div className="flex flex-col gap-section">
      <ViewBanner
        eyebrow="Services & enquiries"
        icon="services"
        title="Build and ship together"
        description="Whether you are a founder launching a new product or an engineering lead who needs a design-system partner, pick the track that fits and send a short brief below."
        actions={
          <>
            <Button
              onClick={() => {
                setPreselected('Job Enquiry');
                setSignal((value) => value + 1);
              }}
              leading={<Mail size={18} aria-hidden />}
            >
              Start an enquiry
            </Button>
            <Button
              variant="ghost"
              onClick={() => navigate('/profile')}
              leading={<User size={18} aria-hidden />}
            >
              View profile
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-gutter-md rounded-md border border-secondary/20 bg-surface-container-low p-gutter-lg">
        <span className="font-body text-body-md text-on-surface-variant">
          Showing a live build first? Add it to the showcase and send the link with your brief.
        </span>
        <Button
          size="sm"
          variant="secondary"
          className="ml-auto"
          onClick={() => openUpload('website')}
          leading={<Upload size={15} aria-hidden />}
        >
          Feature a website
        </Button>
        <Button size="sm" variant="ghost" onClick={() => navigate('/')} leading={<ArrowLeft size={15} aria-hidden />}>
          Back to showcase
        </Button>
      </div>

      <ServicesSection
        onTrackSelect={(type) => {
          setPreselected(type);
          setSignal((value) => value + 1);
        }}
      />

      <EnquiryForm preselected={preselected} signal={signal} />

      <p className="font-label text-label-sm text-on-surface-variant">
        Enquiries from {profile.name} showcase visitors are captured locally until Supabase is
        connected, then written to <span className="font-mono text-secondary">gsplay_enquiries</span>.
      </p>
    </div>
  );
}
