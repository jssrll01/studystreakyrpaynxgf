import { useMemo, useRef, useState } from 'react';
import { Download, Upload, History, Trash2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useToast } from '../../context/ToastContext';
import Button from '../Button';
import Modal from '../Modal';
import ConfirmDialog from '../ConfirmDialog';
import Toggle, { SettingRow } from '../Toggle';
import { exportData, parseImport } from '../../utils/dataIO';
import { normalizeState } from '../../data/defaults';
import { BACKUP_KEY, STORAGE_KEY, readJSON, readRaw } from '../../utils/storage';

export default function DataManager() {
  const { state, dispatch } = useApp();
  const toast = useToast();
  const fileRef = useRef(null);
  const [pending, setPending] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [keep, setKeep] = useState(true);

  const backup = useMemo(() => {
    const raw = readJSON(BACKUP_KEY, null);
    if (!raw) return null;
    try { return { data: normalizeState(raw), day: readRaw('studystreak.backupday') || '' }; } catch { return null; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.sessions.length]);

  const kb = Math.round((readRaw(STORAGE_KEY) || '').length / 1024);

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('That file is too large'); return; }
    try { setPending({ data: parseImport(await file.text()), label: file.name }); } catch (err) { toast.error(err.message || 'Could not read that file'); }
  };
  const confirmImport = () => {
    dispatch({ type: 'IMPORT', payload: pending.data });
    toast.success('Data restored');
    setPending(null);
  };
  const doReset = () => { dispatch({ type: 'RESET', keepSettings: keep }); setResetOpen(false); toast.success('Data reset'); };

  return (
    <div className="stack gap-3">
      <p className="text-sm muted">{state.sessions.length} sessions stored, about {kb} KB on this device.</p>
      <Button variant="secondary" icon={Download} onClick={() => { exportData(state); toast.success('Backup downloaded'); }}>Export JSON backup</Button>
      <Button variant="secondary" icon={Upload} onClick={() => fileRef.current && fileRef.current.click()}>Import JSON backup</Button>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
      <Button variant="secondary" icon={History} disabled={!backup} onClick={() => setPending({ data: backup.data, label: `automatic backup ${backup.day}` })}>
        {backup ? `Restore daily backup (${backup.day || 'saved'})` : 'No daily backup yet'}
      </Button>
      <Button variant="danger" icon={Trash2} onClick={() => setResetOpen(true)}>Reset all data</Button>

      <ConfirmDialog open={!!pending} title="Replace current data?" confirmLabel="Replace" danger
        message={pending ? `This replaces your current data with ${pending.data.sessions.length} sessions from ${pending.label}.` : ''}
        onConfirm={confirmImport} onCancel={() => setPending(null)} />
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Reset all data?" size="sm"
        footer={<><Button variant="secondary" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="danger" onClick={doReset}>Reset</Button></>}>
        <p className="muted">All sessions, streaks, XP and badges will be deleted. Export a backup first if you may need them.</p>
        <SettingRow title="Keep my settings" desc="Subjects, presets and appearance"><Toggle checked={keep} label="Keep settings" onChange={setKeep} /></SettingRow>
      </Modal>
    </div>
  );
}
