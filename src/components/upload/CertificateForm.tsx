import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, FileText, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/Field';
import { CERT_TRACKS } from '@/data/samples';
import { formatBytes, currentMonthValue } from '@/lib/format';
import { ACCEPTED_CERT_TYPES, UploadRejectedError, fileToAttachment } from '@/lib/certificateFile';
import { safeMediaUrl, safeUrl } from '@/lib/sanitize';
import { useShowcase } from '@/store/ShowcaseContext';
import { cn } from '@/lib/cn';
import type { CertificationAttachment, CertificationTrack } from '@/types';

interface CertificateFormProps {
  onDone: () => void;
}

export function CertificateForm({ onDone }: CertificateFormProps) {
  const { addCertification, notify } = useShowcase();
  const inputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [track, setTrack] = useState<CertificationTrack>('Frontend & React');
  const [issuedOn, setIssuedOn] = useState(currentMonthValue());
  const [verifyUrl, setVerifyUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [hostedUrl, setHostedUrl] = useState('');
  const [attachment, setAttachment] = useState<CertificationAttachment | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const acceptFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const next = await fileToAttachment(file);
      setAttachment(next);
      setHostedUrl('');
      if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
    } catch (uploadError) {
      setError(
        uploadError instanceof UploadRejectedError
          ? uploadError.message
          : 'That file could not be read. Try a PNG, JPG or PDF.',
      );
    } finally {
      setBusy(false);
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void acceptFile(event.dataTransfer.files?.[0]);
  };

  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    void acceptFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return setError('Add the certification title.');
    if (verifyUrl && !safeUrl(verifyUrl)) return setError('The verification link must start with http(s)://');

    const resolvedAttachment: CertificationAttachment | null = attachment
      ? attachment
      : hostedUrl.trim()
        ? (() => {
            const media = safeMediaUrl(hostedUrl);
            return media
              ? {
                  name: `${cleanTitle} credential`,
                  type: media.includes('.pdf') ? 'application/pdf' : 'image/*',
                  sizeBytes: 0,
                  dataUrl: media,
                }
              : null;
          })()
        : null;

    if (!attachment && hostedUrl.trim() && !resolvedAttachment) {
      return setError('That hosted credential link was rejected — use a direct http(s) image or PDF.');
    }

    addCertification({
      title: cleanTitle,
      issuer: issuer.trim() || 'Independent issuer',
      credentialId: credentialId.trim(),
      track,
      issuedOn,
      verifyUrl: safeUrl(verifyUrl),
      summary:
        summary.trim() ||
        `Verified credential from ${issuer.trim() || 'the issuing body'} — certificate on file.`,
      attachment: resolvedAttachment,
    });

    notify(`“${cleanTitle}” added to your certifications.`);
    onDone();
  };

  const previewIsPdf = attachment?.type === 'application/pdf';

  return (
    <form onSubmit={submit} className="flex flex-col gap-gutter-md">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex flex-col items-center gap-gutter-sm rounded-md border border-dashed p-gutter-lg text-center transition-colors duration-state-change',
          dragging ? 'border-secondary bg-primary/15' : 'border-secondary/30 bg-surface-container-low',
        )}
      >
        {attachment ? (
          <div className="flex w-full items-center gap-gutter-md">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-secondary/30 bg-surface-container-high">
              {previewIsPdf ? (
                <FileText size={24} className="text-secondary" aria-hidden />
              ) : (
                <img
                  src={attachment.dataUrl}
                  alt="Certificate preview"
                  className="h-full w-full cursor-pointer object-cover"
                  onClick={() => window.open(attachment.dataUrl, '_blank', 'noopener')}
                />
              )}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate font-title text-title-md text-on-surface">{attachment.name}</p>
              <p className="font-label text-label-sm text-on-surface-variant">
                {attachment.sizeBytes > 0 ? formatBytes(attachment.sizeBytes) : 'hosted link'} ·{' '}
                {attachment.type || 'credential'}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label="Remove attached file"
              onClick={() => setAttachment(null)}
              leading={<Trash2 size={15} aria-hidden />}
            >
              Remove
            </Button>
          </div>
        ) : (
          <>
            <div className="flex h-11 w-11 items-center justify-center rounded border border-secondary/30 bg-primary/20 text-secondary">
              {busy ? (
                <Loader2 size={20} className="animate-spin" aria-hidden />
              ) : (
                <ImagePlus size={20} aria-hidden />
              )}
            </div>
            <p className="font-body text-body-md text-on-surface">
              {busy ? 'Optimising your scan…' : 'Drag your certificate here, or'}
              {!busy && (
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="ml-1 cursor-pointer font-label text-label-lg text-secondary underline-offset-4 hover:underline"
                >
                  browse your files
                </button>
              )}
            </p>
            <p className="font-label text-label-sm text-on-surface-variant">
              PNG, JPG, WEBP or PDF · images are resized to 1600px before saving
            </p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_CERT_TYPES}
          onChange={onPick}
          className="hidden"
          aria-hidden
          tabIndex={-1}
        />
      </div>

      <Field label="…or link a hosted credential" htmlFor="cert-hosted" hint="Optional — Google Drive, Coursera or Badgr image/PDF link.">
        <TextInput
          id="cert-hosted"
          value={hostedUrl}
          onChange={(event) => setHostedUrl(event.target.value)}
          placeholder="https://…/certificate.pdf"
          autoComplete="off"
          spellCheck={false}
          disabled={Boolean(attachment)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        <Field label="Certification title" htmlFor="cert-title">
          <TextInput
            id="cert-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. AWS Certified Cloud Practitioner"
          />
        </Field>
        <Field label="Issuer" htmlFor="cert-issuer">
          <TextInput
            id="cert-issuer"
            value={issuer}
            onChange={(event) => setIssuer(event.target.value)}
            placeholder="Amazon Web Services"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
        <Field label="Credential ID" htmlFor="cert-id">
          <TextInput
            id="cert-id"
            value={credentialId}
            onChange={(event) => setCredentialId(event.target.value)}
            placeholder="AWS-31904"
            autoComplete="off"
          />
        </Field>
        <Field label="Completed" htmlFor="cert-date">
          <TextInput
            id="cert-date"
            type="month"
            value={issuedOn}
            max={currentMonthValue()}
            onChange={(event) => setIssuedOn(event.target.value)}
          />
        </Field>
        <Field label="Track" htmlFor="cert-track">
          <SelectInput
            id="cert-track"
            value={track}
            onChange={(event) => setTrack(event.target.value as CertificationTrack)}
          >
            {CERT_TRACKS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </SelectInput>
        </Field>
      </div>

      <Field label="Verification URL" htmlFor="cert-verify">
        <TextInput
          id="cert-verify"
          value={verifyUrl}
          onChange={(event) => setVerifyUrl(event.target.value)}
          placeholder="https://coursera.org/verify/…"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>

      <Field label="What it covers" htmlFor="cert-summary">
        <TextArea
          id="cert-summary"
          rows={2}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          placeholder="Two lines recruiters actually read — scope and outcome."
        />
      </Field>

      {error && (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} role="alert" className="font-label text-label-sm text-error">
          {error}
        </motion.p>
      )}

      <footer className="mt-gutter-xs flex flex-col gap-gutter-md border-t border-secondary/15 pt-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant">
          <BadgeCheck size={14} className="text-secondary" aria-hidden />
          The file stays on this device unless Supabase is configured
        </span>
        <div className="flex items-center gap-gutter-sm">
          <Button type="button" variant="ghost" size="sm" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={busy} leading={<BadgeCheck size={15} aria-hidden />}>
            Add certification
          </Button>
        </div>
      </footer>
    </form>
  );
}
