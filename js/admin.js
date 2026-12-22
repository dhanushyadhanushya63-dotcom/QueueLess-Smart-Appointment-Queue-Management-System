/**
 * QueueLess – Admin Console Controller
 * Includes Centre Approvals, User Management, Live Queue Monitoring,
 * Native SVG Analytics Charts (offline-safe), and CSV Export.
 */

(function () {
  QLUI.renderBrandLogos();
  QLUI.initSidebarMobile();

  const user = QLUI.requireRole('ADMIN');
  if (!user) return;

  document.getElementById('adminAvatar').textContent = QLUI.initials(user.name);
  document.getElementById('adminNameSide').textContent = user.name;

  let activeView = 'overview';
  let userSearch = '';
  let userRoleFilter = 'ALL';

  const titles = {
    overview: 'Platform Overview & Live Monitor',
    centres: 'Service Centre Approvals',
    users: 'Users & Providers Management',
    reports: 'Reports & Queue Analytics'
  };

  function switchView(view) {
    activeView = view;
    document.getElementById('pageTitle').textContent = titles[view];
    document.querySelectorAll('.ql-view-panel').forEach((p) => p.classList.remove('active'));
    document.getElementById(`view-${view}`).classList.add('active');
    document.querySelectorAll('.ql-nav-item[data-view]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-view') === view);
    });
    renderAll();
  }

  document.querySelectorAll('.ql-nav-item[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
  });
  document.getElementById('goCentresBtn').addEventListener('click', () => switchView('centres'));
  document.getElementById('logoutBtn').addEventListener('click', () => {
    QLStore.logout();
    window.location.href = 'auth.html';
  });

  document.getElementById('userSearch').addEventListener('input', (e) => {
    userSearch = e.target.value.trim().toLowerCase();
    renderUsers(QLStore.getState());
  });
  document.getElementById('userRoleFilter').addEventListener('change', (e) => {
    userRoleFilter = e.target.value;
    renderUsers(QLStore.getState());
  });

  document.getElementById('adminResetBtn').addEventListener('click', () => {
    if (confirm('Reset all demo appointments, centres, and queues back to defaults?')) {
      QLStore.resetDemoData();
      QLUI.toast('Demo Data Reset', 'Initial QueueLess dataset restored.', 'info');
    }
  });

  function exportCSV() {
    const state = QLStore.getState();
    const rows = [['Token', 'Customer', 'Centre', 'Service', 'Date', 'Slot', 'Status']];
    state.appointments.forEach((a) => {
      const c = state.centres.find((x) => x.id === a.centreId);
      const s = state.services.find((x) => x.id === a.serviceId);
      rows.push([
        a.token,
        a.customerName,
        c ? c.name : '',
        s ? s.name : '',
        a.date,
        a.slot,
        a.status
      ]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `queueless-report-${QLSeed.getTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    QLUI.toast('Report Exported', 'CSV file downloaded successfully.', 'success');
  }

  document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
  document.getElementById('exportCsvBtn2').addEventListener('click', exportCSV);

  function renderKPIs(state) {
    const pending = state.centres.filter((c) => c.status === 'PENDING').length;
    const badge = document.getElementById('pendingCentresBadge');
    badge.textContent = pending;
    badge.classList.toggle('d-none', pending === 0);

    const waitingNow = state.appointments.filter((a) => a.status === 'WAITING').length;
    const approvedCount = state.centres.filter((c) => c.status === 'APPROVED').length;

    document.getElementById('adminKpiRow').innerHTML = `
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Registered Users</div><div class="ql-stat-value">${state.users.length}</div></div>
          <div class="ql-icon-box ql-icon-blue"><i class="bi bi-people-fill"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Approved Centres</div><div class="ql-stat-value">${approvedCount}</div></div>
          <div class="ql-icon-box ql-icon-green"><i class="bi bi-building-check"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Pending Approvals</div><div class="ql-stat-value ${pending ? 'text-warning' : ''}">${pending}</div></div>
          <div class="ql-icon-box ql-icon-amber"><i class="bi bi-hourglass-split"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Waiting Across System</div><div class="ql-stat-value">${waitingNow}</div></div>
          <div class="ql-icon-box ql-icon-cyan"><i class="bi bi-broadcast"></i></div>
        </div>
      </div>`;
  }

  function renderOverview(state) {
    const approved = state.centres.filter((c) => c.status === 'APPROVED');
    document.getElementById('liveMonitorBody').innerHTML = approved.map((c) => {
      const q = QLStore.getCentreQueueStats(c.id);
      return `
        <tr>
          <td>
            <div class="fw-semibold text-navy">${QLUI.escapeHTML(c.name)}</div>
            <div class="small text-muted">${QLUI.escapeHTML(c.category)}</div>
          </td>
          <td><span class="font-mono-token fw-bold text-primary">${q.serving ? q.serving.token : '—'}</span></td>
          <td class="fw-bold">${q.waiting.length}</td>
          <td class="small text-muted">~${q.avgWaitMins} mins</td>
          <td>${c.queuePaused ? QLUI.statusBadge('SKIPPED').replace('Skipped', 'Paused') : QLUI.statusBadge('ACTIVE')}</td>
        </tr>`;
    }).join('');

    const pending = state.centres.filter((c) => c.status === 'PENDING');
    const pWrap = document.getElementById('overviewPendingList');
    if (!pending.length) {
      pWrap.innerHTML = '<div class="ql-empty py-4"><i class="bi bi-check-circle-fill text-success fs-3"></i><div class="small mt-2">All service centres are reviewed!</div></div>';
    } else {
      pWrap.innerHTML = pending.map((c) => `
        <div class="p-3 rounded-3 border bg-light mb-2">
          <div class="fw-bold small text-navy">${QLUI.escapeHTML(c.name)}</div>
          <div class="text-muted mb-2" style="font-size:0.78rem;">${QLUI.escapeHTML(c.category)} · ${QLUI.escapeHTML(c.address)}</div>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-sm btn-success flex-grow-1" data-centre-action="APPROVED" data-cid="${c.id}">Approve</button>
            <button type="button" class="btn btn-sm btn-outline-danger flex-grow-1" data-centre-action="REJECTED" data-cid="${c.id}">Reject</button>
          </div>
        </div>`).join('');
      bindCentreActions(pWrap);
    }

    const recent = [...state.appointments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
    document.getElementById('recentApptsBody').innerHTML = recent.map((a) => {
      const c = state.centres.find((x) => x.id === a.centreId);
      const s = state.services.find((x) => x.id === a.serviceId);
      return `
        <tr>
          <td><span class="font-mono-token fw-bold">${a.token}</span></td>
          <td class="fw-semibold">${QLUI.escapeHTML(a.customerName)}</td>
          <td>
            <div class="small fw-semibold text-navy">${QLUI.escapeHTML(s ? s.name : '')}</div>
            <div class="small text-muted">${QLUI.escapeHTML(c ? c.name : '')}</div>
          </td>
          <td class="small">${a.date} · ${a.slot}</td>
          <td>${QLUI.statusBadge(a.status)}</td>
        </tr>`;
    }).join('');
  }

  function bindCentreActions(root) {
    root.querySelectorAll('[data-centre-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-cid');
        const status = btn.getAttribute('data-centre-action');
        QLStore.setCentreStatus(cid, status);
        QLUI.toast(`Centre ${status}`, 'Status updated and provider notified.', status === 'APPROVED' ? 'success' : 'warning');
      });
    });
  }

  function renderCentres(state) {
    const tbody = document.getElementById('adminCentresBody');
    tbody.innerHTML = state.centres.map((c) => `
      <tr>
        <td>
          <div class="fw-bold text-navy">${QLUI.escapeHTML(c.name)}</div>
          <div class="small text-muted"><i class="bi bi-geo-alt me-1"></i>${QLUI.escapeHTML(c.address)}</div>
        </td>
        <td><span class="ql-badge ql-badge-waiting">${QLUI.escapeHTML(c.category)}</span></td>
        <td><span class="font-mono-token fw-bold">${c.tokenPrefix}</span></td>
        <td>${QLUI.statusBadge(c.status)}</td>
        <td class="text-end text-nowrap">
          ${c.status !== 'APPROVED'
            ? `<button type="button" class="btn btn-sm btn-success me-1" data-centre-action="APPROVED" data-cid="${c.id}">Approve</button>`
            : ''}
          ${c.status !== 'REJECTED'
            ? `<button type="button" class="btn btn-sm btn-outline-danger" data-centre-action="REJECTED" data-cid="${c.id}">${c.status === 'APPROVED' ? 'Revoke' : 'Reject'}</button>`
            : ''}
        </td>
      </tr>`).join('');
    bindCentreActions(tbody);
  }

  function renderUsers(state) {
    const list = state.users.filter((u) => {
      const roleOk = userRoleFilter === 'ALL' || u.role === userRoleFilter;
      const qOk = !userSearch || u.name.toLowerCase().includes(userSearch) || u.email.toLowerCase().includes(userSearch);
      return roleOk && qOk;
    });

    const tbody = document.getElementById('adminUsersBody');
    tbody.innerHTML = list.map((u) => `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="avatar-circle" style="width:32px;height:32px;font-size:0.75rem;">${QLUI.initials(u.name)}</div>
            <div>
              <div class="fw-semibold text-navy small">${QLUI.escapeHTML(u.name)}</div>
              <div class="text-muted" style="font-size:0.76rem;">${QLUI.escapeHTML(u.email)}</div>
            </div>
          </div>
        </td>
        <td><span class="badge bg-light text-dark border">${u.role}</span></td>
        <td class="small text-muted">${QLUI.escapeHTML(u.phone)}</td>
        <td class="small text-muted">${u.createdAt}</td>
        <td>${QLUI.statusBadge(u.status)}</td>
        <td class="text-end">
          ${u.role === 'ADMIN'
            ? '<span class="small text-muted">Protected</span>'
            : u.status === 'ACTIVE'
              ? `<button type="button" class="btn btn-sm btn-outline-danger" data-user-status="SUSPENDED" data-uid="${u.id}">Suspend</button>`
              : `<button type="button" class="btn btn-sm btn-outline-success" data-user-status="ACTIVE" data-uid="${u.id}">Activate</button>`}
        </td>
      </tr>`).join('') || '<tr><td colspan="6" class="text-center text-muted py-4">No users found.</td></tr>';

    tbody.querySelectorAll('[data-user-status]').forEach((b) => {
      b.addEventListener('click', () => {
        QLStore.setUserStatus(b.getAttribute('data-uid'), b.getAttribute('data-user-status'));
        QLUI.toast('User Updated', `Account status set to ${b.getAttribute('data-user-status')}.`, 'info');
      });
    });
  }

  function renderReports(state) {
    // Native SVG Weekly Bar Chart
    const data = state.weeklyStats.map((d) =>
      d.day === 'Today'
        ? {
            day: 'Today',
            total: state.appointments.filter((a) => a.date === QLSeed.getTodayISO() && a.status !== 'CANCELLED').length,
            completed: state.appointments.filter((a) => a.date === QLSeed.getTodayISO() && a.status === 'COMPLETED').length
          }
        : d
    );
    const maxVal = Math.max(10, ...data.map((d) => d.total)) + 10;
    const svgW = 580, svgH = 230, padL = 34, padB = 30, chartH = svgH - padB - 14;
    const slotW = (svgW - padL - 10) / data.length;

    const bars = data.map((d, i) => {
      const x = padL + i * slotW + slotW * 0.2;
      const bw = slotW * 0.28;
      const h1 = (d.total / maxVal) * chartH;
      const h2 = (d.completed / maxVal) * chartH;
      const y1 = 14 + chartH - h1;
      const y2 = 14 + chartH - h2;
      return `
        <g>
          <rect x="${x}" y="${y1}" width="${bw}" height="${h1}" rx="4" fill="#2563EB"/>
          <rect x="${x + bw + 4}" y="${y2}" width="${bw}" height="${h2}" rx="4" fill="#06B6D4"/>
          <text x="${x + bw}" y="${svgH - 10}" text-anchor="middle" font-size="11" fill="#64748B" font-weight="600">${d.day}</text>
          <text x="${x + bw / 2}" y="${y1 - 4}" text-anchor="middle" font-size="9" fill="#1E3A8A" font-weight="700">${d.total}</text>
        </g>`;
    }).join('');

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const y = 14 + chartH * (1 - t);
      const val = Math.round(maxVal * t);
      return `<line x1="${padL}" y1="${y}" x2="${svgW - 8}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="3,3"/>
              <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="#94A3B8">${val}</text>`;
    }).join('');

    document.getElementById('weeklyBarChart').innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" class="w-100" style="max-height:260px;" role="img" aria-label="Weekly appointment volume chart">
        ${gridLines}
        ${bars}
      </svg>`;

    // Native SVG Status Donut
    const counts = [
      { label: 'Waiting', val: state.appointments.filter((a) => a.status === 'WAITING').length, color: '#2563EB' },
      { label: 'Serving', val: state.appointments.filter((a) => a.status === 'SERVING').length, color: '#06B6D4' },
      { label: 'Completed', val: state.appointments.filter((a) => a.status === 'COMPLETED').length, color: '#10B981' },
      { label: 'Skipped / Cancelled', val: state.appointments.filter((a) => a.status === 'SKIPPED' || a.status === 'CANCELLED').length, color: '#F59E0B' }
    ];
    const total = counts.reduce((s, c) => s + c.val, 0) || 1;
    const r = 64, circ = 2 * Math.PI * r;
    let offset = 0;
    const arcs = counts.map((c) => {
      const len = (c.val / total) * circ;
      const seg = `<circle cx="90" cy="90" r="${r}" fill="none" stroke="${c.color}" stroke-width="22" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)"/>`;
      offset += len;
      return seg;
    }).join('');

    document.getElementById('statusDonutChart').innerHTML = `
      <svg width="180" height="180" viewBox="0 0 180 180" aria-label="Appointment status donut chart">
        <circle cx="90" cy="90" r="${r}" fill="none" stroke="#F1F5F9" stroke-width="22"/>
        ${arcs}
        <text x="90" y="88" text-anchor="middle" font-size="24" font-weight="800" fill="#0B1F3A">${total}</text>
        <text x="90" y="106" text-anchor="middle" font-size="11" fill="#64748B" font-weight="600">Total Tokens</text>
      </svg>`;

    document.getElementById('statusLegend').innerHTML = counts.map((c) => `
      <div class="d-flex justify-content-between align-items-center">
        <span><span class="d-inline-block rounded-circle me-2" style="width:10px;height:10px;background:${c.color};"></span>${c.label}</span>
        <strong>${c.val} (${Math.round((c.val / total) * 100)}%)</strong>
      </div>`).join('');

    const peakWrap = document.getElementById('peakHoursChart');
    if (peakWrap && window.QLPeakHours) {
      peakWrap.innerHTML = QLPeakHours.renderSVG(null, 620, 190);
      const best = QLPeakHours.findBestSlot(null);
      const badge = document.getElementById('bestSlotBadge');
      if (badge && best) badge.textContent = `Best slot: ${best.slot} (${best.count} booked)`;
    }

    document.getElementById('reportsSummaryBody').innerHTML = state.centres.map((c) => {
      const appts = state.appointments.filter((a) => a.centreId === c.id);
      return `
        <tr>
          <td class="fw-bold text-navy">${QLUI.escapeHTML(c.name)}</td>
          <td><span class="ql-badge ql-badge-waiting">${QLUI.escapeHTML(c.category)}</span></td>
          <td class="fw-bold">${appts.length}</td>
          <td class="text-success fw-semibold">${appts.filter((a) => a.status === 'COMPLETED').length}</td>
          <td class="text-primary fw-semibold">${appts.filter((a) => a.status === 'WAITING').length}</td>
          <td class="small text-muted">${c.avgServiceMins} mins</td>
        </tr>`;
    }).join('');
  }

  function renderAll() {
    const state = QLStore.getState();
    renderKPIs(state);
    if (activeView === 'overview') renderOverview(state);
    if (activeView === 'centres') renderCentres(state);
    if (activeView === 'users') renderUsers(state);
    if (activeView === 'reports') renderReports(state);
  }

  QLStore.subscribe(renderAll);
  renderAll();
})();
