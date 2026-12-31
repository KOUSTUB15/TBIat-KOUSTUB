export function downloadJSON(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  triggerDownload(blob, filename);
}

export function downloadCSV(filename, rows) {
  if (!rows || rows.length === 0) {
    alert('No records available to export yet.');
    return;
  }
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = Array.isArray(val) ? val.join('; ') : String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function printAuditReport(db) {
  const totalMentorHours = (db.mentorSessions || []).reduce(
    (sum, s) => sum + Number(s.durationHours || 0),
    0
  );
  const totalGrantPipeline = (db.grants || []).reduce(
    (sum, g) => sum + Number(g.amountINR || 0),
    0
  );
  const totalEventRevenue = (db.events || []).reduce(
    (sum, e) => sum + Number(e.revenueINR || 0),
    0
  );
  const totalParticipants = (db.events || []).reduce(
    (sum, e) => sum + Number(e.participantsCount || 0),
    0
  );
  const approvedStartups = (db.startups || []).filter((s) => s.status === 'Approved').length;

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>TBI Audit Report - ${esc(db.meta.institutionName)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #111827; padding: 32px; max-width: 960px; margin: 0 auto; }
    .header { border-bottom: 2px solid #1e3a5f; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; }
    h1 { font-size: 20px; margin: 0 0 4px; color: #1e3a5f; }
    h2 { font-size: 14px; margin: 22px 0 8px; color: #1e3a5f; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; }
    .meta { font-size: 12px; color: #4b5563; }
    .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .kpi { border: 1px solid #d1d5db; border-radius: 6px; padding: 10px; }
    .kpi-label { font-size: 11px; color: #6b7280; text-transform: uppercase; }
    .kpi-val { font-size: 18px; font-weight: 700; margin-top: 3px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 14px; }
    th, td { border: 1px solid #d1d5db; padding: 7px 8px; text-align: left; }
    th { background: #f3f4f6; font-weight: 600; }
    .footer { margin-top: 36px; display: flex; justify-content: space-between; font-size: 12px; color: #4b5563; }
    .sig { border-top: 1px solid #374151; width: 200px; padding-top: 6px; text-align: center; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>${esc(db.meta.institutionName)}</h1>
      <div class="meta">${esc(db.meta.collegeName)} ${db.meta.city ? '| ' + esc(db.meta.city) : ''}</div>
      <div class="meta">NAAC Criterion 3 / NIRF Innovation / IIC Compliance Report — Academic Year ${esc(db.meta.academicYear)}</div>
    </div>
    <div class="meta">Generated: ${new Date().toLocaleDateString()}</div>
  </div>

  <div class="kpi-row">
    <div class="kpi"><div class="kpi-label">Incubated Startups</div><div class="kpi-val">${approvedStartups} / ${(db.startups || []).length}</div></div>
    <div class="kpi"><div class="kpi-label">Logged Mentor Hours</div><div class="kpi-val">${totalMentorHours} hrs</div></div>
    <div class="kpi"><div class="kpi-label">Grant Pipeline</div><div class="kpi-val">INR ${totalGrantPipeline.toLocaleString('en-IN')}</div></div>
    <div class="kpi"><div class="kpi-label">Event Participants</div><div class="kpi-val">${totalParticipants}</div></div>
  </div>

  <h2>1. Incubated & Pipeline Startups</h2>
  <table>
    <thead><tr><th>Startup</th><th>Founders</th><th>Domain</th><th>Stage</th><th>Space</th><th>Status</th><th>Grant Status</th></tr></thead>
    <tbody>
      ${(db.startups || []).map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.founders)}</td><td>${esc(s.domain)}</td><td>${esc(s.stage)}</td><td>${esc(s.assignedSpace)}</td><td>${esc(s.status)}</td><td>${esc(s.grantStatus)}</td></tr>`).join('') || '<tr><td colspan="7">No startups recorded.</td></tr>'}
    </tbody>
  </table>

  <h2>2. Verified Mentoring & Expert Sessions</h2>
  <table>
    <thead><tr><th>Date</th><th>Mentor</th><th>Startup</th><th>Topic</th><th>Hours</th></tr></thead>
    <tbody>
      ${(db.mentorSessions || []).map((m) => `<tr><td>${esc(m.date)}</td><td>${esc(m.mentorName)}</td><td>${esc(m.startupName)}</td><td>${esc(m.topic)}</td><td>${esc(m.durationHours)}</td></tr>`).join('') || '<tr><td colspan="5">No mentoring sessions recorded.</td></tr>'}
    </tbody>
  </table>

  <h2>3. Lab & Space Utilization Logs</h2>
  <table>
    <thead><tr><th>Date</th><th>Team</th><th>Space / Lab</th><th>Time Slot</th><th>QR Pass</th><th>Status</th></tr></thead>
    <tbody>
      ${(db.bookings || []).map((b) => `<tr><td>${esc(b.date)}</td><td>${esc(b.teamName)}</td><td>${esc(b.spaceName)}</td><td>${esc(b.slot)}</td><td>${esc(b.qrCodeId)}</td><td>${esc(b.status)}${b.checkedIn ? ' (Checked In)' : ''}</td></tr>`).join('') || '<tr><td colspan="6">No space bookings recorded.</td></tr>'}
    </tbody>
  </table>

  <h2>4. Innovation Events, Hackathons & Grants (Revenue: INR ${totalEventRevenue.toLocaleString('en-IN')})</h2>
  <table>
    <thead><tr><th>Date</th><th>Event / Program</th><th>Category</th><th>Sponsor</th><th>Participants</th><th>Revenue (INR)</th></tr></thead>
    <tbody>
      ${(db.events || []).map((e) => `<tr><td>${esc(e.date)}</td><td>${esc(e.title)}</td><td>${esc(e.category)}</td><td>${esc(e.sponsor)}</td><td>${esc(e.participantsCount)}</td><td>${Number(e.revenueINR || 0).toLocaleString('en-IN')}</td></tr>`).join('') || '<tr><td colspan="6">No events recorded.</td></tr>'}
    </tbody>
  </table>

  <div class="footer">
    <div class="sig">TBI Coordinator / IIC Convener</div>
    <div class="sig">Principal / Head of Institution</div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (!win) {
    alert('Please allow pop-ups in your browser to generate the printable PDF report.');
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 300);
}
