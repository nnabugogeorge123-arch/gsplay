import { useRef, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { KeyRound, LogOut, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Field, TextInput } from '@/components/ui/Field';
import { useShowcase } from '@/store/ShowcaseContext';
import { cn } from '@/lib/cn';

type Mode = 'signin' | 'signup';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return 'Supabase Auth';
  }
}

export function AuthPanel({
  onSignedIn,
  continueLabel = 'Continue',
}: {
  onSignedIn?: () => void;
  continueLabel?: string;
}) {
  const { session, signIn, signUp, signOut, connectionUrl } = useShowcase();
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const busyRef = useRef(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busyRef.current) return;
    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) return setError('Enter the email you registered with Supabase.');
    if (password.length < 6) return setError('Supabase passwords are at least 6 characters.');
    setError('');
    setNotice('');
    busyRef.current = true;
    setPending(true);
    const result = mode === 'signin' ? await signIn(cleanEmail, password) : await signUp(cleanEmail, password);
    busyRef.current = false;
    setPending(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    if (result.needsConfirmation) {
      setNotice(result.message);
      setMode('signin');
      setPassword('');
      return;
    }
    setPassword('');
    onSignedIn?.();
  };

  if (session) {
    return (
      <div className="flex flex-col gap-gutter-md rounded-md border border-secondary/30 bg-surface-container-low p-gutter-lg">
        <div className="flex items-center gap-gutter-md">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-secondary/40 bg-primary/25 text-secondary">
            <ShieldCheck size={20} aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="font-label text-label-sm text-secondary">Signed in to Supabase</p>
            <p className="truncate font-body text-body-md text-on-surface">{session.user.email}</p>
          </div>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">
          New uploads are stamped with your user id, and only you can edit or delete them.
        </p>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          {onSignedIn && (
            <Button size="sm" onClick={onSignedIn}>
              {continueLabel}
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => void signOut()}
            leading={<LogOut size={15} aria-hidden />}
          >
            Sign out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-gutter-md">
      <div
        role="tablist"
        aria-label="Supabase account"
        className="inline-flex self-start rounded border border-secondary/25 bg-surface-container-low p-1"
      >
        {(
          [
            { key: 'signin', label: 'Sign in', icon: KeyRound },
            { key: 'signup', label: 'Create account', icon: UserPlus },
          ] as const
        ).map((item) => {
          const isActive = mode === item.key;
          const Glyph = item.icon;
          return (
            <button
              key={item.key}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => {
                setMode(item.key);
                setError('');
                setNotice('');
              }}
              className={cn(
                'inline-flex cursor-pointer touch-manipulation select-none items-center gap-gutter-xs rounded border px-gutter-md py-2 font-label text-label-sm transition-colors duration-state-change',
                isActive
                  ? 'border-secondary/60 bg-primary text-on-primary shadow-glow-soft'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface',
              )}
            >
              <Glyph size={15} aria-hidden />
              {item.label}
            </button>
          );
        })}
      </div>

      <Field label="Email" htmlFor="supabase-email">
        <div className="relative flex items-center">
          <Mail size={17} className="pointer-events-none absolute left-3.5 text-on-surface-variant" aria-hidden />
          <TextInput
            id="supabase-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@studio.com"
            autoComplete="email"
            className="pl-10"
            invalid={Boolean(error) && !EMAIL_PATTERN.test(email.trim())}
          />
        </div>
      </Field>

      <Field
        label="Password"
        htmlFor="supabase-password"
        hint={mode === 'signup' ? 'At least 6 characters — stored by Supabase Auth, never by this app.' : undefined}
      >
        <div className="relative flex items-center">
          <KeyRound size={17} className="pointer-events-none absolute left-3.5 text-on-surface-variant" aria-hidden />
          <TextInput
            id="supabase-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            className="pl-10"
          />
        </div>
      </Field>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="font-label text-label-sm text-error"
        >
          {error}
        </motion.p>
      )}
      {notice && (
        <p role="status" className="font-label text-label-sm text-success">
          {notice}
        </p>
      )}

      <footer className="flex flex-col gap-gutter-sm border-t border-secondary/15 pt-gutter-md sm:flex-row sm:items-center sm:justify-between">
        <span className="font-label text-label-sm text-on-surface-variant">
          {connectionUrl ? hostOf(connectionUrl) : 'Supabase Auth'} · public read, owner-only writes
        </span>
        <Button type="submit" size="sm" disabled={pending} leading={<ShieldCheck size={15} aria-hidden />}>
          {pending ? 'Checking…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </Button>
      </footer>
    </form>
  );
}