import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import Button from '../Button';
import Dropdown from '../Dropdown';
import Stepper from '../Stepper';
import IconButton from '../IconButton';

const MODE_OPTS = [{ value: 'stopwatch', label: 'Stopwatch' }, { value: 'pomodoro', label: 'Pomodoro' }, { value: 'countdown', label: 'Countdown' }];

export default function LibraryManager() {
  const { state, dispatch } = useApp();
  const toast = useToast();
  const [preset, setPreset] = useState(null);
  const [tmpl, setTmpl] = useState(null);
  const subjects = state.subjects.filter((x) => !x.archived).map((x) => ({ value: x.id, label: x.name, color: x.color }));

  const savePreset = () => {
    const name = preset.name.trim();
    if (!name) { toast.error('Enter a preset name'); return; }
    dispatch({ type: 'PRESET_ADD', payload: { name: name.slice(0, 24), mode: preset.mode, minutes: preset.mode === 'countdown' ? preset.minutes : 0, subjectId: preset.subjectId } });
    setPreset(null);
  };
  const saveTmpl = () => {
    const name = tmpl.name.trim();
    const text = tmpl.text.trim();
    if (!name || !text) { toast.error('Enter a name and some text'); return; }
    dispatch({ type: 'TEMPLATE_ADD', payload: { name: name.slice(0, 24), text: text.slice(0, 200) } });
    setTmpl(null);
  };

  return (
    <div className="stack gap-5">
      <div className="stack gap-2">
        <span className="field-label">Quick-start presets</span>
        {state.presets.map((p) => (
          <div key={p.id} className="row gap-3" style={{ minHeight: 48 }}>
            <div className="grow"><div className="setting-title">{p.name}</div><div className="text-xs faint">{p.mode}{p.mode === 'countdown' ? `, ${p.minutes} min` : ''}</div></div>
            <IconButton icon={Trash2} label={`Delete ${p.name}`} size={18} variant="is-danger" onClick={() => dispatch({ type: 'PRESET_DELETE', id: p.id })} />
          </div>
        ))}
        <Button variant="secondary" icon={Plus} onClick={() => setPreset({ name: '', mode: 'countdown', minutes: 30, subjectId: state.timer.subjectId })}>Add preset</Button>
      </div>
      <div className="stack gap-2">
        <span className="field-label">Note templates</span>
        {state.templates.map((p) => (
          <div key={p.id} className="row gap-3" style={{ minHeight: 48 }}>
            <div className="grow"><div className="setting-title">{p.name}</div><div className="text-xs faint ellipsis">{p.text}</div></div>
            <IconButton icon={Trash2} label={`Delete ${p.name}`} size={18} variant="is-danger" onClick={() => dispatch({ type: 'TEMPLATE_DELETE', id: p.id })} />
          </div>
        ))}
        <Button variant="secondary" icon={Plus} onClick={() => setTmpl({ name: '', text: '' })}>Add template</Button>
      </div>

      <Modal open={!!preset} onClose={() => setPreset(null)} title="New preset" variant="sheet" footer={<><Button variant="secondary" onClick={() => setPreset(null)}>Cancel</Button><Button onClick={savePreset}>Save</Button></>}>
        {preset && (
          <div className="stack gap-4">
            <label className="field"><span className="field-label">Name</span><input className="input" maxLength={24} value={preset.name} onChange={(e) => setPreset({ ...preset, name: e.target.value })} /></label>
            <div className="field"><span className="field-label">Mode</span><Dropdown label="Mode" value={preset.mode} options={MODE_OPTS} onChange={(v) => setPreset({ ...preset, mode: v })} /></div>
            {preset.mode === 'countdown' && <div className="field"><span className="field-label">Length</span><Stepper value={preset.minutes} min={5} max={600} step={5} unit="min" label="length" onChange={(v) => setPreset({ ...preset, minutes: v })} /></div>}
            <div className="field"><span className="field-label">Subject</span><Dropdown label="Subject" value={preset.subjectId} options={subjects} onChange={(v) => setPreset({ ...preset, subjectId: v })} /></div>
          </div>
        )}
      </Modal>
      <Modal open={!!tmpl} onClose={() => setTmpl(null)} title="New template" variant="sheet" footer={<><Button variant="secondary" onClick={() => setTmpl(null)}>Cancel</Button><Button onClick={saveTmpl}>Save</Button></>}>
        {tmpl && (
          <div className="stack gap-4">
            <label className="field"><span className="field-label">Name</span><input className="input" maxLength={24} value={tmpl.name} onChange={(e) => setTmpl({ ...tmpl, name: e.target.value })} /></label>
            <label className="field"><span className="field-label">Text</span><textarea className="textarea" maxLength={200} value={tmpl.text} onChange={(e) => setTmpl({ ...tmpl, text: e.target.value })} /></label>
          </div>
        )}
      </Modal>
    </div>
  );
}
