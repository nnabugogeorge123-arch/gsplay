import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Mail, Send, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, SelectInput, TextArea, TextInput } from '@/components/ui/Field';
import { ENQUIRY_TYPES, TIMELINES } from '@/data/samples';
import { useShowcase } from '@/store/ShowcaseContext';
import type { EnquiryType, TimelineKey } from '@/types';

interface EnquiryFormProps {
  preselected?: EnquiryType;
  signal?: number;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function EnquiryForm({ preselected, signal = 0 }: EnquiryFormProps) {
  const { submitEnquiry, repositoryKind } = useShowcase();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [type, setType] = useState<EnquiryType>(preselected ?? 'Job Enquiry');
  const [timeline, setTimeline] = useState<TimelineKey>('Flexible');
  const [brief, setBrief] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState<{ name: string; type: EnquiryType } | null>(null);
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    if (!signal) return;
    if (preselected) setType(preselected);
    setSent(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [signal, preselected]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busyRef.current) return;
    if (!name.trim()) return setError('Add a name so I know who I am replying to.');
    if (!EMAIL_PATTERN.test(email.trim())) return setError('That email address looks incomplete.');
    if (brief.trim().length < 12) return setError('A sentence or two about the build helps me reply properly.');

    setError('');
    busyRef.current = true;
    setPending(true);
    await submitEnquiry({
      name: name.trim(),
      email: email.trim(),
      type,
      timeline,
      brief: brief.trim(),
    });
    busyRef.current = false;
    setPending(false);
    setSent({ name: name.trim(), type });
    setName('');
    setEmail('');
    setBrief('');
  };

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      id="enquiry-form"
      noValidate
      className="flex flex-col gap-gutter-lg rounded-lg border border-secondary/25 bg-surface-container p-gutter-xl shadow-xl shadow-primary/10"
    >
      <div className="flex flex-col gap-gutter-sm border-b border-secondary/15 pb-gutter-md sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="font-headline text-headline-md text-on-surface">
            Start a project or collaboration
          </h3>
          <p className="font-body text-body-md text-on-surface-variant">
            Tell me what you are building — no technical jargon required.
          </p>
        </div>
        <span className="font-label text-label-sm text-on-surface-variant">
          Typical reply: under 24 hours
        </span>
      </div>

      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="flex flex-col items-start gap-gutter-md rounded-md border border-success/40 bg-success/10 p-gutter-lg"
          >
            <span className="inline-flex items-center gap-gutter-sm font-title text-title-md text-on-surface">
              <CheckCircle2 size={20} className="text-success" aria-hidden />
              Enquiry received, {sent.name}
            </span>
            <p className="max-w-xl font-body text-body-md text-on-surface-variant">
              Logged as a <strong className="text-secondary">{sent.type}</strong> request and queued for
              reply within 24 hours.
              {repositoryKind === 'local'
                ? ' It is stored on this device until you connect Supabase.'
                : ' It is stored in your Supabase enquiries table.'}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setSent(null)}
              leading={<Mail size={15} aria-hidden />}
            >
              Send another enquiry
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="fields"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex flex-col gap-gutter-lg"
          >
            <div className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 xl:grid-cols-4">
              <Field label="Your name" htmlFor="enq-name">
                <TextInput
                  id="enq-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Alex Rivera"
                  autoComplete="name"
                />
              </Field>

              <Field label="Email address" htmlFor="enq-email">
                <TextInput
                  id="enq-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="alex@studio.co"
                  autoComplete="email"
                />
              </Field>

              <Field label="Enquiry type" htmlFor="enq-type">
                <SelectInput
                  id="enq-type"
                  value={type}
                  onChange={(event) => setType(event.target.value as EnquiryType)}
                >
                  {ENQUIRY_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option === 'Job Enquiry'
                        ? 'Job Enquiry — website / app build'
                        : option === 'Dev Collaboration'
                          ? 'Dev Collaboration — embedded with your team'
                          : option === 'UI/UX Design'
                            ? 'UI/UX Design — flows to hi-fi UI'
                            : 'Figma Prototype — interactive system'}
                    </option>
                  ))}
                </SelectInput>
              </Field>

              <Field label="Target timeline" htmlFor="enq-timeline">
                <SelectInput
                  id="enq-timeline"
                  value={timeline}
                  onChange={(event) => setTimeline(event.target.value as TimelineKey)}
                >
                  {TIMELINES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </SelectInput>
              </Field>
            </div>

            <Field label="Project details" htmlFor="enq-brief">
              <TextArea
                id="enq-brief"
                rows={4}
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
                placeholder="What you are building, who it is for, and any reference site or Figma link."
              />
            </Field>

            <div className="flex flex-col gap-gutter-md sm:flex-row sm:items-center sm:justify-between">
              <span className="min-h-[20px] font-label text-label-sm text-error" role="alert">
                {error}
              </span>
              <Button
                type="submit"
                disabled={pending}
                leading={<Send size={17} aria-hidden />}
                trailing={
                  pending ? (
                    <ShieldCheck size={16} className="animate-pulse text-on-primary" aria-hidden />
                  ) : undefined
                }
              >
                {pending ? 'Sending…' : 'Send enquiry'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
