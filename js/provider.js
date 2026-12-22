/**
 * QueueLess – Service Provider Dashboard Controller
 */

(function () {
  QLUI.renderBrandLogos();
  QLUI.initSidebarMobile();

  const user = QLUI.requireRole('PROVIDER');
  if (!user) return;

  document.getElementById('provAvatar').textContent = QLUI.initials(user.name);
  document.getElementById('provNameSide').textContent = user.name;

  let activeView = 'console';
  let activeCentreId = user.centreId || 'c-1';
  let apptFilter = 'ALL';

  const titles = {
    console: 'Live Queue Console',
    appointments: 'Appointments Manager',
    services: 'Services & Slot Capacity',
    notifications: 'Provider Notifications'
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
  document.getElementById('logoutBtn').addEventListener('click', () => {
    QLStore.logout();
    window.location.href = 'auth.html';
  });

  document.getElementById('centreSelect').addEventListener('change', (e) => {
    activeCentreId = e.target.value;
    renderAll();
  });

  document.getElementById('apptStatusFilter').addEventListener('change', (e) => {
    apptFilter = e.target.value;
    renderAppointments();
  });

  document.getElementById('provMarkReadBtn').addEventListener('click', () => {
    QLStore.markNotificationsRead(user.id);
    QLUI.toast('Marked Read', 'All notifications cleared.', 'success');
  });

  function handleCallNext() {
    const res = QLStore.callNextToken(activeCentreId);
    if (res.next) {
      QLUI.playChime();
      QLUI.toast(`Calling ${res.next.token}`, `${res.next.customerName} invited to counter.`, 'success');
    } else {
      QLUI.toast('Queue Update', res.message || 'No waiting tokens left.', 'info');
    }
  }

  document.getElementById('topCallNextBtn').addEventListener('click', handleCallNext);
  document.getElementById('mainCallNextBtn').addEventListener('click', handleCallNext);

  document.getElementById('completeCurrentBtn').addEventListener('click', () => {
    const q = QLStore.getCentreQueueStats(activeCentreId);
    if (!q.serving) return QLUI.toast('No Active Token', 'Call a token first.', 'info');
    QLStore.updateAppointmentStatus(q.serving.id, 'COMPLETED');
    QLUI.toast('Completed', `Token ${q.serving.token} marked as completed.`, 'success');
  });

  document.getElementById('skipCurrentBtn').addEventListener('click', () => {
    const q = QLStore.getCentreQueueStats(activeCentreId);
    if (!q.serving) return QLUI.toast('No Active Token', 'Call a token first.', 'info');
    QLStore.updateAppointmentStatus(q.serving.id, 'SKIPPED');
    QLUI.toast('Token Skipped', `Token ${q.serving.token} moved to recall list.`, 'warning');
  });

  document.getElementById('pauseQueueBtn').addEventListener('click', () => {
    const res = QLStore.toggleQueuePause(activeCentreId);
    QLUI.toast(res.paused ? 'Queue Paused' : 'Queue Resumed', res.paused ? 'Customers see paused status live.' : 'Queue is accepting calls again.', res.paused ? 'warning' : 'success');
  });

  const printBtn = document.getElementById('printSummaryBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      if (window.QLPrintSummary) QLPrintSummary.printCentreReport(activeCentreId);
    });
  }

  document.getElementById('walkInForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('walkInName').value.trim();
    const serviceId = document.getElementById('walkInService').value;
    const slot = document.getElementById('walkInSlot').value;
    if (!name || !serviceId) return;
    const res = QLStore.bookAppointment({
      centreId: activeCentreId,
      serviceId,
      date: QLSeed.getTodayISO(),
      slot,
      notes: 'Walk-in desk registration',
      customer: { id: 'walkin-' + Date.now(), name }
    });
    if (!res.ok) return QLUI.toast('Cannot Issue Token', res.error, 'danger');
    document.getElementById('walkInName').value = '';
    QLUI.playChime();
    QLUI.toast(`Walk-in Token ${res.appointment.token}`, `Issued to ${name}.`, 'success');
  });

  document.getElementById('addServiceForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const payload = {
      centreId: activeCentreId,
      name: document.getElementById('newSvcName').value,
      description: document.getElementById('newSvcDesc').value,
      durationMins: document.getElementById('newSvcDur').value,
      fee: document.getElementById('newSvcFee').value,
      counter: document.getElementById('newSvcCounter').value,
      capacityPerSlot: document.getElementById('newSvcCap').value
    };
    QLStore.addService(payload);
    e.target.reset();
    document.getElementById('newSvcDur').value = 15;
    document.getElementById('newSvcCap').value = 4;
    QLUI.toast('Service Added', `${payload.name} is now bookable by customers.`, 'success');
  });

  function renderHeader(state) {
    const sel = document.getElementById('centreSelect');
    const centres = state.centres.filter((c) => c.status === 'APPROVED');
    if (!centres.some((c) => c.id === activeCentreId) && centres.length) {
      activeCentreId = centres[0].id;
    }
    sel.innerHTML = centres.map((c) => `<option value="${c.id}" ${c.id === activeCentreId ? 'selected' : ''}>${QLUI.escapeHTML(c.name)}</option>`).join('');
    const current = state.centres.find((c) => c.id === activeCentreId);
    document.getElementById('activeCentreSubtitle').textContent = current ? `${current.name} · ${current.address}` : '';
    document.getElementById('provCentreSide').textContent = current ? current.name : 'Service Centre';

    const pauseBtn = document.getElementById('pauseQueueBtn');
    const pill = document.getElementById('queueStatusPill');
    if (current && current.queuePaused) {
      pauseBtn.innerHTML = '<i class="bi bi-play-fill"></i> Resume';
      pill.innerHTML = '<span class="badge bg-warning text-dark">PAUSED</span>';
    } else {
      pauseBtn.innerHTML = '<i class="bi bi-pause-fill"></i> Pause';
      pill.innerHTML = '<span class="ql-live-dot"></span> QUEUE ACTIVE';
    }

    const unread = state.notifications.filter((n) => n.userId === user.id && !n.read).length;
    const nb = document.getElementById('provNotifBadge');
    nb.textContent = unread;
    nb.classList.toggle('d-none', unread === 0);
  }

  function renderConsole(state) {
    const q = QLStore.getCentreQueueStats(activeCentreId);
    document.getElementById('waitingNavBadge').textContent = q.waiting.length;
    document.getElementById('waitingCountTag').textContent = `${q.waiting.length} waiting`;

    document.getElementById('provKpiRow').innerHTML = `
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Waiting Now</div><div class="ql-stat-value">${q.waiting.length}</div></div>
          <div class="ql-icon-box ql-icon-blue"><i class="bi bi-people-fill"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Now Serving</div><div class="ql-stat-value font-mono-token text-info">${q.serving ? q.serving.token : '—'}</div></div>
          <div class="ql-icon-box ql-icon-cyan"><i class="bi bi-broadcast"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Completed Today</div><div class="ql-stat-value">${q.completed.length}</div></div>
          <div class="ql-icon-box ql-icon-green"><i class="bi bi-check2-circle"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div><div class="ql-stat-label">Queue Wait Est.</div><div class="ql-stat-value">~${q.avgWaitMins}m</div></div>
          <div class="ql-icon-box ql-icon-amber"><i class="bi bi-clock-history"></i></div>
        </div>
      </div>`;

    const servingSvc = q.serving ? state.services.find((s) => s.id === q.serving.serviceId) : null;
    document.getElementById('nowServingToken').textContent = q.serving ? q.serving.token : '—';
    document.getElementById('nowServingCustomer').textContent = q.serving ? q.serving.customerName : 'Ready for next customer';
    document.getElementById('nowServingService').textContent = q.serving
      ? `${servingSvc ? servingSvc.name : 'Service'} · ${q.serving.slot}`
      : 'Click "Call Next Token" to serve';

    document.getElementById('completeCurrentBtn').disabled = !q.serving;
    document.getElementById('skipCurrentBtn').disabled = !q.serving;

    // Walk-in dropdowns
    const svcs = state.services.filter((s) => s.centreId === activeCentreId && s.active);
    document.getElementById('walkInService').innerHTML = svcs.map((s) => `<option value="${s.id}">${QLUI.escapeHTML(s.name)}</option>`).join('');
    document.getElementById('walkInSlot').innerHTML = state.defaultSlots.map((sl) => `<option value="${sl}">${sl}</option>`).join('');

    // Waiting queue rows
    const tbody = document.getElementById('waitingQueueBody');
    if (!q.waiting.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-4">No customers waiting right now!</td></tr>';
    } else {
      tbody.innerHTML = q.waiting.map((a) => {
        const svc = state.services.find((s) => s.id === a.serviceId);
        return `
          <tr>
            <td><span class="font-mono-token fw-bold text-primary fs-6">${a.token}</span></td>
            <td>
              <div class="fw-semibold text-navy">${QLUI.escapeHTML(a.customerName)}</div>
              <div class="small text-muted">${QLUI.escapeHTML(svc ? svc.name : '')}</div>
            </td>
            <td class="small fw-semibold">${a.slot}</td>
            <td class="text-end text-nowrap">
              <button type="button" class="btn btn-sm btn-primary me-1" data-status-id="${a.id}" data-new-status="SERVING" title="Call now">
                <i class="bi bi-megaphone"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-success me-1" data-status-id="${a.id}" data-new-status="COMPLETED" title="Complete">
                <i class="bi bi-check-lg"></i>
              </button>
              <button type="button" class="btn btn-sm btn-outline-warning" data-status-id="${a.id}" data-new-status="SKIPPED" title="Skip">
                <i class="bi bi-skip-forward"></i>
              </button>
            </td>
          </tr>`;
      }).join('');
    }

    // Skipped recall box
    const skippedBox = document.getElementById('skippedBox');
    const skippedList = document.getElementById('skippedList');
    skippedBox.classList.toggle('d-none', q.skipped.length === 0);
    skippedList.innerHTML = q.skipped.map((a) => `
      <div class="p-2 px-3 rounded-3 border bg-warning bg-opacity-10 d-flex align-items-center gap-2">
        <span class="font-mono-token fw-bold">${a.token}</span>
        <span class="small text-muted">${QLUI.escapeHTML(a.customerName)}</span>
        <button type="button" class="btn btn-sm btn-warning py-0 px-2" data-status-id="${a.id}" data-new-status="WAITING">Recall</button>
      </div>`).join('');

    bindStatusButtons(document.getElementById('view-console'));
  }

  function bindStatusButtons(root) {
    root.querySelectorAll('[data-status-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-status-id');
        const status = btn.getAttribute('data-new-status');
        const res = QLStore.updateAppointmentStatus(id, status);
        if (res.ok) {
          if (status === 'SERVING') QLUI.playChime();
          QLUI.toast(`Token ${res.appointment.token}`, `Status updated to ${status}.`, status === 'SKIPPED' ? 'warning' : 'success');
        }
      });
    });
  }

  function renderAppointments() {
    const state = QLStore.getState();
    let list = state.appointments
      .filter((a) => a.centreId === activeCentreId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (apptFilter !== 'ALL') list = list.filter((a) => a.status === apptFilter);

    const tbody = document.getElementById('allApptsBody');
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No appointments found.</td></tr>';
      return;
    }

    tbody.innerHTML = list.map((a) => {
      const svc = state.services.find((s) => s.id === a.serviceId);
      return `
        <tr>
          <td><span class="font-mono-token fw-bold">${a.token}</span></td>
          <td class="fw-semibold">${QLUI.escapeHTML(a.customerName)}</td>
          <td class="small text-muted">${QLUI.escapeHTML(svc ? svc.name : '')}</td>
          <td class="small">${a.date} · <strong>${a.slot}</strong></td>
          <td>${QLUI.statusBadge(a.status)}</td>
          <td class="text-end">
            <select class="form-select form-select-sm d-inline-block" style="width:130px;" data-select-status="${a.id}">
              ${['WAITING', 'SERVING', 'COMPLETED', 'SKIPPED', 'CANCELLED'].map((st) => `<option value="${st}" ${a.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </td>
        </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-select-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const res = QLStore.updateAppointmentStatus(sel.getAttribute('data-select-status'), sel.value);
        if (res.ok && sel.value === 'SERVING') QLUI.playChime();
      });
    });
  }

  function renderServices(state) {
    const svcs = state.services.filter((s) => s.centreId === activeCentreId);
    const wrap = document.getElementById('providerServicesList');
    if (!svcs.length) {
      wrap.innerHTML = '<div class="ql-empty">No services yet. Add one using the form on the right.</div>';
      return;
    }
    wrap.innerHTML = svcs.map((s) => `
      <div class="p-3 rounded-3 border ${s.active ? 'bg-white' : 'bg-light opacity-75'}">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex align-items-center gap-2">
              <div class="fw-bold text-navy">${QLUI.escapeHTML(s.name)}</div>
              <span class="badge ${s.active ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}">${s.active ? 'Active' : 'Paused'}</span>
            </div>
            <div class="small text-muted mt-1">${QLUI.escapeHTML(s.description)}</div>
            <div class="small mt-2 d-flex flex-wrap gap-2">
              <span class="badge bg-light text-dark border">${s.durationMins} mins</span>
              <span class="badge bg-light text-dark border">${QLUI.escapeHTML(s.fee)}</span>
              <span class="badge bg-light text-dark border">${QLUI.escapeHTML(s.counter)}</span>
            </div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <div class="input-group input-group-sm" style="width:125px;">
              <span class="input-group-text">Cap</span>
              <input type="number" class="form-control" min="1" max="30" value="${s.capacityPerSlot}" data-cap-svc="${s.id}" />
            </div>
            <button type="button" class="btn btn-sm ${s.active ? 'btn-outline-secondary' : 'btn-outline-success'}" data-toggle-svc="${s.id}">
              ${s.active ? 'Pause' : 'Enable'}
            </button>
          </div>
        </div>
      </div>`).join('');

    wrap.querySelectorAll('[data-toggle-svc]').forEach((b) => {
      b.addEventListener('click', () => QLStore.toggleServiceActive(b.getAttribute('data-toggle-svc')));
    });
    wrap.querySelectorAll('[data-cap-svc]').forEach((inp) => {
      inp.addEventListener('change', () => {
        QLStore.updateServiceCapacity(inp.getAttribute('data-cap-svc'), inp.value);
        QLUI.toast('Capacity Updated', `Slot capacity set to ${inp.value}.`, 'success');
      });
    });
  }

  function renderNotifications(state) {
    const list = state.notifications.filter((n) => n.userId === user.id);
    const el = document.getElementById('provNotifsList');
    if (!list.length) {
      el.innerHTML = '<div class="ql-empty">No alerts yet.</div>';
      return;
    }
    el.innerHTML = list.map((n) => `
      <div class="p-3 border-bottom ${!n.read ? 'bg-primary bg-opacity-10' : ''}">
        <div class="d-flex justify-content-between"><strong class="small text-navy">${QLUI.escapeHTML(n.title)}</strong><span class="small text-muted">${QLUI.formatTimeAgo(n.timestamp)}</span></div>
        <div class="small text-muted mt-1">${QLUI.escapeHTML(n.message)}</div>
      </div>`).join('');
  }

  function renderAll() {
    const state = QLStore.getState();
    renderHeader(state);
    if (activeView === 'console') renderConsole(state);
    if (activeView === 'appointments') renderAppointments();
    if (activeView === 'services') renderServices(state);
    if (activeView === 'notifications') renderNotifications(state);
  }

  QLStore.subscribe(renderAll);
  renderAll();
})();
