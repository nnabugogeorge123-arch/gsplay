import { Modal } from '@/components/ui/Modal';
import { AuthPanel } from '@/components/AuthPanel';
import { useShowcase } from '@/store/ShowcaseContext';

export function AuthDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { session } = useShowcase();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={session ? 'Your Supabase session' : 'Sign in to publish'}
      description={
        session
          ? 'You are signed in — uploads carry your user id and stay editable only by you.'
          : 'The showcase reads publicly from Supabase. Publishing, editing and deleting need an account.'
      }
    >
      <AuthPanel onSignedIn={onClose} continueLabel="Back to showcase" />
    </Modal>
  );
}