import React, { useState } from 'react';
import { Building2, Cloud, Sun, Moon, Key } from 'lucide-react';

const ROLES = [
  { id: 'founder', label: 'Founder' },
  { id: 'head', label: 'TBI Head' },
  { id: 'manager', label: 'Manager' },
  { id: 'startup', label: 'Startup' },
  { id: 'mentor', label: 'Mentor' },
];

export default function LoginView({
  meta,
  credentials,
  theme,
  onToggleTheme,
  onOpenSync,
  onLogin,
  syncConnected,
}) {
  const [role, setRole] = useState('founder');
  const [username, setUsername] = useState(credentials.founder.username);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleRoleSelect = (nextRole) => {
    setRole(nextRole);
    setUsername(credentials[nextRole]?.username || nextRole);
    setPassword('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const expected = credentials[role];
    if (
      expected &&
      username.trim() === expected.username &&
      password === expected.password
    ) {
      setError('');
      onLogin(role);
    } else {
      setError('Invalid username or password for this portal.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-mark">
              {meta.logoDataUrl ? (
                <img src={meta.logoDataUrl} alt="Logo" />
              ) : (
                <Building2 size={20} />
              )}
            </div>
            <div>
              <div className="brand-title">{meta.institutionName}</div>
              <div className="brand-sub">{meta.collegeName}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-sm" onClick={onOpenSync} title="GitHub Gist Cloud Sync">
              <Cloud size={15} /> {syncConnected ? 'Cloud' : 'Sync'}
            </button>
            <button className="btn btn-sm" onClick={onToggleTheme} title="Toggle Theme">
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </div>

        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 6 }}>
          Select Portal Workspace
        </div>
        <div className="role-pills">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`role-pill ${role === r.id ? 'active' : ''}`}
              onClick={() => handleRoleSelect(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 12 }}>
          <div className="field">
            <label>Portal Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter portal password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <div className="alert alert-danger" style={{ marginTop: 0 }}>{error}</div>}

          <button type="submit" className="btn btn-primary" style={{ padding: '11px 16px' }}>
            <Key size={16} /> Sign In to {credentials[role]?.label}
          </button>
        </form>

        <div className="alert alert-info" style={{ marginTop: 18, fontSize: '0.78rem' }}>
          <strong>Default login ({role}):</strong> user <code>{credentials[role]?.username}</code> / pass <code>{credentials[role]?.password}</code>
          <br />
          You can customize all portal passwords inside the <strong>Founder</strong> portal.
        </div>
      </div>
    </div>
  );
}
