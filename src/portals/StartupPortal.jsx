import React, { useState } from 'react';
import { Plus, QrCode } from 'lucide-react';

export default function StartupPortal({ db, updateDb, activeTab }) {
  const [pitch, setPitch] = useState({ name: '', founders: '', domain: '', stage: 'Ideation', milestone: '' });
  const [booking, setBooking] = useState({
    teamName: db.startups[0]?.name || '',
    spaceName: db.spaces[0]?.name || 'Open Ideation Floor',
    date: new Date().toISOString().slice(0, 10),
    slot: '10:00 AM - 01:00 PM',
    purpose: '',
  });
  const [notice, setNotice] = useState('');

  const flash = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2800);
  };

  const handlePitchSubmit = (e) => {
    e.preventDefault();
    if (!pitch.name.trim()) return;
    const next = {
      id: `st-${Date.now()}`,
      name: pitch.name.trim(),
      founders: pitch.founders.trim(),
      domain: pitch.domain.trim() || 'Technology',
      stage: pitch.stage,
      status: 'Pending',
      assignedSpace: 'Unassigned',
      grantStatus: 'Not Applied',
      milestones: pitch.milestone.trim() ? [pitch.milestone.trim()] : [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateDb({ ...db, startups: [next, ...db.startups] });
    setPitch({ name: '', founders: '', domain: '', stage: 'Ideation', milestone: '' });
    flash('Startup application submitted to TBI Incubation Manager.');
  };

  const handleBookSpace = (e) => {
    e.preventDefault();
    if (!booking.teamName.trim()) return;
    const qrCodeId = `TBI-QR-${Math.floor(1000 + Math.random() * 9000)}`;
    const next = {
      id: `bk-${Date.now()}`,
      teamName: booking.teamName.trim(),
      spaceName: booking.spaceName,
      date: booking.date,
      slot: booking.slot,
      purpose: booking.purpose.trim() || 'Workspace & Prototyping',
      status: 'Pending',
      qrCodeId,
      checkedIn: false,
    };
    updateDb({ ...db, bookings: [next, ...db.bookings] });
    setBooking({ ...booking, purpose: '' });
    flash(`Space booked! Your QR Check-in Pass is ${qrCodeId}.`);
  };

  if (activeTab === 'book') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {notice && <div className="alert alert-success">{notice}</div>}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Book TBI Cabin, Lab or Pitch Room</div>
              <div className="card-sub">Generates a unique QR Check-In Pass for physical room access</div>
            </div>
            <QrCode size={18} />
          </div>
          <form onSubmit={handleBookSpace} className="form-grid">
            <div className="field">
              <label>Team / Startup Name</label>
              <input
                placeholder="Your startup name"
                value={booking.teamName}
                onChange={(e) => setBooking({ ...booking, teamName: e.target.value })}
                required
              />
            </div>
            <div className="field">
              <label>Select Space / Lab</label>
              <select value={booking.spaceName} onChange={(e) => setBooking({ ...booking, spaceName: e.target.value })}>
                {db.spaces.length > 0 ? (
                  db.spaces.map((sp) => <option key={sp.id} value={sp.name}>{sp.name} ({sp.zone})</option>)
                ) : (
                  <option value="Open Ideation Floor">Open Ideation Floor</option>
                )}
              </select>
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} required />
            </div>
            <div className="field">
              <label>Time Slot</label>
              <select value={booking.slot} onChange={(e) => setBooking({ ...booking, slot: e.target.value })}>
                <option>09:00 AM - 12:00 PM</option>
                <option>10:00 AM - 01:00 PM</option>
                <option>02:00 PM - 05:00 PM</option>
                <option>05:00 PM - 08:00 PM (Evening Sprint)</option>
              </select>
            </div>
            <div className="field">
              <label>Purpose / Equipment Needed</label>
              <input placeholder="e.g. 3D printer, pitch rehearsal" value={booking.purpose} onChange={(e) => setBooking({ ...booking, purpose: e.target.value })} />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary"><Plus size={15} /> Request Slot & QR Pass</button>
            </div>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Recent Bookings & QR Passes</div>
          </div>
          {db.bookings.length === 0 ? (
            <div className="empty-state">No bookings submitted yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Team</th><th>Space</th><th>Date & Slot</th><th>QR Pass</th><th>Status</th></tr></thead>
                <tbody>
                  {db.bookings.map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.teamName}</strong></td>
                      <td>{b.spaceName}</td>
                      <td>{b.date} · {b.slot}</td>
                      <td><span className="qr-tag">{b.qrCodeId}</span></td>
                      <td>
                        <span className={`badge ${b.status === 'Approved' ? 'badge-success' : b.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                          {b.status}{b.checkedIn ? ' · Checked In' : ''}
                        </span>
                      </td>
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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {notice && <div className="alert alert-success">{notice}</div>}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Apply for TBI Incubation Cohort</div>
            <div className="card-sub">Submit your student or early-stage venture to request cabin access and mentoring</div>
          </div>
        </div>
        <form onSubmit={handlePitchSubmit} className="form-grid">
          <div className="field">
            <label>Startup / Project Name</label>
            <input placeholder="e.g. SmartFarm Solar Hub" value={pitch.name} onChange={(e) => setPitch({ ...pitch, name: e.target.value })} required />
          </div>
          <div className="field">
            <label>Founders / Team Members</label>
            <input placeholder="Names & departments" value={pitch.founders} onChange={(e) => setPitch({ ...pitch, founders: e.target.value })} required />
          </div>
          <div className="field">
            <label>Industry Domain</label>
            <input placeholder="AI, IoT, FinTech, AgriTech..." value={pitch.domain} onChange={(e) => setPitch({ ...pitch, domain: e.target.value })} />
          </div>
          <div className="field">
            <label>Current Stage</label>
            <select value={pitch.stage} onChange={(e) => setPitch({ ...pitch, stage: e.target.value })}>
              <option>Ideation</option>
              <option>Prototype</option>
              <option>MVP</option>
              <option>Early Revenue</option>
            </select>
          </div>
          <div className="field">
            <label>Key Milestone Achieved</label>
            <input placeholder="e.g. Working prototype ready" value={pitch.milestone} onChange={(e) => setPitch({ ...pitch, milestone: e.target.value })} />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary"><Plus size={15} /> Submit Pitch</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Campus Startup Directory & Status</div>
        </div>
        {db.startups.length === 0 ? (
          <div className="empty-state">No startups submitted yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Startup</th><th>Founders</th><th>Stage</th><th>Cabin / Zone</th><th>Status</th></tr></thead>
              <tbody>
                {db.startups.map((st) => (
                  <tr key={st.id}>
                    <td><strong>{st.name}</strong><div className="card-sub">{st.domain}</div></td>
                    <td>{st.founders}</td>
                    <td>{st.stage}</td>
                    <td>{st.assignedSpace}</td>
                    <td>
                      <span className={`badge ${st.status === 'Approved' ? 'badge-success' : st.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                        {st.status}
                      </span>
                    </td>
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
