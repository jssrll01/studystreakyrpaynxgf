import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';
import { STORAGE_KEY, CORRUPT_KEY, readRaw, writeRaw, removeKey } from '../utils/storage';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, confirmReset: false };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    try { console.error('Study Streak error', error, info); } catch { /* ignore */ }
  }

  retry = () => this.setState({ error: null, confirmReset: false });

  reload = () => window.location.reload();

  goHome = () => window.location.assign('/');

  reset = () => {
    const raw = readRaw(STORAGE_KEY);
    if (raw) writeRaw(CORRUPT_KEY, raw);
    removeKey(STORAGE_KEY);
    window.location.assign('/');
  };

  render() {
    if (!this.state.error) return this.props.children;
    const { confirmReset } = this.state;
    return (
      <div className="errscreen" role="alert">
        <div className="empty-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent-text)', width: 72, height: 72, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AlertTriangle size={32} />
        </div>
        <h1 style={{ fontSize: '1.5rem' }}>Something went wrong</h1>
        <p>The app hit an unexpected problem. Your study data is safe. Try one of the options below.</p>
        <div className="stack gap-3" style={{ width: '100%', maxWidth: 320 }}>
          <button type="button" className="btn btn-primary btn-block" onClick={this.retry}>Try again</button>
          <button type="button" className="btn btn-secondary btn-block" onClick={this.reload}>Reload app</button>
          <button type="button" className="btn btn-ghost btn-block" onClick={this.goHome}>Go to home</button>
          {!confirmReset ? (
            <button type="button" className="btn btn-ghost btn-block" onClick={() => this.setState({ confirmReset: true })}>Reset app data</button>
          ) : (
            <button type="button" className="btn btn-danger btn-block" onClick={this.reset}>Confirm reset (a copy is kept)</button>
          )}
        </div>
      </div>
    );
  }
}
