/**
 * QueueLess – Customer Portal Controller
 */

(function () {
  QLUI.renderBrandLogos();
  QLUI.initSidebarMobile();

  const user = QLUI.requireRole('CUSTOMER');
  if (!user) return;

  // Populate sidebar profile
  document.getElementById('custAvatar').textContent = QLUI.initials(user.name);
  document.getElementById('custNameSide').textContent = user.name;
  document.getElementById('custEmailSide').textContent = user.email;

  const params = new URLSearchParams(window.location.search);
  let activeView = 'overview';
  let selectedCategory = 'All';
  let searchQuery = '';
  let selectedServiceId = null;
  let selectedDate = QLSeed.getTodayISO();
  let selectedSlot = null;
  let historyFilter = 'ALL';

  const titles = {
    overview: 'Customer Overview',
    book: 'Book an Appointment',
    tracker: 'Live Queue Tracker',
    history: 'Booking History',
    notifications: 'Notifications'
  };

  function switchView(view) {
    activeView = view;
    document.getElementById('pageTitle').textContent = titles[view] || 'Customer Portal';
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
  document.querySelectorAll('[data-go-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-go-view')));
  });
  document.getElementById('quickBookBtn').addEventListener('click', () => switchView('book'));
  document.getElementById('logoutBtn').addEventListener('click', () => {
    QLStore.logout();
    window.location.href = 'auth.html';
  });

  document.getElementById('serviceSearch').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderBookingCatalogue();
  });

  document.querySelectorAll('[data-hfilter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      historyFilter = btn.getAttribute('data-hfilter');
      document.querySelectorAll('[data-hfilter]').forEach((b) => {
        b.className = b === btn ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-light';
      });
      renderHistory();
    });
  });

  document.getElementById('markAllReadBtn').addEventListener('click', () => {
    QLStore.markNotificationsRead(user.id);
    QLUI.toast('All Caught Up', 'All notifications marked as read.', 'success');
  });

  function getMyAppointments(state) {
    return state.appointments
      .filter((a) => a.customerId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function buildTicketCard(apt, state) {
    const centre = state.centres.find((c) => c.id === apt.centreId);
    const service = state.services.find((s) => s.id === apt.serviceId);
    const q = QLStore.getCentreQueueStats(apt.centreId, apt.date);
    const pos = QLStore.getPositionForAppointment(apt);
    const isServing = apt.status === 'SERVING';

    const aheadList = q.waiting.filter((w) => w.tokenSeq < apt.tokenSeq).slice(0, 4);

    return `
      <div class="ql-digital-ticket p-4 mb-3">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
          <div>
            <span class="ql-live-pill dark mb-2"><span class="ql-live-dot"></span> ${isServing ? 'IT IS YOUR TURN!' : 'LIVE TRACKING'}</span>
            <h3 class="h5 fw-bold mb-0">${QLUI.escapeHTML(service ? service.name : 'Service')}</h3>
            <div class="small text-white-50">${QLUI.escapeHTML(centre ? centre.name : '')} · ${QLUI.escapeHTML(service ? service.counter : 'Counter')}</div>
          </div>
          <div class="text-end">
            <div class="small text-white-50" style="font-size:0.7rem;">DATE &amp; SLOT</div>
            <div class="fw-bold small">${QLUI.escapeHTML(apt.date)}</div>
            <div class="small text-info fw-semibold">${QLUI.escapeHTML(apt.slot)}</div>
          </div>
        </div>

        <div class="row g-3 text-center">
          <div class="col-4">
            <div class="rounded-3 p-2" style="background:rgba(255,255,255,0.09);">
              <div class="text-white-50" style="font-size:0.68rem;font-weight:700;">NOW SERVING</div>
              <div class="font-mono-token fs-4 fw-bold text-info">${q.serving ? q.serving.token : '—'}</div>
            </div>
          </div>
          <div class="col-4">
            <div class="rounded-3 p-2" style="background:linear-gradient(135deg,#2563eb,#06b6d4);">
              <div class="text-white-50" style="font-size:0.68rem;font-weight:700;">YOUR TOKEN</div>
              <div class="font-mono-token fs-4 fw-bold text-white">${apt.token}</div>
            </div>
          </div>
          <div class="col-4">
            <div class="rounded-3 p-2" style="background:rgba(255,255,255,0.09);">
              <div class="text-white-50" style="font-size:0.68rem;font-weight:700;">EST. WAIT</div>
              <div class="fs-4 fw-bold text-white">${isServing ? 'NOW' : `~${pos.waitMins}m`}</div>
            </div>
          </div>
        </div>

        <div class="ql-ticket-divider"></div>

        <div class="d-flex justify-content-between small mb-2">
          <span class="text-white-50">${isServing ? 'Please proceed to the counter immediately' : `${pos.ahead} token(s) ahead of you`}</span>
          <span class="fw-bold text-info">${isServing ? '100%' : `${pos.progress}%`}</span>
        </div>
        <div class="ql-progress mb-3">
          <div class="ql-progress-bar" style="width:${isServing ? 100 : pos.progress}%"></div>
        </div>

        ${aheadList.length > 0 ? `
          <div class="d-flex flex-wrap align-items-center gap-2 mb-3 small">
            <span class="text-white-50">Ahead in queue:</span>
            ${aheadList.map((w) => `<span class="badge bg-white bg-opacity-10 font-mono-token">${w.token}</span>`).join('')}
          </div>
        ` : ''}

        <div class="d-flex justify-content-between align-items-center">
          <span class="small text-white-50">${centre && centre.queuePaused ? '<i class="bi bi-pause-circle text-warning me-1"></i>Queue temporarily paused' : '<i class="bi bi-wifi text-success me-1"></i>Connected to live queue'}</span>
          ${apt.status === 'WAITING' ? `
            <button type="button" class="btn btn-sm btn-outline-light" data-cancel-apt="${apt.id}">
              <i class="bi bi-x-circle me-1"></i> Cancel Token
            </button>` : ''}
        </div>
      </div>`;
  }

  function renderBadgesAndKPIs(state) {
    const myAppts = getMyAppointments(state);
    const active = myAppts.filter((a) => a.status === 'WAITING' || a.status === 'SERVING');
    const completed = myAppts.filter((a) => a.status === 'COMPLETED');
    const myNotifs = state.notifications.filter((n) => n.userId === user.id);
    const unread = myNotifs.filter((n) => !n.read).length;

    const actBadge = document.getElementById('activeTokensBadge');
    actBadge.textContent = active.length;
    actBadge.classList.toggle('d-none', active.length === 0);

    const nBadge = document.getElementById('notifBadge');
    nBadge.textContent = unread;
    nBadge.classList.toggle('d-none', unread === 0);

    const nextApt = active[0];
    const nextPos = nextApt ? QLStore.getPositionForAppointment(nextApt) : null;

    document.getElementById('custKpiRow').innerHTML = `
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div>
            <div class="ql-stat-label">Active Tokens</div>
            <div class="ql-stat-value">${active.length}</div>
          </div>
          <div class="ql-icon-box ql-icon-blue"><i class="bi bi-ticket-perforated-fill"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div>
            <div class="ql-stat-label">Next Token</div>
            <div class="ql-stat-value font-mono-token text-primary">${nextApt ? nextApt.token : '—'}</div>
          </div>
          <div class="ql-icon-box ql-icon-cyan"><i class="bi bi-hash"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div>
            <div class="ql-stat-label">Est. Wait Time</div>
            <div class="ql-stat-value">${nextApt ? (nextApt.status === 'SERVING' ? 'Now!' : `~${nextPos.waitMins}m`) : '0m'}</div>
          </div>
          <div class="ql-icon-box ql-icon-amber"><i class="bi bi-hourglass-split"></i></div>
        </div>
      </div>
      <div class="col-6 col-xl-3">
        <div class="ql-stat-card">
          <div>
            <div class="ql-stat-label">Completed Visits</div>
            <div class="ql-stat-value">${completed.length}</div>
          </div>
          <div class="ql-icon-box ql-icon-green"><i class="bi bi-check-circle-fill"></i></div>
        </div>
      </div>`;
  }

  function renderOverview(state) {
    const myAppts = getMyAppointments(state);
    const active = myAppts.filter((a) => a.status === 'WAITING' || a.status === 'SERVING');
    const ticketWrap = document.getElementById('overviewActiveTicket');
    if (active.length > 0) {
      ticketWrap.innerHTML = buildTicketCard(active[0], state);
      bindCancelButtons(ticketWrap);
    } else {
      ticketWrap.innerHTML = `
        <div class="ql-card ql-empty h-100 d-flex flex-column justify-content-center align-items-center">
          <div class="ql-icon-box ql-icon-blue mb-3" style="width:58px;height:58px;font-size:1.5rem;"><i class="bi bi-calendar-plus"></i></div>
          <h3 class="h6 fw-bold text-navy">No Active Queue Tokens</h3>
          <p class="small mb-3">Book an appointment slot to receive an instant digital token and live ETA.</p>
          <button type="button" class="btn btn-ql-primary btn-sm" id="emptyBookBtn">Book Now</button>
        </div>`;
      ticketWrap.querySelector('#emptyBookBtn').addEventListener('click', () => switchView('book'));
    }

    const notifs = state.notifications.filter((n) => n.userId === user.id).slice(0, 4);
    const nEl = document.getElementById('overviewNotifs');
    nEl.innerHTML = notifs.length
      ? notifs.map((n) => `
          <div class="d-flex gap-3 py-2 border-bottom border-light">
            <div class="mt-1">
              <i class="bi ${n.type === 'success' ? 'bi-check-circle-fill text-success' : n.type === 'warning' ? 'bi-exclamation-circle-fill text-warning' : 'bi-info-circle-fill text-primary'}"></i>
            </div>
            <div class="min-w-0">
              <div class="small fw-bold text-navy">${QLUI.escapeHTML(n.title)} ${!n.read ? '<span class="badge bg-info text-dark ms-1" style="font-size:0.6rem;">NEW</span>' : ''}</div>
              <div class="text-muted" style="font-size:0.8rem;">${QLUI.escapeHTML(n.message)}</div>
              <div class="text-muted mt-1" style="font-size:0.72rem;">${QLUI.formatTimeAgo(n.timestamp)}</div>
            </div>
          </div>`).join('')
      : '<div class="small text-muted py-3 text-center">No notifications yet.</div>';

    const approved = state.centres.filter((c) => c.status === 'APPROVED').slice(0, 4);
    document.getElementById('overviewQuickCentres').innerHTML = approved.map((c) => {
      const q = QLStore.getCentreQueueStats(c.id);
      return `
        <div class="col-md-6 col-xl-3">
          <div class="p-3 rounded-3 border bg-light h-100 d-flex flex-column">
            <span class="ql-badge ql-badge-waiting align-self-start mb-2">${QLUI.escapeHTML(c.category)}</span>
            <div class="fw-bold small text-navy mb-1">${QLUI.escapeHTML(c.name)}</div>
            <div class="small text-muted mb-2">${q.waiting.length} waiting · Serving <strong class="font-mono-token text-primary">${q.serving ? q.serving.token : '—'}</strong></div>
            <button type="button" class="btn btn-ql-outline btn-sm mt-auto" data-pick-centre="${c.id}">Select Centre</button>
          </div>
        </div>`;
    }).join('');
    document.querySelectorAll('[data-pick-centre]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-pick-centre');
        const firstSvc = state.services.find((s) => s.centreId === cid && s.active);
        if (firstSvc) {
          selectedServiceId = firstSvc.id;
          selectedSlot = null;
        }
        switchView('book');
      });
    });
  }

  function renderBookingCatalogue() {
    const state = QLStore.getState();
    const approvedCentres = state.centres.filter((c) => c.status === 'APPROVED');
    const categories = ['All', ...new Set(approvedCentres.map((c) => c.category))];

    document.getElementById('categoryFilterBar').innerHTML = categories.map((cat) => `
      <button type="button" class="btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-light border'}" data-cat="${QLUI.escapeHTML(cat)}">
        ${QLUI.escapeHTML(cat)}
      </button>`).join('');
    document.querySelectorAll('[data-cat]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedCategory = b.getAttribute('data-cat');
        renderBookingCatalogue();
      });
    });

    const filtered = approvedCentres.filter((c) => {
      const catOk = selectedCategory === 'All' || c.category === selectedCategory;
      const svcs = state.services.filter((s) => s.centreId === c.id && s.active);
      const q = searchQuery;
      const textOk =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        svcs.some((s) => s.name.toLowerCase().includes(q));
      return catOk && textOk;
    });

    const listEl = document.getElementById('centresBookList');
    if (!filtered.length) {
      listEl.innerHTML = '<div class="ql-card ql-empty">No matching service centres found. Try a different search or category.</div>';
    } else {
      listEl.innerHTML = filtered.map((c) => {
        const svcs = state.services.filter((s) => s.centreId === c.id && s.active);
        const q = QLStore.getCentreQueueStats(c.id);
        return `
          <div class="ql-card p-4">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <div>
                <div class="d-flex align-items-center gap-2 mb-1">
                  <span class="ql-badge ql-badge-waiting">${QLUI.escapeHTML(c.category)}</span>
                  <span class="small fw-bold text-warning"><i class="bi bi-star-fill"></i> ${c.rating}</span>
                </div>
                <h3 class="h6 fw-bold text-navy mb-0">${QLUI.escapeHTML(c.name)}</h3>
                <div class="small text-muted"><i class="bi bi-geo-alt me-1"></i>${QLUI.escapeHTML(c.address)} · ${QLUI.escapeHTML(c.openHours)}</div>
              </div>
              <div class="text-end small">
                <div class="text-muted" style="font-size:0.7rem;">NOW SERVING</div>
                <div class="font-mono-token fw-bold text-primary fs-6">${q.serving ? q.serving.token : '—'}</div>
                <div class="text-muted">${q.waiting.length} waiting</div>
              </div>
            </div>

            <div class="d-flex flex-column gap-2">
              ${svcs.map((s) => {
                const isSelected = s.id === selectedServiceId;
                return `
                  <div class="p-3 rounded-3 border ${isSelected ? 'border-primary bg-primary bg-opacity-10' : 'bg-light'} d-flex flex-wrap justify-content-between align-items-center gap-2 cursor-pointer" data-select-svc="${s.id}">
                    <div>
                      <div class="fw-bold small text-navy">${QLUI.escapeHTML(s.name)}</div>
                      <div class="text-muted" style="font-size:0.78rem;">${QLUI.escapeHTML(s.description)}</div>
                      <div class="mt-1 small">
                        <span class="badge bg-white text-dark border me-1"><i class="bi bi-clock me-1"></i>${s.durationMins}m</span>
                        <span class="badge bg-white text-dark border me-1">${QLUI.escapeHTML(s.fee)}</span>
                        <span class="badge bg-white text-dark border">${QLUI.escapeHTML(s.counter)}</span>
                      </div>
                    </div>
                    <button type="button" class="btn btn-sm ${isSelected ? 'btn-primary' : 'btn-ql-outline'}">
                      ${isSelected ? '<i class="bi bi-check2 me-1"></i>Selected' : 'Select'}
                    </button>
                  </div>`;
              }).join('') || '<div class="small text-muted">No active services listed yet.</div>'}
            </div>
          </div>`;
      }).join('');

      listEl.querySelectorAll('[data-select-svc]').forEach((el) => {
        el.addEventListener('click', () => {
          selectedServiceId = el.getAttribute('data-select-svc');
          selectedSlot = null;
          renderBookingCatalogue();
        });
      });
    }

    renderBookingPanel(state);
  }

  function renderBookingPanel(state) {
    const area = document.getElementById('bookingFormArea');
    const svc = state.services.find((s) => s.id === selectedServiceId);
    if (!svc) {
      area.innerHTML = `
        <div class="ql-empty py-4">
          <i class="bi bi-hand-index-thumb fs-2 text-primary opacity-50"></i>
          <div class="small mt-2">Select any service on the left to view available time slots &amp; capacity.</div>
        </div>`;
      return;
    }

    const centre = state.centres.find((c) => c.id === svc.centreId);
    const slots = QLStore.getSlotAvailability(svc.id, selectedDate);
    if (selectedSlot && !slots.some((sl) => sl.slot === selectedSlot && !sl.full)) {
      selectedSlot = null;
    }

    area.innerHTML = `
      <div class="p-3 rounded-3 bg-light mb-3">
        <div class="small text-primary fw-bold">${QLUI.escapeHTML(centre ? centre.name : '')}</div>
        <div class="fw-bold text-navy">${QLUI.escapeHTML(svc.name)}</div>
        <div class="small text-muted">${svc.durationMins} mins · ${QLUI.escapeHTML(svc.fee)} · ${QLUI.escapeHTML(svc.counter)}</div>
      </div>

      <div class="mb-3">
        <label for="bookDate" class="form-label small fw-bold">Choose Date</label>
        <input type="date" class="form-control" id="bookDate" value="${selectedDate}" min="${QLSeed.getTodayISO()}" />
      </div>

      <div class="mb-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <label class="form-label small fw-bold mb-0">Available Time Slots</label>
          <span class="small text-muted">Cap: ${svc.capacityPerSlot}/slot</span>
        </div>
        <div class="ql-slot-grid">
          ${slots.map((sl) => `
            <button type="button" class="ql-slot-btn ${selectedSlot === sl.slot ? 'selected' : ''}" data-slot="${sl.slot}" ${sl.full ? 'disabled' : ''}>
              <div class="fw-bold small">${sl.slot}</div>
              <small class="${sl.full ? 'text-danger' : 'text-muted'}" style="font-size:0.72rem;">
                ${sl.full ? 'FULL' : `${sl.remaining} of ${sl.capacity} left`}
              </small>
            </button>`).join('')}
        </div>
      </div>

      <div class="mb-3">
        <label for="bookNotes" class="form-label small fw-bold">Visit Notes (Optional)</label>
        <textarea class="form-control" id="bookNotes" rows="2" placeholder="Any short note for the provider..."></textarea>
      </div>

      <button type="button" class="btn btn-ql-primary w-100 py-2" id="confirmBookBtn" ${selectedSlot ? '' : 'disabled'}>
        <i class="bi bi-ticket-perforated-fill me-1"></i>
        ${selectedSlot ? `Confirm &amp; Get Token (${selectedSlot})` : 'Select a Time Slot First'}
      </button>`;

    area.querySelector('#bookDate').addEventListener('change', (e) => {
      selectedDate = e.target.value || QLSeed.getTodayISO();
      selectedSlot = null;
      renderBookingPanel(QLStore.getState());
    });

    area.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSlot = btn.getAttribute('data-slot');
        renderBookingPanel(QLStore.getState());
      });
    });

    const confirmBtn = area.querySelector('#confirmBookBtn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        const notes = area.querySelector('#bookNotes').value;
        const res = QLStore.bookAppointment({
          centreId: svc.centreId,
          serviceId: svc.id,
          date: selectedDate,
          slot: selectedSlot,
          notes,
          customer: user
        });
        if (!res.ok) {
          QLUI.toast('Booking Failed', res.error, 'danger');
          return;
        }
        selectedSlot = null;
        QLUI.playChime();
        document.getElementById('modalTokenNum').textContent = res.appointment.token;
        const passWrap = document.getElementById('modalQrPass');
        if (passWrap && window.QLPass) {
          const passCode = QLPass.buildPassCode(res.appointment.token, res.appointment.date);
          passWrap.innerHTML = `${QLPass.renderSVG(passCode, 128)}<div class="font-mono-token small text-muted mt-1">${passCode}</div>`;
        }
        document.getElementById('modalTokenDetails').innerHTML = `
          <div class="d-flex justify-content-between py-1 border-bottom"><span class="text-muted">Centre</span><strong>${QLUI.escapeHTML(centre.name)}</strong></div>
          <div class="d-flex justify-content-between py-1 border-bottom"><span class="text-muted">Service</span><strong>${QLUI.escapeHTML(svc.name)}</strong></div>
          <div class="d-flex justify-content-between py-1 border-bottom"><span class="text-muted">Date &amp; Slot</span><strong>${res.appointment.date} · ${res.appointment.slot}</strong></div>
          <div class="d-flex justify-content-between py-1"><span class="text-muted">Counter</span><strong>${QLUI.escapeHTML(svc.counter)}</strong></div>`;
        const modal = new bootstrap.Modal(document.getElementById('tokenModal'));
        modal.show();
        document.getElementById('modalTrackBtn').onclick = () => switchView('tracker');
        const calBtn = document.getElementById('modalCalendarBtn');
        if (calBtn && window.QLCalendar) {
          calBtn.onclick = () => QLCalendar.download({
            token: res.appointment.token,
            serviceName: svc.name,
            centreName: centre.name,
            address: centre.address,
            date: res.appointment.date,
            slot: res.appointment.slot,
            durationMins: svc.durationMins
          });
        }
      });
    }
  }

  function renderTracker(state) {
    const myAppts = getMyAppointments(state);
    const active = myAppts.filter((a) => a.status === 'WAITING' || a.status === 'SERVING');
    const container = document.getElementById('trackerContainer');
    if (!active.length) {
      container.innerHTML = `
        <div class="ql-card ql-empty">
          <div class="ql-icon-box ql-icon-cyan mx-auto mb-3" style="width:60px;height:60px;font-size:1.6rem;"><i class="bi bi-broadcast"></i></div>
          <h3 class="h5 fw-bold text-navy">Nothing to Track Right Now</h3>
          <p class="small mb-3">Once you book an appointment, your digital token and live queue position will appear here automatically.</p>
          <button type="button" class="btn btn-ql-primary" id="trackerBookNow">Book an Appointment</button>
        </div>`;
      container.querySelector('#trackerBookNow').onclick = () => switchView('book');
      return;
    }

    container.innerHTML = `
      <div class="row g-4">
        ${active.map((a) => `<div class="col-lg-6">${buildTicketCard(a, state)}</div>`).join('')}
      </div>`;
    bindCancelButtons(container);
  }

  function bindCancelButtons(root) {
    root.querySelectorAll('[data-cancel-apt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-cancel-apt');
        if (confirm('Cancel this appointment and release your queue token?')) {
          const res = QLStore.cancelAppointment(id, user.id);
          if (res.ok) QLUI.toast('Appointment Cancelled', 'Your slot has been released.', 'warning');
        }
      });
    });
  }

  function renderHistory() {
    const state = QLStore.getState();
    let list = getMyAppointments(state);
    if (historyFilter === 'ACTIVE') list = list.filter((a) => a.status === 'WAITING' || a.status === 'SERVING');
    else if (historyFilter !== 'ALL') list = list.filter((a) => a.status === historyFilter);

    const tbody = document.getElementById('historyTableBody');
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">No appointments found for this filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((a) => {
      const centre = state.centres.find((c) => c.id === a.centreId);
      const svc = state.services.find((s) => s.id === a.serviceId);
      return `
        <tr>
          <td><span class="font-mono-token fw-bold text-navy">${a.token}</span></td>
          <td>
            <div class="fw-semibold text-navy">${QLUI.escapeHTML(svc ? svc.name : 'Service')}</div>
            <div class="small text-muted">${QLUI.escapeHTML(centre ? centre.name : '')}</div>
          </td>
          <td>
            <div class="fw-semibold small">${a.date}</div>
            <div class="small text-muted">${a.slot}</div>
          </td>
          <td>${QLUI.statusBadge(a.status)}</td>
          <td class="text-end">
            ${a.status === 'WAITING'
              ? `<button type="button" class="btn btn-sm btn-outline-danger" data-cancel-apt="${a.id}">Cancel</button>`
              : a.status === 'SERVING'
                ? `<button type="button" class="btn btn-sm btn-primary" data-track-now="1">Track</button>`
                : a.status === 'COMPLETED'
                  ? `<button type="button" class="btn btn-sm btn-outline-warning" data-rate-apt="${a.id}">${(() => { const fb = QLStore.getFeedbackForAppointment(a.id); return fb ? '★ ' + fb.rating + '/5' : '<i class="bi bi-star me-1"></i>Rate'; })()}</button>`
                  : `<span class="small text-muted">—</span>`}
          </td>
        </tr>`;
    }).join('');

    bindCancelButtons(tbody);
    tbody.querySelectorAll('[data-track-now]').forEach((b) => {
      b.addEventListener('click', () => switchView('tracker'));
    });
    tbody.querySelectorAll('[data-rate-apt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (window.QLFeedback) QLFeedback.openModal(b.getAttribute('data-rate-apt'), user.id);
      });
    });
  }

  function renderNotifications(state) {
    const list = state.notifications.filter((n) => n.userId === user.id);
    const el = document.getElementById('notificationsList');
    if (!list.length) {
      el.innerHTML = '<div class="ql-empty">No notifications yet.</div>';
      return;
    }
    el.innerHTML = list.map((n) => `
      <div class="p-3 p-md-4 border-bottom d-flex gap-3 ${!n.read ? 'bg-primary bg-opacity-10' : ''}">
        <div class="ql-icon-box ${n.type === 'success' ? 'ql-icon-green' : n.type === 'warning' ? 'ql-icon-amber' : 'ql-icon-blue'}" style="width:40px;height:40px;font-size:1rem;">
          <i class="bi ${n.type === 'success' ? 'bi-check-circle-fill' : n.type === 'warning' ? 'bi-exclamation-triangle-fill' : 'bi-bell-fill'}"></i>
        </div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between gap-2">
            <div class="fw-bold small text-navy">${QLUI.escapeHTML(n.title)}</div>
            <span class="small text-muted">${QLUI.formatTimeAgo(n.timestamp)}</span>
          </div>
          <div class="small text-muted mt-1">${QLUI.escapeHTML(n.message)}</div>
        </div>
      </div>`).join('');
  }

  function renderAll() {
    const state = QLStore.getState();
    renderBadgesAndKPIs(state);
    if (activeView === 'overview') renderOverview(state);
    if (activeView === 'book') renderBookingCatalogue();
    if (activeView === 'tracker') renderTracker(state);
    if (activeView === 'history') renderHistory();
    if (activeView === 'notifications') renderNotifications(state);
  }

  // Deep-link support from landing page (?centre=c-1)
  const centreParam = params.get('centre');
  if (centreParam) {
    const st = QLStore.getState();
    const firstSvc = st.services.find((s) => s.centreId === centreParam && s.active);
    if (firstSvc) selectedServiceId = firstSvc.id;
    switchView('book');
  } else {
    renderAll();
  }

  QLStore.subscribe((state, reason, payload) => {
    renderAll();
    if (reason === 'token_called' && payload && payload.servingToken) {
      const mine = state.appointments.find(
        (a) => a.customerId === user.id && a.token === payload.servingToken && a.status === 'SERVING'
      );
      if (mine) {
        QLUI.playChime();
        QLUI.toast(`YOUR TURN: ${mine.token}!`, 'Please proceed to the counter now.', 'success');
      }
    }
  });
})();
