import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { onUpdate, applyUpdate } from '../utils/pwa';
import Button from './Button';

export default function UpdateBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => onUpdate(() => setReady(true)), []);
  if (!ready) return null;
  return (
    <div className="update-banner" role="status">
      <RefreshCw size={18} />
      <span className="grow text-sm">A new version is available</span>
      <Button size="sm" onClick={() => applyUpdate()}>Refresh</Button>
      <button type="button" className="icon-btn" aria-label="Dismiss" onClick={() => setReady(false)}><X size={18} /></button>
    </div>
  );
}
