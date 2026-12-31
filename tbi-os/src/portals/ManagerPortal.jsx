import React, { useState } from 'react';
import { CheckCircle, XCircle, Plus, Trash2, QrCode } from 'lucide-react';

export default function ManagerPortal({ db, updateDb, activeTab }) {
  const [spaceForm, setSpaceForm] = useState({ name: '', zone: 'Dedicated Cabin', capacity: 6, rateINR: 3000 });
  const [grantForm, setGrantForm] = useState({ schemeName: '', startupName: '', amountINR: 150000, stage: 'In Preparation', deadline: '', notes: '' });
  const [eventForm, setEventForm] = useState({ title: '', date: '', category: 'IIC Activity', participantsCount: 50, sponsor: '', revenueINR: 0 });

  const updateStartup = (id, patch) => {
    updateDb({
      ...db,
      startups: db.startups.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const addSpace = (e) => {
    e.preventDefault();
    if (!spaceForm.name.trim()) return;
    const next = {
      id: `sp-${Date.now()}`,
      name: spaceForm.name.trim(),
      zone: spaceForm.zone,
      capacity: Number(spaceForm.capacity || 1),
      rateINR: Number(spaceForm.rateINR || 0),
      status: 'Available',
    };
    updateDb({ ...db, spaces: [...db.spaces, next] });
    setSpaceForm({ name: '', zone: 'Dedicated Cabin', capacity: 6, rateINR: 3000 });
  };

  const toggleSpaceStatus = (id) => {
    updateDb({
      ...db,
      spaces: db.spaces.map((sp) =>
        sp.id === id ? { ...sp, status: sp.status === 'Available' ? 'Occupied' : 'Available' } : sp
      ),
    });
  };

  const deleteSpace = (id) => {
    updateDb({ ...db, spaces: db.spaces.filter((sp) => sp.id !== id) });
  };

  const updateBooking = (id, patch) => {
    updateDb({
      ...db,
      bookings: db.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    });
  };

  const addGrant = (e) => {
    e.preventDefault();
    if (!grantForm.schemeName.trim()) return;
    updateDb({
      ...db,
      grants: [
        ...db.grants,
        { id: `gr-${Date.now()}`, ...grantForm, amountINR: Number(grantForm.amountINR || 0) },
      ],
    });
    setGrantForm({ schemeName: '', startupName: '', amountINR: 150000, stage: 'In Preparation', deadline: '', notes: '' });
  };

  const addEvent = (e) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;
    updateDb({
      ...db,
      events: [
        ...db.events,
        {
          id: `ev-${Date.now()}`,
          ...eventForm,
          participantsCount: Number(eventForm.participantsCount || 0),
          revenueINR: Number(eventForm.revenueINR || 0),
        },
      ],
    });
    setEventForm({ title: '', date: '', category: 'IIC Activity', participantsCount: 50, sponsor: '', revenueINR: 0 });
  };

  if (activeTab === 'spaces') {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Physical TBI Zones, Cabins & Labs</div>
            <div className="card-sub">Map every room, desk, and prototyping lab for QR booking & utilization metering</div>
          </div>
        </div>

        <form onSubmit={addSpace} className="form-grid" style={{ marginBottom: 18 }}>
          <div className="field">
            <label>Space / Lab Name</label>
            <input placeholder="e.g. Startup Cabin B1" value={spaceForm.name} onChange={(e) => setSpaceForm({ ...spaceForm, name: e.target.value })} required />
          </div>
          <div className="field">
            <label>Zone Category</label>
            <select value={spaceForm.zone} onChange={(e) => setSpaceForm({ ...spaceForm, zone: e.target.value })}>
              <option>Hot-Desking</option>
              <option>Dedicated Cabin</option>
              <option>Prototyping Lab</option>
              <option>Community Arena</option>
            </select>
          </div>
          <div className="field">
            <label>Capacity (Seats)</label>
            <input type="number" min="1" value={spaceForm.capacity} onChange={(e) => setSpaceForm({ ...spaceForm, capacity: e.target.value })} />
          </div>
          <div className="field">
            <label>External Rate (INR)</label>
            <input type="number" min="0" value={spaceForm.rateINR} onChange={(e) => setSpaceForm({ ...spaceForm, rateINR: e.target.value })} />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary"><Plus size={15} /> Add Space</button>
          </div>
        </form>

        {db.spaces.length === 0 ? (
          <div className="empty-state">No spaces added yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Space</th><th>Zone</th><th>Capacity</th><th>External Rate</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {db.spaces.map((sp) => (
                  <tr key={sp.id}>
                    <td><strong>{sp.name}</strong></td>
                    <td>{sp.zone}</td>
                    <td>{sp.capacity}</td>
                    <td>₹{Number(sp.rateINR || 0).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${sp.status === 'Occupied' ? 'badge-warning' : 'badge-success'}`}>
                        {sp.status}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-sm" onClick={() => toggleSpaceStatus(sp.id)}>Toggle Status</button>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteSpace(sp.id)}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'bookings') {
    return (
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Room & Lab Bookings (QR Check-In Ledger)</div>
            <div className="card-sub">Approve lab slots and verify physical QR check-ins for audit proof</div>
          </div>
        </div>
        {db.bookings.length === 0 ? (
          <div className="empty-state">No booking requests yet.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Team</th><th>Space</th><th>Date & Slot</th><th>QR Pass</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {db.bookings.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.teamName}</strong>
                      <div className="card-sub">{b.purpose}</div>
                    </td>
                    <td>{b.spaceName}</td>
                    <td>{b.date}<br /><span className="card-sub">{b.slot}</span></td>
                    <td><span className="qr-tag">{b.qrCodeId}</span></td>
                    <td>
                      <span className={`badge ${b.status === 'Approved' ? 'badge-success' : b.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                        {b.status}{b.checkedIn ? ' · Checked In' : ''}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {b.status !== 'Approved' && (
                        <button className="btn btn-sm btn-primary" onClick={() => updateBooking(b.id, { status: 'Approved' })}>
                          Approve
                        </button>
                      )}
                      {b.status === 'Approved' && (
                        <button className="btn btn-sm" onClick={() => updateBooking(b.id, { checkedIn: !b.checkedIn })}>
                          <QrCode size={14} /> {b.checkedIn ? 'Undo Check-In' : 'Mark Checked In'}
                        </button>
                      )}
                      {b.status !== 'Rejected' && (
                        <button className="btn btn-sm btn-danger" onClick={() => updateBooking(b.id, { status: 'Rejected' })}>
                          Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'grants') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Grant & Funding Scheme Tracker</div>
              <div className="card-sub">Track DST-NIDHI, MSME Idea Hackathon, State Startup & CSR filings</div>
            </div>
          </div>
          <form onSubmit={addGrant} className="form-grid" style={{ marginBottom: 16 }}>
            <div className="field">
              <label>Scheme Name</label>
              <input placeholder="e.g. DST-NIDHI PRAYAS" value={grantForm.schemeName} onChange={(e) => setGrantForm({ ...grantForm, schemeName: e.target.value })} required />
            </div>
            <div className="field">
              <label>Startup Team</label>
              <input placeholder="Startup name" value={grantForm.startupName} onChange={(e) => setGrantForm({ ...grantForm, startupName: e.target.value })} required />
            </div>
            <div className="field">
              <label>Target Grant (INR)</label>
              <input type="number" value={grantForm.amountINR} onChange={(e) => setGrantForm({ ...grantForm, amountINR: e.target.value })} />
            </div>
            <div className="field">
              <label>Stage</label>
              <select value={grantForm.stage} onChange={(e) => setGrantForm({ ...grantForm, stage: e.target.value })}>
                <option>In Preparation</option>
                <option>Submitted</option>
                <option>Shortlisted</option>
                <option>Sanctioned</option>
              </select>
            </div>
            <div className="field">
              <label>Deadline</label>
              <input type="date" value={grantForm.deadline} onChange={(e) => setGrantForm({ ...grantForm, deadline: e.target.value })} />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary"><Plus size={15} /> Log Grant</button>
            </div>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Scheme</th><th>Startup</th><th>Amount</th><th>Deadline</th><th>Stage</th></tr></thead>
              <tbody>
                {db.grants.map((g) => (
                  <tr key={g.id}>
                    <td><strong>{g.schemeName}</strong></td>
                    <td>{g.startupName}</td>
                    <td>₹{Number(g.amountINR || 0).toLocaleString('en-IN')}</td>
                    <td>{g.deadline || '-'}</td>
                    <td><span className="badge badge-neutral">{g.stage}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Events, Hackathons & Demo Days</div>
              <div className="card-sub">Auto-counted in IIC and NAAC Criterion 3 audit reports</div>
            </div>
          </div>
          <form onSubmit={addEvent} className="form-grid" style={{ marginBottom: 16 }}>
            <div className="field">
              <label>Event Title</label>
              <input placeholder="e.g. Semester Demo Day" value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} required />
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" value={eventForm.date} onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })} required />
            </div>
            <div className="field">
              <label>Category</label>
              <select value={eventForm.category} onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}>
                <option>IIC Activity</option>
                <option>Sponsored Hackathon</option>
                <option>Demo Day</option>
                <option>Paid Workshop</option>
              </select>
            </div>
            <div className="field">
              <label>Participants</label>
              <input type="number" min="0" value={eventForm.participantsCount} onChange={(e) => setEventForm({ ...eventForm, participantsCount: e.target.value })} />
            </div>
            <div className="field">
              <label>Sponsor</label>
              <input placeholder="Sponsor / Partner" value={eventForm.sponsor} onChange={(e) => setEventForm({ ...eventForm, sponsor: e.target.value })} />
            </div>
            <div className="field">
              <label>Revenue / Sponsorship (INR)</label>
              <input type="number" min="0" value={eventForm.revenueINR} onChange={(e) => setEventForm({ ...eventForm, revenueINR: e.target.value })} />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary"><Plus size={15} /> Log Event</button>
            </div>
          </form>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Event</th><th>Category</th><th>Participants</th><th>Revenue</th></tr></thead>
              <tbody>
                {db.events.map((ev) => (
                  <tr key={ev.id}>
                    <td>{ev.date}</td>
                    <td><strong>{ev.title}</strong><div className="card-sub">{ev.sponsor}</div></td>
                    <td>{ev.category}</td>
                    <td>{ev.participantsCount}</td>
                    <td>₹{Number(ev.revenueINR || 0).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Startup Cohort Intake & Cabin Allocation</div>
          <div className="card-sub">Vet student & external founder applications and assign TBI spaces</div>
        </div>
      </div>
      {db.startups.length === 0 ? (
        <div className="empty-state">No startup applications yet. Teams can pitch via the Startup Portal.</div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Startup</th><th>Founders & Domain</th><th>Stage</th><th>Assigned Space</th><th>Status</th><th>Decision</th></tr>
            </thead>
            <tbody>
              {db.startups.map((st) => (
                <tr key={st.id}>
                  <td><strong>{st.name}</strong></td>
                  <td>{st.founders}<div className="card-sub">{st.domain}</div></td>
                  <td>{st.stage}</td>
                  <td>
                    <select
                      value={st.assignedSpace}
                      onChange={(e) => updateStartup(st.id, { assignedSpace: e.target.value })}
                      style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text)' }}
                    >
                      <option value="Unassigned">Unassigned</option>
                      {db.spaces.map((sp) => (
                        <option key={sp.id} value={sp.name}>{sp.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className={`badge ${st.status === 'Approved' ? 'badge-success' : st.status === 'Rejected' ? 'badge-danger' : 'badge-warning'}`}>
                      {st.status}
                    </span>
                  </td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-primary" onClick={() => updateStartup(st.id, { status: 'Approved' })}>
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => updateStartup(st.id, { status: 'Rejected' })}>
                      <XCircle size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
