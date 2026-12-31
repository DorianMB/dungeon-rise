import { useRef, useState } from 'react';
import { AlertCircle, ChartColumn, Download, Info, Settings as SettingsIcon, Trash2, Upload } from 'lucide-react';
import project from '../../package.json';

type SettingsDialog = 'import' | 'reset' | null;

export function SettingsView({ lastSavedAt, onExportSave, validateImport, onImportSave, onResetProgress, onImported, onReset, onIncomeStatistics, onBack }: {
  lastSavedAt: string | null;
  onExportSave: () => Promise<string>;
  validateImport: (serialized: string) => Promise<void>;
  onImportSave: (serialized: string) => Promise<void>;
  onResetProgress: () => Promise<void>;
  onImported: () => void;
  onReset: () => void;
  onIncomeStatistics: () => void;
  onBack: () => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [dialog, setDialog] = useState<SettingsDialog>(null);
  const [candidate, setCandidate] = useState<string | null>(null);
  const [busy, setBusy] = useState<'export' | 'import' | 'reset' | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  const handleExport = async () => {
    setBusy('export');
    setMessage(null);
    try {
      const encryptedSave = await onExportSave();
      const blobUrl = URL.createObjectURL(new Blob([encryptedSave], { type: 'application/json' }));
      const link = document.createElement('a');
      const date = new Date();
      const pad = (value: number) => String(value).padStart(2, '0');
      link.href = blobUrl;
      link.download = `dungeonrise-save-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}-${pad(date.getHours())}-${pad(date.getMinutes())}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      setMessage({ text: 'Save exported successfully.', error: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Unable to export save.', error: true });
    } finally {
      setBusy(null);
    }
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setBusy('import');
    setMessage(null);
    try {
      const serialized = await file.text();
      await validateImport(serialized);
      setCandidate(serialized);
      setDialog('import');
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'This save file is invalid.', error: true });
    } finally {
      setBusy(null);
    }
  };

  const confirmImport = async () => {
    if (!candidate) return;
    setBusy('import');
    setMessage(null);
    try {
      await onImportSave(candidate);
      setCandidate(null);
      setDialog(null);
      onImported();
    } catch (error) {
      setDialog(null);
      setMessage({ text: error instanceof Error ? error.message : 'Unable to import save.', error: true });
    } finally {
      setBusy(null);
    }
  };

  const confirmReset = async () => {
    setBusy('reset');
    setMessage(null);
    try {
      await onResetProgress();
      setDialog(null);
      onReset();
    } catch (error) {
      setDialog(null);
      setMessage({ text: error instanceof Error ? error.message : 'Unable to reset progress.', error: true });
    } finally {
      setBusy(null);
    }
  };

  return <main className="settings-view">
    <header className="settings-header"><h2><SettingsIcon size={24} />Settings</h2><button className="secondary-button" onClick={onBack}>Back to Town</button></header>
    <section className="settings-section income-statistics-link"><div><h3><ChartColumn size={19} />Income Statistics</h3><p>Review secured personal and guild income by source.</p></div><button onClick={onIncomeStatistics}><ChartColumn size={17} />Open Income Statistics</button></section>
    <section className="settings-section save-management"><h3>Save Management</h3>
      <article className="settings-action-row"><div><h4>Export Save</h4><p>Download an encrypted copy of your current progress.</p></div><button disabled={busy !== null} onClick={() => void handleExport()}><Download size={18} />{busy === 'export' ? 'Exporting...' : 'Export Save'}</button></article>
      <article className="settings-action-row"><div><h4>Import Save</h4><p>Replace your progress with a valid encrypted save file.</p></div><button disabled={busy !== null} onClick={() => fileInput.current?.click()}><Upload size={18} />{busy === 'import' ? 'Checking...' : 'Import Save'}</button><input ref={fileInput} type="file" accept=".json,application/json" onChange={(event) => void handleFile(event)} /></article>
    </section>
    <section className="settings-section danger-zone"><h3><Trash2 size={19} />Danger Zone</h3><article className="settings-action-row"><div><h4>Reset Progress</h4><p>Permanently delete your current progression and start a new adventure.</p></div><button onClick={() => setDialog('reset')}><Trash2 size={17} />Reset Progress</button></article></section>
    <section className="settings-section game-information"><h3><Info size={19} />Game Information</h3><div className="settings-info-row"><span>Game version</span><strong>{project.version}</strong></div><div className="settings-info-row"><span>Last saved</span><strong>{lastSavedAt ? new Date(lastSavedAt).toLocaleString() : 'No save yet'}</strong></div></section>
    {message && <p className={`settings-message ${message.error ? 'error' : 'success'}`}>{message.error && <AlertCircle size={17} />}{message.text}</p>}
    {dialog && <div className="settings-modal-backdrop"><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-confirm-title">
      <h3 id="settings-confirm-title">{dialog === 'import' ? 'Import Save' : 'Reset Progress'}</h3>
      <p>{dialog === 'import' ? 'Importing this save will overwrite your current progress. Are you sure?' : 'Are you sure you want to reset your progress? This action cannot be undone.'}</p>
      <div><button className="modal-cancel" disabled={busy !== null} onClick={() => { setDialog(null); setCandidate(null); }}>Cancel</button><button className={dialog === 'reset' ? 'modal-danger' : 'modal-confirm'} disabled={busy !== null} onClick={() => void (dialog === 'import' ? confirmImport() : confirmReset())}>{busy === 'import' ? 'Importing...' : busy === 'reset' ? 'Resetting...' : dialog === 'import' ? 'Import Save' : 'Reset Progress'}</button></div>
    </section></div>}
  </main>;
}
