import React from 'react';
import { Printer, Download } from 'lucide-react';
import { downloadCSV, printAuditReport } from '../lib/exportUtils';

export default function HeadPortal({ db }) {
  const approvedStartups = db.startups.filter((s) => s.status === 'Approved').length;
  const totalMentorHours = db.mentorSessions.reduce((sum, m) => sum + Number(m.durationHours || 0), 0);
  const grantPipeline = db.grants.reduce((sum, g) => sum + Number(g.amountINR || 0), 0);
  const eventRevenue = db.events.reduce((sum, e) => sum + Number(e.revenueINR || 0), 0);
  const occupiedSpaces = db.spaces.filter((s) => s.status === 'Occupied').length;
  const occupancyPct = db.spaces.length ? Math.round((occupiedSpaces / db.spaces.length) * 100) : 0;

  return (
    <>
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
        <div>
          <div className="card-title">Accreditation & Executive Command Center</div>
          <div className="card-sub">
            One-click audit exports formatted for NAAC Criterion 3, NIRF Innovation, and MoE IIC reviews
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => printAuditReport(db)}>
            <Printer size={15} /> Generate NAAC / IIC PDF Report
          </button>
          <button className="btn" onClick={() => downloadCSV('tbi-startups.csv', db.startups)}>
            <Download size={15} /> Export Startups CSV
          </button>
          <button className="btn" onClick={() => downloadCSV('tbi-mentor-logs.csv', db.mentorSessions)}>
            <Download size={15} /> Export Mentor Logs CSV
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Approved Startups</div>
          <div className="kpi-value">{approvedStartups}</div>
          <div className="kpi-meta">{db.startups.length} total applications</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Verified Mentor Hours</div>
          <div className="kpi-value">{totalMentorHours} hrs</div>
          <div className="kpi-meta">{db.mentorSessions.length} documented sessions</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Grant Pipeline</div>
          <div className="kpi-value">₹{grantPipeline.toLocaleString('en-IN')}</div>
          <div className="kpi-meta">{db.grants.length} active scheme filings</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Event / Space Revenue</div>
          <div className="kpi-value">₹{eventRevenue.toLocaleString('en-IN')}</div>
          <div className="kpi-meta">{db.events.length} programs executed</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Building & Space Utilization</div>
              <div className="card-sub">{occupiedSpaces} of {db.spaces.length} spaces currently assigned ({occupancyPct}%)</div>
            </div>
          </div>
          <div className="progress-track" style={{ marginBottom: 16 }}>
            <div className="progress-fill" style={{ width: `${occupancyPct}%` }} />
          </div>
          {db.spaces.length === 0 ? (
            <div className="empty-state">No TBI spaces configured yet. Add them in the Incubation Manager portal.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Space</th><th>Zone</th><th>Capacity</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {db.spaces.map((sp) => (
                    <tr key={sp.id}>
                      <td><strong>{sp.name}</strong></td>
                      <td>{sp.zone}</td>
                      <td>{sp.capacity} seats</td>
                      <td>
                        <span className={`badge ${sp.status === 'Occupied' ? 'badge-warning' : 'badge-success'}`}>
                          {sp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Grants & Schemes Tracker</div>
              <div className="card-sub">DST-NIDHI, MSME, State Startup Missions & CSR</div>
            </div>
            <button className="btn btn-sm" onClick={() => downloadCSV('tbi-grants.csv', db.grants)}>
              <Download size={14} /> CSV
            </button>
          </div>
          {db.grants.length === 0 ? (
            <div className="empty-state">No grant applications logged yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Scheme</th><th>Startup</th><th>Amount</th><th>Stage</th></tr>
                </thead>
                <tbody>
                  {db.grants.map((g) => (
                    <tr key={g.id}>
                      <td><strong>{g.schemeName}</strong></td>
                      <td>{g.startupName}</td>
                      <td>₹{Number(g.amountINR || 0).toLocaleString('en-IN')}</td>
                      <td><span className="badge badge-neutral">{g.stage}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
