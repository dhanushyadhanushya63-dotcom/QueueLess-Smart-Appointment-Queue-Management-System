/**
 * QueueLess – Service Provider Printable Daily Queue Summary
 * Opens a clean print-ready report window for any approved service centre.
 */

window.QLPrintSummary = (function () {
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function printCentreReport(centreId, date = QLSeed.getTodayISO()) {
    const state = QLStore.getState();
    const centre = state.centres.find((c) => c.id === centreId);
    if (!centre) return;

    const list = state.appointments
      .filter((a) => a.centreId === centreId && a.date === date)
      .sort((a, b) => a.tokenSeq - b.tokenSeq);

    const waiting = list.filter((a) => a.status === 'WAITING').length;
    const completed = list.filter((a) => a.status === 'COMPLETED').length;
    const serving = list.filter((a) => a.status === 'SERVING').length;
    const cancelled = list.filter((a) => a.status === 'CANCELLED').length;

    const rows = list
      .map((a) => {
        const svc = state.services.find((s) => s.id === a.serviceId);
        return `
          <tr>
            <td><strong>${esc(a.token)}</strong></td>
            <td>${esc(a.customerName)}</td>
            <td>${esc(svc ? svc.name : 'Service')}</td>
            <td>${esc(a.slot)}</td>
            <td>${esc(a.status)}</td>
          </tr>`;
      })
      .join('') || '<tr><td colspan="5" style="text-align:center;color:#64748b;">No appointments recorded for this date.</td></tr>';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>QueueLess Daily Report – ${esc(centre.name)}</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #0f172a; margin: 28px; }
    h1 { margin: 0 0 4px; font-size: 20px; }
    .meta { color: #475569; font-size: 13px; margin-bottom: 18px; }
    .stats { display: flex; gap: 12px; margin-bottom: 20px; }
    .stat { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; min-width: 110px; }
    .stat b { display: block; font-size: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
    th { background: #f8fafc; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <h1>${esc(centre.name)}</h1>
  <div class="meta">QueueLess Daily Queue Summary · Date: ${esc(date)} · ${esc(centre.address)}</div>
  <div class="stats">
    <div class="stat"><span>Total</span><b>${list.length}</b></div>
    <div class="stat"><span>Serving</span><b>${serving}</b></div>
    <div class="stat"><span>Waiting</span><b>${waiting}</b></div>
    <div class="stat"><span>Completed</span><b>${completed}</b></div>
    <div class="stat"><span>Cancelled</span><b>${cancelled}</b></div>
  </div>
  <table>
    <thead><tr><th>Token</th><th>Customer</th><th>Service</th><th>Slot</th><th>Status</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p style="margin-top:24px;"><button onclick="window.print()">Print Report</button></p>
</body>
</html>`;

    const win = window.open('', '_blank', 'width=820,height=640');
    if (win) {
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  }

  return { printCentreReport };
})();
