import { useRef, useState } from 'react';
import { AlertCircle, ChartColumn, CheckCircle, Download, Info, LoaderCircle, Settings as SettingsIcon, Trash2, TriangleAlert, Upload, WandSparkles } from 'lucide-react';
import project from '../../package.json';
import { displayGameVersion } from '../utils/displayVersion';
import { Button, ConfirmDialog, PageContainer, PageHeader } from './ui';
import { setReduceAnimationsPreference, useReduceAnimationsPreference } from '../utils/appearancePreferences';

type SettingsDialog = 'import' | 'reset' | null;
type SaveStatus = 'idle' | 'saving' | 'success' | 'error';

export function SettingsView({ lastSavedAt, saveStatus, saveError, onExportSave, validateImport, onImportSave, onResetProgress, onImported, onReset, onIncomeStatistics, onBack }: {
  lastSavedAt: string | null;
  saveStatus: SaveStatus;
  saveError: string | null;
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
  const reduceAnimations = useReduceAnimationsPreference();
  const date = lastSavedAt ? new Date(lastSavedAt) : null;
  const formattedDate = date && Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date) : null;
  const operationBusy = busy !== null;
  const mutationBlocked = operationBusy || saveStatus === 'saving';

  const handleExport = async () => {
    setBusy('export'); setMessage(null);
    try {
      const encryptedSave = await onExportSave();
      const blobUrl = URL.createObjectURL(new Blob([encryptedSave], { type: 'application/json' }));
      const link = document.createElement('a');
      const now = new Date(); const pad = (value: number) => String(value).padStart(2, '0');
      link.href = blobUrl; link.download = `dungeonrise-save-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}-${pad(now.getMinutes())}.json`;
      document.body.append(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      setMessage({ text: 'Encrypted save exported successfully.', error: false });
    } catch (error) { setMessage({ text: error instanceof Error ? error.message : 'Unable to export save.', error: true }); }
    finally { setBusy(null); }
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]; event.currentTarget.value = '';
    if (!file) return;
    setBusy('import'); setMessage(null);
    try { const serialized = await file.text(); await validateImport(serialized); setCandidate(serialized); setDialog('import'); }
    catch (error) { setMessage({ text: error instanceof Error ? error.message : 'This save file is invalid.', error: true }); }
    finally { setBusy(null); }
  };

  const confirmImport = async () => {
    if (!candidate) return;
    setBusy('import'); setMessage(null);
    try { await onImportSave(candidate); setCandidate(null); setDialog(null); onImported(); }
    catch (error) { setDialog(null); setMessage({ text: error instanceof Error ? error.message : 'Unable to import save.', error: true }); }
    finally { setBusy(null); }
  };

  const confirmReset = async () => {
    setBusy('reset'); setMessage(null);
    try { await onResetProgress(); setDialog(null); onReset(); }
    catch (error) { setDialog(null); setMessage({ text: error instanceof Error ? error.message : 'Unable to reset progress.', error: true }); }
    finally { setBusy(null); }
  };

  const saveLabel = saveStatus === 'saving' ? 'Saving' : saveStatus === 'error' ? 'Save Failed' : lastSavedAt ? 'Game Saved' : 'No Save Yet';
  const SaveIcon = saveStatus === 'saving' ? LoaderCircle : saveStatus === 'error' ? AlertCircle : lastSavedAt ? CheckCircle : Info;

  return <PageContainer size="narrow" className="settings-v166">
    <PageHeader icon={SettingsIcon} title="Settings" backDisabled={mutationBlocked} onBack={onBack} />
    <section className="settings-v166-panel settings-appearance-panel"><header className="settings-v166-section-heading"><div><h2>Appearance</h2><p>Adjust decorative motion to your preference.</p></div></header><label className="settings-appearance-option"><span className="settings-appearance-icon"><WandSparkles size={19} aria-hidden="true" /></span><span className="settings-appearance-copy"><strong>Reduce Animations</strong><small>Disables decorative motion and combat flashes. Damage numbers and essential combat information remain visible.</small></span><input type="checkbox" aria-label="Reduce Animations" checked={reduceAnimations} onChange={(event) => setReduceAnimationsPreference(event.currentTarget.checked)} /></label></section>
    <section className="settings-v166-panel settings-v166-save"><header className="settings-v166-section-heading"><div><h2>Save Management</h2><p>Your local encrypted save and file actions.</p></div></header>
      <div className={`settings-v166-save-status is-${saveStatus === 'idle' ? lastSavedAt ? 'success' : 'empty' : saveStatus}`} role={saveStatus === 'error' ? 'alert' : 'status'}><span><SaveIcon size={20} className={saveStatus === 'saving' ? 'ui-spin' : ''} /></span><div><strong>{saveLabel}</strong><small>{saveStatus === 'saving' ? 'Writing progress to local storage.' : saveStatus === 'error' ? saveError ?? 'The save could not be written.' : formattedDate ? `Last saved ${formattedDate}` : 'No local save has been recorded yet.'}</small></div></div>
      <div className="settings-v166-action-row"><div><h3><Download size={18} />Export Save</h3><p>Download your encrypted save file.</p></div><Button variant="secondary" disabled={mutationBlocked} loading={busy === 'export'} onClick={() => void handleExport()}>{busy === 'export' ? 'Exporting...' : 'Export Save'}</Button></div>
      <div className="settings-v166-action-row"><div><h3><Upload size={18} />Import Save</h3><p>Restore progress from a valid encrypted save file.</p></div><Button variant="secondary" disabled={mutationBlocked} loading={busy === 'import'} onClick={() => fileInput.current?.click()}>{busy === 'import' ? 'Checking...' : 'Import Save'}</Button><input ref={fileInput} type="file" accept=".json,application/json" onChange={(event) => void handleFile(event)} /></div>
    </section>
    <section className="settings-v166-panel settings-v166-statistics"><div><span className="settings-v166-panel-icon"><ChartColumn size={21} /></span><div><h2>Statistics</h2><p>Review lifetime income by source.</p></div></div><Button variant="secondary" onClick={onIncomeStatistics}><ChartColumn size={17} />Open Statistics</Button></section>
    <section className="settings-v166-panel settings-v166-information"><header className="settings-v166-section-heading"><div><h2>Game Information</h2><p>Current application and save storage details.</p></div></header><dl><div><dt>Game Version</dt><dd>{displayGameVersion(project.version)}</dd></div><div><dt>Save Storage</dt><dd>Local · Encrypted</dd></div></dl><p className="settings-v166-privacy-note">Local encryption protects the saved format but does not prevent a player from changing files on their own device.</p></section>
    <section className="settings-v166-panel settings-v166-danger"><header><TriangleAlert size={20} /><div><h2>Danger Zone</h2><p>These actions can replace or permanently remove current progress.</p></div></header><div className="settings-v166-action-row"><div><h3>Reset Progress</h3><p>Permanently delete your current progression and start a new adventure.</p></div><Button variant="danger" disabled={mutationBlocked} onClick={() => setDialog('reset')}><Trash2 size={16} />Reset Progress</Button></div></section>
    {message && <p className={`settings-v166-feedback ${message.error ? 'is-error' : 'is-success'}`} role={message.error ? 'alert' : 'status'}>{message.error ? <AlertCircle size={17} /> : <CheckCircle size={17} />}{message.text}</p>}
    <ConfirmDialog open={dialog !== null} title={dialog === 'import' ? 'Import Save' : 'Reset Progress'} message={dialog === 'import' ? 'Importing this save will overwrite your current progress. Are you sure?' : 'Are you sure you want to reset your progress? This action cannot be undone.'} confirmLabel={busy === 'import' ? 'Importing...' : busy === 'reset' ? 'Resetting...' : dialog === 'import' ? 'Import Save' : 'Reset Progress'} danger={dialog === 'reset'} busy={busy !== null} onCancel={() => { if (!operationBusy) { setDialog(null); setCandidate(null); } }} onConfirm={() => { if (dialog === 'import') void confirmImport(); else if (dialog === 'reset') void confirmReset(); }} />
  </PageContainer>;
}
