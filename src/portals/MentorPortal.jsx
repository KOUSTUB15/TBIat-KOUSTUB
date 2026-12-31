import React, { useState } from 'react';
import { Plus, Award } from 'lucide-react';

export default function MentorPortal({ db, updateDb }) {
  const [form, setForm] = useState({
    mentorName: '',
    startupName: db.startups[0]?.name || '',
    topic: '',
    date: new Date().toISOString().slice(0, 10),
    durationHours: 1,
    feedback: '',
  });
  const [msg, setMsg] = useState('');

  const handleLogSession = (e) => {
    e.preventDefault();
    if (!form.mentorName.trim() || !form.topic.trim()) return;
    const next = {
      id: `ms-${Date.now()}`,
      mentorName: form.mentorName.trim(),
      startupName: form.startupName.trim() || 'General Cohort',
      topic: form.topic.trim(),
      date: form.date,
      durationHours: Number(form.durationHours || 1),
      feedback: form.feedback.trim(),
      verified: true,
    };
    updateDb({ ...db, mentorSessions: [next, ...db.mentorSessions] });
    setForm({ ...form, topic: '', feedback: '' });
    setMsg('Mentor session logged and auto-added to institutional NAAC/IIC audit records.');
    setTimeout(() => setMsg(''), 3000);
  };

  const totalHours = db.mentorSessions.reduce((sum, s) => sum + Number(s.durationHours || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Logged Mentoring</div>
          <div className="kpi-value">{totalHours} hrs</div>
          <div className="kpi-meta">Auto-verified for accreditation audits</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Cohort Startups</div>
          <div className="kpi-value">{db.startups.filter((s) => s.status === 'Approved').length}</div>
          <div className="kpi-meta">Available for office hours</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Scheduled Events</div>
          <div className="kpi-value">{db.events.length}</div>
          <div className="kpi-meta">Demo Days & Founder Clinics</div>
        </div>
      </div>

      {msg && <div className="alert alert-success">{msg}</div>}

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Log Mentor Office Hours & Startup Review</div>
            <div className="card-sub">Every session logged here immediately updates the TBI Head compliance ledger</div>
          </div>
          <Award size={18} />
        </div>
        <form onSubmit={handleLogSession} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <div className="field">
              <label>Mentor Name</label>
              <input placeholder="Your name & affiliation" value={form.mentorName} onChange={(e) => setForm({ ...form, mentorName: e.target.value })} required />
            </div>
            <div className="field">
              <label>Startup Mentored</label>
              <input
                list="startup-options"
                placeholder="Select or type startup"
                value={form.startupName}
                onChange={(e) => setForm({ ...form, startupName: e.target.value })}
                required
              />
              <datalist id="startup-options">
                {db.startups.map((s) => <option key={s.id} value={s.name} />)}
              </datalist>
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </div>
            <div className="field">
              <label>Duration (Hours)</label>
              <input type="number" step="0.5" min="0.5" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: e.target.value })} required />
            </div>
          </div>
          <div className="field">
            <label>Session Topic</label>
            <input placeholder="e.g. GTM validation, prototype testing, patent filing" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required />
          </div>
          <div className="field">
            <label>Actionable Feedback & Next Milestone</label>
            <textarea rows="2" placeholder="Key recommendations for the founding team..." value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} />
          </div>
          <div>
            <button type="submit" className="btn btn-primary"><Plus size={15} /> Log Verified Session</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Mentoring History</div>
        </div>
        {db.mentorSessions.length === 0 ? (
          <div className="empty-state">No mentor sessions logged yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Mentor</th><th>Startup</th><th>Topic & Feedback</th><th>Hours</th></tr></thead>
              <tbody>
                {db.mentorSessions.map((m) => (
                  <tr key={m.id}>
                    <td>{m.date}</td>
                    <td><strong>{m.mentorName}</strong></td>
                    <td>{m.startupName}</td>
                    <td><strong>{m.topic}</strong><div className="card-sub">{m.feedback}</div></td>
                    <td><span className="badge badge-success">{m.durationHours} hrs</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
