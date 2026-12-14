import { useState } from 'react';
import { Pencil, Trash2, Plus } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { useToast } from '../../context/ToastContext';
import Modal from '../Modal';
import Button from '../Button';
import Stepper from '../Stepper';
import ConfirmDialog from '../ConfirmDialog';
import IconButton from '../IconButton';
import { SUBJECT_COLORS } from '../../data/themes';
import { Check } from 'lucide-react';
import { formatDuration } from '../../utils/time';

export default function SubjectsManager() {
  const { state, dispatch } = useApp();
  const toast = useToast();
  const [edit, setEdit] = useState(null);
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState(null);
  const active = state.subjects.filter((x) => !x.archived);

  const openNew = () => { setEdit({ name: '', color: SUBJECT_COLORS[active.length % SUBJECT_COLORS.length], goalMin: 0 }); setOpen(true); };
  const openEdit = (x) => { setEdit({ id: x.id, name: x.name, color: x.color, goalMin: x.goalMin || 0 }); setOpen(true); };
  const save = () => {
    const name = edit.name.trim();
    if (!name) { toast.error('Enter a subject name'); return; }
    if (edit.id) dispatch({ type: 'SUBJECT_UPDATE', id: edit.id, patch: { name: name.slice(0, 28), color: edit.color, goalMin: edit.goalMin } });
    else dispatch({ type: 'SUBJECT_ADD', payload: { name, color: edit.color, goalMin: edit.goalMin } });
    setOpen(false);
  };
  const remove = () => { dispatch({ type: 'SUBJECT_DELETE', id: del.id }); toast.success('Subject removed'); setDel(null); };

  return (
    <div className="stack gap-2">
      {active.map((x) => (
        <div key={x.id} className="row gap-3" style={{ minHeight: 52 }}>
          <span className="dot" style={{ background: x.color }} />
          <div className="grow"><div className="setting-title ellipsis">{x.name}</div>{x.goalMin > 0 && <div className="text-xs faint">Goal {formatDuration(x.goalMin * 60)} per day</div>}</div>
          <IconButton icon={Pencil} label={`Edit ${x.name}`} size={18} onClick={() => openEdit(x)} />
          <IconButton icon={Trash2} label={`Delete ${x.name}`} size={18} variant="is-danger" disabled={active.length <= 1} onClick={() => setDel(x)} />
        </div>
      ))}
      <Button variant="secondary" icon={Plus} onClick={openNew}>Add subject</Button>
      <Modal open={open} onClose={() => setOpen(false)} title={edit && edit.id ? 'Edit subject' : 'New subject'} variant="sheet"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        {edit && (
          <div className="stack gap-5">
            <label className="field"><span className="field-label">Name</span><input className="input" maxLength={28} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="For example, Chemistry" /></label>
            <div className="field"><span className="field-label">Color</span>
              <div className="swatches" role="radiogroup" aria-label="Subject color">
                {SUBJECT_COLORS.map((c) => <button key={c} type="button" role="radio" aria-checked={edit.color === c} aria-label={`Color ${c}`} className="swatch" style={{ background: c }} onClick={() => setEdit({ ...edit, color: c })}>{edit.color === c && <Check size={18} color="#1C1205" />}</button>)}
              </div>
            </div>
            <div className="field"><span className="field-label">Daily goal (0 for none)</span><Stepper value={edit.goalMin} min={0} max={600} step={15} unit="min" label="subject goal" onChange={(v) => setEdit({ ...edit, goalMin: v })} /></div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!del} danger title="Remove subject?" confirmLabel="Remove" message={del ? `${del.name} will be removed. If it has sessions, it is archived so your history stays intact.` : ''} onConfirm={remove} onCancel={() => setDel(null)} />
    </div>
  );
}
