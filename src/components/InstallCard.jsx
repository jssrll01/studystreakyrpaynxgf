import { useState } from 'react';
import { Download, Share, PlusSquare, Check, X, Smartphone } from 'lucide-react';
import { useInstall } from '../hooks/useInstall';
import { useToast } from '../context/ToastContext';
import { readRaw, writeRaw } from '../utils/storage';
import Button from './Button';
import Card from './Card';

const KEY = 'studystreak.installdismiss';

export default function InstallCard({ dismissible = true }) {
  const { canInstall, ios, standalone, install } = useInstall();
  const toast = useToast();
  const [hidden, setHidden] = useState(() => dismissible && readRaw(KEY) === '1');

  if (standalone) {
    if (dismissible) return null;
    return <Card flat><div className="row gap-3"><Check size={20} /><span>Study Streak is installed on this device.</span></div></Card>;
  }
  if (hidden) return null;
  const close = () => { writeRaw(KEY, '1'); setHidden(true); };
  const go = async () => {
    const r = await install();
    if (r === 'accepted') toast.success('Installing Study Streak');
  };
  const closeBtn = dismissible && (
    <button type="button" className="icon-btn" aria-label="Dismiss" onClick={close}><X size={18} /></button>
  );

  if (ios) {
    return (
      <Card className="install-card">
        <div className="row between">
          <div className="row gap-3"><Smartphone size={22} /><h3 className="h3">Install on iPhone or iPad</h3></div>
          {closeBtn}
        </div>
        <ol className="stack gap-2 text-sm" style={{ marginTop: 'var(--s-3)' }}>
          <li className="row gap-2">1. Tap <Share size={16} /> Share in Safari</li>
          <li className="row gap-2">2. Choose <PlusSquare size={16} /> Add to Home Screen</li>
          <li>3. Tap Add. Study Streak opens like a normal app.</li>
        </ol>
      </Card>
    );
  }
  if (canInstall) {
    return (
      <Card className="install-card">
        <div className="row between">
          <div className="row gap-3"><Download size={22} /><div><h3 className="h3">Install Study Streak</h3><p className="text-sm muted">Faster launch, works offline.</p></div></div>
          {closeBtn}
        </div>
        <Button block icon={Download} onClick={go} style={{ marginTop: 'var(--s-3)' }}>Install app</Button>
      </Card>
    );
  }
  if (!dismissible) {
    return <Card flat><p className="text-sm muted">To install, open your browser menu and choose Install app or Add to Home screen.</p></Card>;
  }
  return null;
}
