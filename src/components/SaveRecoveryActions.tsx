import { useRef, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { validateSaveFile } from '../services/save/saveService';
import { Button, ConfirmDialog } from './ui';

export function SaveRecoveryActions({ onImportSave, onResetProgress, onComplete }: { onImportSave: (serialized: string) => Promise<void>; onResetProgress: () => Promise<void>; onComplete: (action: 'import' | 'reset') => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [dialog, setDialog] = useState<'import' | 'reset' | null>(null);
  const [candidate, setCandidate] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const readFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const serialized = await file.text();
      await validateSaveFile(serialized);
      setCandidate(serialized);
      setDialog('import');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'This save file is invalid.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      if (dialog === 'import' && candidate) await onImportSave(candidate);
      if (dialog === 'reset') await onResetProgress();
      onComplete(dialog === 'import' ? 'import' : 'reset');
      setCandidate(null);
      setDialog(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to complete this action.');
      setDialog(null);
    } finally {
      setBusy(false);
    }
  };

  return <section className="save-recovery-actions"><h2>Save Recovery</h2><p>Import a valid encrypted save or reset this game's progress after confirmation.</p><div><Button variant="secondary" disabled={busy} loading={busy} onClick={() => fileInput.current?.click()}><Upload size={17} />{busy ? 'Checking...' : 'Import Save'}</Button><input ref={fileInput} type="file" accept=".json,application/json" onChange={(event) => void readFile(event)} /><Button variant="danger" disabled={busy} onClick={() => setDialog('reset')}><Trash2 size={17} />Reset Progress</Button></div>{error && <p className="settings-message error" role="alert">{error}</p>}
    <ConfirmDialog open={dialog !== null} title={dialog === 'import' ? 'Import Save' : 'Reset Progress'} message={dialog === 'import' ? 'Importing this save will overwrite your current progress. Are you sure?' : 'Are you sure you want to reset your progress? This action cannot be undone.'} confirmLabel={busy ? 'Please wait...' : dialog === 'import' ? 'Import Save' : 'Reset Progress'} danger={dialog === 'reset'} busy={busy} onCancel={() => { if (!busy) { setDialog(null); setCandidate(null); } }} onConfirm={() => void confirm()} />
  </section>;
}
