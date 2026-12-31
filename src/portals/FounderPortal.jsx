import React, { useState } from 'react';
import { Plus, Trash2, Upload, Download, Database, Shield } from 'lucide-react';
import { createEmptyDatabase, createSampleDatabase } from '../data/initialData';
import { downloadJSON } from '../lib/exportUtils';

export default function FounderPortal({ db, updateDb, activeTab }) {
  const [campusForm, setCampusForm] = useState({ name: '', city: '', plan: 'SaaS Standard', annualFeeINR: 120000 });
  const [metaForm, setMetaForm] = useState(db.meta);
  const [credForm, setCredForm] = useState(db.credentials);
  const [savedMsg, setSavedMsg] = useState('');

  const flash = (text) => {
    setSavedMsg(text);
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleAddCampus = (e) => {
    e.preventDefault();
    if (!campusForm.name.trim()) return;
    const nextCampus = {
      id: `cmp-${Date.now()}`,
      name: campusForm.name.trim(),
      city: campusForm.city.trim() || 'India',
      plan: campusForm.plan,
      status: 'Active',
      annualFeeINR: Number(campusForm.annualFeeINR || 0),
    };
    updateDb({ ...db, campuses: [...db.campuses, nextCampus] });
    setCampusForm({ name: '', city: '', plan: 'SaaS Standard', annualFeeINR: 120000 });
    flash('Campus tenant added.');
  };

  const handleRemoveCampus = (id) => {
    updateDb({ ...db, campuses: db.campuses.filter((c) => c.id !== id) });
  };

  const handleSaveBranding = (e) => {
    e.preventDefault();
    updateDb({ ...db, meta: { ...metaForm, updatedAt: new Date().toISOString() } });
    flash('Institution branding updated.');
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const nextMeta = { ...metaForm, logoDataUrl: reader.result };
      setMetaForm(nextMeta);
      updateDb({ ...db, meta: { ...nextMeta, updatedAt: new Date().toISOString() } });
      flash('Logo uploaded and saved.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCreds = (e) => {
    e.preventDefault();
    updateDb({ ...db, credentials: credForm });
    flash('Portal login credentials updated.');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed.meta || !parsed.credentials) {
          alert('Invalid TBI OS backup JSON file.');
          return;
        }
        updateDb(parsed);
        setMetaForm(parsed.meta);
        setCredForm(parsed.credentials);
        flash('Database restored from JSON backup.');
      } catch {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const totalARR = (db.campuses || []).reduce((sum, c) => sum + Number(c.annualFeeINR || 0), 0);

  if (activeTab === 'branding') {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Institution & TBI Branding</div>
            <div className="card-sub">Shown across all portals and on NAAC / NIRF / IIC audit PDFs</div>
          </div>
        </div>
        {savedMsg && <div className="alert alert-success" style={{ marginBottom: 14 }}>{savedMsg}</div>}
        <form onSubmit={handleSaveBranding} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <div className="field">
              <label>TBI / Hub Name</label>
              <input value={metaForm.institutionName} onChange={(e) => setMetaForm({ ...metaForm, institutionName: e.target.value })} required />
            </div>
            <div className="field">
              <label>Host College / University Name</label>
              <input value={metaForm.collegeName} onChange={(e) => setMetaForm({ ...metaForm, collegeName: e.target.value })} required />
            </div>
            <div className="field">
              <label>City & State</label>
              <input value={metaForm.city} onChange={(e) => setMetaForm({ ...metaForm, city: e.target.value })} placeholder="e.g. Belagavi, Karnataka" />
            </div>
            <div className="field">
              <label>Academic Year</label>
              <input value={metaForm.academicYear} onChange={(e) => setMetaForm({ ...metaForm, academicYear: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label>Upload College / TBI Logo (PNG/JPG/SVG)</label>
            <input type="file" accept="image/*" onChange={handleLogoUpload} />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">Save Branding</button>
          </div>
        </form>
      </div>
    );
  }

  if (activeTab === 'credentials') {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Portal Login Credentials</div>
            <div className="card-sub">Configure access usernames and passwords for all 5 workspaces</div>
          </div>
          <Shield size={18} />
        </div>
        {savedMsg && <div className="alert alert-success" style={{ marginBottom: 14 }}>{savedMsg}</div>}
        <form onSubmit={handleSaveCreds} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {Object.entries(credForm).map(([roleKey, val]) => (
            <div key={roleKey} className="form-grid" style={{ padding: 12, background: 'var(--surface-alt)', borderRadius: 8 }}>
              <div className="field">
                <label>Portal</label>
                <input value={val.label} disabled />
              </div>
              <div className="field">
                <label>Username</label>
                <input
                  value={val.username}
                  onChange={(e) =>
                    setCredForm({
                      ...credForm,
                      [roleKey]: { ...val, username: e.target.value },
                    })
                  }
                  required
                />
              </div>
              <div className="field">
                <label>Password</label>
                <input
                  type="text"
                  value={val.password}
                  onChange={(e) =>
                    setCredForm({
                      ...credForm,
                      [roleKey]: { ...val, password: e.target.value },
                    })
                  }
                  required
                />
              </div>
            </div>
          ))}
          <div>
            <button type="submit" className="btn btn-primary">Update All Credentials</button>
          </div>
        </form>
      </div>
    );
  }

  if (activeTab === 'data') {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Database & Demo Controls</div>
            <div className="card-sub">Load demo data for Principal pitches, export JSON backups, or reset clean</div>
          </div>
          <Database size={18} />
        </div>
        {savedMsg && <div className="alert alert-success" style={{ marginBottom: 14 }}>{savedMsg}</div>}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              const sample = createSampleDatabase();
              updateDb(sample);
              setMetaForm(sample.meta);
              flash('Sample campus TBI demo data loaded.');
            }}
          >
            Load Sample Campus Demo Data
          </button>
          <button
            className="btn"
            onClick={() => downloadJSON(`tbi-os-backup-${new Date().toISOString().slice(0, 10)}.json`, db)}
          >
            <Download size={15} /> Download JSON Backup
          </button>
          <label className="btn" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Restore JSON Backup
            <input type="file" accept="application/json" onChange={handleImportJson} style={{ display: 'none' }} />
          </label>
          <button
            className="btn btn-danger"
            onClick={() => {
              if (window.confirm('Clear all startups, spaces, bookings, and logs to start fresh?')) {
                const empty = createEmptyDatabase();
                updateDb(empty);
                setMetaForm(empty.meta);
                flash('Workspace reset to clean blank state.');
              }
            }}
          >
            Reset to Empty Workspace
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Onboarded Campuses</div>
          <div className="kpi-value">{db.campuses.length}</div>
          <div className="kpi-meta">Multi-tenant B2B network</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Projected SaaS ARR</div>
          <div className="kpi-value">₹{totalARR.toLocaleString('en-IN')}</div>
          <div className="kpi-meta">Annual college subscriptions</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Startups</div>
          <div className="kpi-value">{db.startups.length}</div>
          <div className="kpi-meta">Tracked in current campus</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Physical Spaces</div>
          <div className="kpi-value">{db.spaces.length}</div>
          <div className="kpi-meta">Cabins, labs & arenas</div>
        </div>
      </div>

      {savedMsg && <div className="alert alert-success">{savedMsg}</div>}

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Multi-Campus Tenant Registry</div>
            <div className="card-sub">Track pilot institutions and paying B2B college clients</div>
          </div>
        </div>
        <form onSubmit={handleAddCampus} className="form-grid" style={{ marginBottom: 18 }}>
          <div className="field">
            <label>College / Campus Name</label>
            <input
              placeholder="e.g. KLE / VTU Partner College"
              value={campusForm.name}
              onChange={(e) => setCampusForm({ ...campusForm, name: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>City</label>
            <input
              placeholder="City, State"
              value={campusForm.city}
              onChange={(e) => setCampusForm({ ...campusForm, city: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Tier / Plan</label>
            <select value={campusForm.plan} onChange={(e) => setCampusForm({ ...campusForm, plan: e.target.value })}>
              <option>Pilot (Zero-Fee)</option>
              <option>SaaS Standard</option>
              <option>Managed TBI Retainer</option>
              <option>University Enterprise</option>
            </select>
          </div>
          <div className="field">
            <label>Annual Fee (INR)</label>
            <input
              type="number"
              min="0"
              value={campusForm.annualFeeINR}
              onChange={(e) => setCampusForm({ ...campusForm, annualFeeINR: e.target.value })}
            />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Add Campus
            </button>
          </div>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Campus</th>
                <th>City</th>
                <th>Plan</th>
                <th>Annual Value</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {db.campuses.map((c) => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td>{c.city}</td>
                  <td>{c.plan}</td>
                  <td>₹{Number(c.annualFeeINR || 0).toLocaleString('en-IN')}</td>
                  <td><span className="badge badge-success">{c.status}</span></td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => handleRemoveCampus(c.id)}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
