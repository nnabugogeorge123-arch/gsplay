import { forwardRef, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BadgeCheck, Check, Download, ExternalLink, Eye, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Modal } from '@/components/ui/Modal';
import { CERT_TRACKS } from '@/data/samples';
import { formatBytes, formatMonth } from '@/lib/format';
import { useShowcase } from '@/store/ShowcaseContext';
import { cn } from '@/lib/cn';
import type { Certification, CertificationTrack } from '@/types';

function dataUrlToBlobUrl(dataUrl: string): string {
  const [head, body] = dataUrl.split(',');
  const mime = head.match(/data:(.*?);/)?.[1] ?? 'application/octet-stream';
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return URL.createObjectURL(new Blob([bytes], { type: mime }));
}

interface CertificationCardProps {
  certification: Certification;
  onPreview: (certification: Certification) => void;
  onRemove: (id: string) => void;
}

const CertificationCard = forwardRef<HTMLElement, CertificationCardProps>(function CertificationCard(
  { certification, onPreview, onRemove },
  ref,
) {
  const { attachment } = certification;
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
      whileHover={{ y: -3 }}
      className="group flex h-full flex-col justify-between gap-gutter-md rounded-md border border-secondary/20 bg-surface-container p-gutter-lg transition-colors duration-state-change hover:border-secondary/70 hover:shadow-glow-soft"
    >
      <div className="flex flex-col gap-gutter-md">
        <header className="flex flex-col gap-gutter-xs">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-primary/20 text-secondary">
              <BadgeCheck size={20} strokeWidth={1.8} aria-hidden />
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-on-surface-variant">
                Issued {formatMonth(certification.issuedOn)}
              </span>
              {confirmingRemoval ? (
                <>
                  <button
                    type="button"
                    aria-label={`Confirm remove ${certification.title}`}
                    onClick={() => onRemove(certification.id)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-error transition-colors duration-state-change hover:text-on-surface"
                  >
                    <Check size={14} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel removal"
                    onClick={() => setConfirmingRemoval(false)}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
                  >
                    <span className="font-label text-label-sm">no</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  aria-label={`Remove ${certification.title}`}
                  onClick={() => setConfirmingRemoval(true)}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded text-on-surface-variant opacity-0 transition-all duration-state-change hover:text-error group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Trash2 size={14} aria-hidden />
                </button>
              )}
            </div>
          </div>
          <h3 className="mt-gutter-xs font-title text-title-md text-on-surface">
            {certification.title}
          </h3>
          <p className="font-label text-label-sm text-secondary">
            {certification.issuer}
            {certification.credentialId ? ` • ID: ${certification.credentialId}` : ''}
          </p>
        </header>
        <p className="font-body text-body-md text-on-surface-variant text-pretty">
          {certification.summary}
        </p>
        {attachment && (
          <div className="flex items-center gap-gutter-sm rounded border border-secondary/20 bg-surface-container-low p-gutter-sm">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded bg-surface-container-high">
              {attachment.type === 'application/pdf' ? (
                <span className="font-label text-label-sm text-secondary">PDF</span>
              ) : (
                <img
                  src={attachment.dataUrl}
                  alt=""
                  className="h-full w-full cursor-pointer object-cover"
                  onClick={() => onPreview(certification)}
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-label text-label-sm text-on-surface">{attachment.name}</p>
              {attachment.sizeBytes > 0 && (
                <p className="font-label text-label-sm text-on-surface-variant">
                  {formatBytes(attachment.sizeBytes)}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-secondary/15 pt-gutter-md">
        <Chip tone="neutral">{certification.track}</Chip>
        <div className="flex items-center gap-gutter-sm">
          {attachment && (
            <button
              type="button"
              onClick={() => onPreview(certification)}
              className="inline-flex cursor-pointer items-center gap-1 font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
            >
              <Eye size={15} aria-hidden />
              View
            </button>
          )}
          {certification.verifyUrl && (
            <a
              href={certification.verifyUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex cursor-pointer items-center gap-1 font-label text-label-lg text-secondary transition-colors duration-state-change hover:text-on-surface"
            >
              Verify
              <ExternalLink size={14} aria-hidden />
            </a>
          )}
        </div>
      </footer>
    </motion.article>
  );
});

export function CertificationsSection() {
  const { certifications, removeCertification, openUpload, notify } = useShowcase();
  const [track, setTrack] = useState<CertificationTrack | 'All'>('All');
  const [preview, setPreview] = useState<Certification | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    certifications.forEach((item) => {
      map.set(item.track, (map.get(item.track) ?? 0) + 1);
    });
    return map;
  }, [certifications]);

  const visible = useMemo(
    () => (track === 'All' ? certifications : certifications.filter((item) => item.track === track)),
    [certifications, track],
  );

  const openAttachment = (certification: Certification) => {
    const attachment = certification.attachment;
    if (!attachment) return;
    if (attachment.type === 'application/pdf') {
      const blobUrl = dataUrlToBlobUrl(attachment.dataUrl);
      window.open(blobUrl, '_blank', 'noopener');
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      return;
    }
    setPreview(certification);
  };

  const download = (certification: Certification) => {
    const attachment = certification.attachment;
    if (!attachment) return;
    const anchor = document.createElement('a');
    anchor.href =
      attachment.type === 'application/pdf' ? dataUrlToBlobUrl(attachment.dataUrl) : attachment.dataUrl;
    anchor.download = attachment.name || `${certification.title}.jpg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    notify('Certificate downloaded.');
  };

  const trackOptions: Array<'All' | CertificationTrack> = ['All', ...CERT_TRACKS];

  return (
    <section aria-labelledby="certifications-heading" className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md md:flex-row md:items-end md:justify-between">
        <div>
          <h2 id="certifications-heading" className="font-headline text-headline-lg text-on-surface">
            Credential badges
          </h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Showing {visible.length} of {certifications.length} certifications
            {certifications.some((item) => item.isSample) && ' · sample rows are marked'}
          </p>
        </div>
        <Button size="sm" onClick={() => openUpload('certificate')} leading={<Plus size={15} aria-hidden />}>
          Upload certificate
        </Button>
      </div>

      <div role="group" aria-label="Filter certifications" className="flex flex-wrap items-center gap-gutter-sm">
        {trackOptions.map((option) => {
          const isActive = track === option;
          const count = option === 'All' ? certifications.length : counts.get(option) ?? 0;
          if (option !== 'All' && count === 0) return null;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={isActive}
              onClick={() => setTrack(option)}
              className={cn(
                'cursor-pointer rounded-full border px-3.5 py-1.5 font-label text-label-sm transition-colors duration-state-change',
                isActive
                  ? 'border-secondary bg-primary text-on-primary shadow-glow-soft'
                  : 'border-secondary/25 bg-surface-container text-on-surface-variant hover:border-secondary/60 hover:text-on-surface',
              )}
            >
              {option}
              <span className={cn('ml-1.5', isActive ? 'text-on-primary/70' : 'text-on-surface-variant/60')}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-gutter-md rounded-lg border border-dashed border-secondary/30 bg-surface-container/50 p-gutter-xl text-center">
          <p className="font-body text-body-lg text-on-surface-variant">
            No credentials in this track yet. Upload the certificate PDF or photo and it appears here.
          </p>
          <Button size="sm" onClick={() => openUpload('certificate')}>
            Upload certificate
          </Button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 md:gap-gutter-lg xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((certification) => (
              <CertificationCard
                key={certification.id}
                certification={certification}
                onPreview={openAttachment}
                onRemove={(id) => {
                  removeCertification(id);
                  notify('Certification removed.');
                }}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        size="lg"
        title={preview?.title ?? 'Certificate'}
        description={
          preview ? `${preview.issuer} · issued ${formatMonth(preview.issuedOn)}` : undefined
        }
      >
        {preview?.attachment && (
          <div className="flex flex-col gap-gutter-md">
            <img
              src={preview.attachment.dataUrl}
              alt={`${preview.title} certificate`}
              className="max-h-[60vh] w-full rounded-md border border-secondary/25 bg-surface object-contain"
            />
            <div className="flex justify-end gap-gutter-sm">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => download(preview)}
                leading={<Download size={15} aria-hidden />}
              >
                Download
              </Button>
              <Button size="sm" onClick={() => setPreview(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
