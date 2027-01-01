import { ConfirmDialog } from './ui';
export function ConfirmationModal({ title, message, confirmLabel, onConfirm, onCancel }: { title: string; message: string; confirmLabel: string; onConfirm: () => void; onCancel: () => void }) {
  return <ConfirmDialog open title={title} message={message} confirmLabel={confirmLabel} danger onConfirm={onConfirm} onCancel={onCancel} />;
}
