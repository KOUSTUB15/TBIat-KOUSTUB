import React, { useState } from 'react';
import { Cloud, RefreshCw, Plus, Trash2, X, Copy, Check } from 'lucide-react';
import {
  createCloudGist,
  pushToGist,
  pullFromGist,
  saveGistConfig,
  clearGistConfig,
} from '../lib/gistSync';

export default function CloudSyncModal({
  config,
  setConfig,
  db,
  onReplaceDb,
  onClose,
  onSyncStatusChange,
}) {
  const [token, setToken] = useState(config.token || '');
  const [gistId, setGistId] = useState(config.gistId || '');
  const [filename, setFilename] = useState(config.filename || 'tbi-os-db.json');
  const [autoSync, setAutoSync] = useState(config.autoSync !== false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [copied, setCopied] = useState(false);

  const persistConfig = (next) => {
    saveGistConfig(next);
    setConfig(next);
  };

  const handleSave = () => {
    const next = { token: token.trim(), gistId: gistId.trim(), filename: filename.trim() || 'tbi-os-db.json', autoSync };
    persistConfig(next);
    setMsg({ type: 'success', text: 'GitHub Gist settings saved locally in this browser.' });
  };

  const handleCreateGist = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await createCloudGist(token, db, filename.trim() || 'tbi-os-db.json');
      setGistId(res.gistId);
      const next = {
        token: token.trim(),
        gistId: res.gistId,
        filename: filename.trim() || 'tbi-os-db.json',
        autoSync,
      };
      persistConfig(next);
      onSyncStatusChange('synced', `Created Gist ${res.gistId.slice(0, 8)}...`);
      setMsg({
        type: 'success',
        text: `Secret Cloud Gist created! Gist ID: ${res.gistId}. Share this ID with authorized staff devices.`,
      });
    } catch (err) {
      setMsg({ type: 'danger', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handlePush = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const next = { token: token.trim(), gistId: gistId.trim(), filename: filename.trim() || 'tbi-os-db.json', autoSync };
      persistConfig(next);
      await pushToGist(next, db);
      onSyncStatusChange('synced', 'Pushed to GitHub Gist');
      setMsg({ type: 'success', text: 'Latest TBI database pushed to GitHub Gist.' });
    } catch (err) {
      onSyncStatusChange('error', err.message);
      setMsg({ type: 'danger', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handlePull = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const next = { token: token.trim(), gistId: gistId.trim(), filename: filename.trim() || 'tbi-os-db.json', autoSync };
      persistConfig(next);
      const res = await pullFromGist(next);
      onReplaceDb(res.data, false);
      onSyncStatusChange('synced', 'Pulled from GitHub Gist');
      setMsg({ type: 'success', text: 'Cloud database pulled from GitHub Gist and applied.' });
    } catch (err) {
      onSyncStatusChange('error', err.message);
      setMsg({ type: 'danger', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = () => {
    clearGistConfig();
    const empty = { token: '', gistId: '', filename: 'tbi-os-db.json', autoSync: true };
    setToken('');
    setGistId('');
    setConfig(empty);
    onSyncStatusChange('local', 'Local Browser Storage');
    setMsg({ type: 'info', text: 'Disconnected from GitHub Gist. Local data remains safe.' });
  };

  const copyGistId = () => {
    if (!gistId) return;
    navigator.clipboard?.writeText(gistId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cloud size={20} />
            <div>
              <div className="card-title">GitHub Gist Cloud Sync</div>
              <div className="card-sub">Use a private GitHub Gist as your live multi-device database</div>
            </div>
          </div>
          <button className="btn btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="field">
            <label>GitHub Personal Access Token (Classic — "gist" scope only)</label>
            <input
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Gist ID (leave blank and click "Create New Cloud Gist" on first setup)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                style={{ flex: 1 }}
                type="text"
                placeholder="e.g. a1b2c3d4e5f67890..."
                value={gistId}
                onChange={(e) => setGistId(e.target.value)}
              />
              {gistId && (
                <button className="btn btn-sm" type="button" onClick={copyGistId}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                </button>
              )}
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label>Database Filename inside Gist</label>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
              />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', paddingBottom: 8 }}>
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => setAutoSync(e.target.checked)}
                />
                Auto-push changes to GitHub Gist
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
            <button className="btn btn-primary" disabled={busy || !token} onClick={handleCreateGist}>
              <Plus size={15} /> Create New Cloud Gist
            </button>
            <button className="btn" disabled={busy || !token || !gistId} onClick={handlePush}>
              <Cloud size={15} /> Push Now
            </button>
            <button className="btn" disabled={busy || !gistId} onClick={handlePull}>
              <RefreshCw size={15} /> Pull Latest
            </button>
            <button className="btn" disabled={busy} onClick={handleSave}>
              Save Settings
            </button>
            {(token || gistId) && (
              <button className="btn btn-danger" disabled={busy} onClick={handleDisconnect}>
                <Trash2 size={15} /> Disconnect
              </button>
            )}
          </div>

          {msg && (
            <div className={`alert alert-${msg.type}`}>
              {msg.text}
            </div>
          )}

          <div className="alert alert-info" style={{ fontSize: '0.8rem' }}>
            <strong>Security note:</strong> Your token is stored only in this browser&apos;s localStorage and is never committed to your GitHub repository.
          </div>
        </div>
      </div>
    </div>
  );
}
