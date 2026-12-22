/**
 * QueueLess – Live Waiting-Room TV Display Controller
 */

(function () {
  QLUI.renderBrandLogos();

  let lastFlashedCentre = null;

  const soundBtn = document.getElementById('soundToggleBtn');
  const presetSel = document.getElementById('soundPresetSelect');
  const renderSoundUI = () => {
    const prefs = window.QLAudio ? QLAudio.getPrefs() : { muted: false, preset: 'classic' };
    soundBtn.innerHTML = !prefs.muted
      ? '<i class="bi bi-volume-up-fill me-1"></i> Sound On'
      : '<i class="bi bi-volume-mute-fill me-1"></i> Muted';
    if (presetSel) presetSel.value = prefs.preset;
  };
  renderSoundUI();

  soundBtn.addEventListener('click', () => {
    if (window.QLAudio) QLAudio.toggleMute();
    renderSoundUI();
  });
  if (presetSel) {
    presetSel.addEventListener('change', () => {
      if (window.QLAudio) {
        QLAudio.savePrefs({ preset: presetSel.value });
        QLAudio.playAlert();
      }
    });
  }

  function updateClock() {
    const now = new Date();
    document.getElementById('tvClock').textContent = now.toLocaleTimeString('en-IN', { hour12: false });
    document.getElementById('tvDate').textContent = now.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
  updateClock();
  setInterval(updateClock, 1000);

  function renderTV(state) {
    const centres = state.centres.filter((c) => c.status === 'APPROVED');
    const grid = document.getElementById('tvBoardsGrid');

    grid.innerHTML = centres.map((c) => {
      const q = QLStore.getCentreQueueStats(c.id);
      const servingSvc = q.serving ? state.services.find((s) => s.id === q.serving.serviceId) : null;
      const nextTokens = q.waiting.slice(0, 4);
      const flashCls = lastFlashedCentre === c.id ? 'ql-tv-flash' : '';
      return `
        <div class="col-md-6">
          <div class="ql-tv-card h-100 d-flex flex-column ${flashCls}">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span class="badge bg-info bg-opacity-25 text-info mb-2">${QLUI.escapeHTML(c.category)}</span>
                <h2 class="h4 fw-bold text-white mb-0">${QLUI.escapeHTML(c.name)}</h2>
              </div>
              <span class="badge ${c.queuePaused ? 'bg-warning text-dark' : 'bg-success bg-opacity-25 text-success'}">
                ${c.queuePaused ? 'PAUSED' : 'SERVING'}
              </span>
            </div>

            <div class="rounded-4 p-4 text-center my-2" style="background:rgba(6,182,212,0.1);border:1px solid rgba(34,211,238,0.28);">
              <div class="small text-white-50 text-uppercase fw-bold" style="letter-spacing:0.16em;">Now Serving</div>
              <div class="ql-tv-token-big my-2">${q.serving ? q.serving.token : '—'}</div>
              <div class="fw-semibold text-white">${q.serving ? QLUI.escapeHTML(servingSvc ? servingSvc.counter : 'Counter 1') : 'Waiting for next call'}</div>
            </div>

            <div class="mt-auto pt-3">
              <div class="d-flex justify-content-between small text-white-50 mb-2">
                <span>NEXT IN QUEUE</span>
                <span>${q.waiting.length} waiting · ~${q.avgWaitMins}m</span>
              </div>
              <div class="d-flex flex-wrap gap-2">
                ${nextTokens.length
                  ? nextTokens.map((t) => `<span class="font-mono-token fs-5 fw-bold px-3 py-1 rounded-3 bg-white bg-opacity-10 text-white">${t.token}</span>`).join('')
                  : '<span class="small text-white-50">Queue is clear</span>'}
              </div>
            </div>
          </div>
        </div>`;
    }).join('');

    document.getElementById('tvLastUpdate').textContent = `Last synced at ${new Date().toLocaleTimeString('en-IN')}`;
    lastFlashedCentre = null;
  }

  QLStore.subscribe((state, reason, payload) => {
    if (reason === 'token_called' && payload) {
      lastFlashedCentre = payload.centreId;
      if (window.QLAudio) QLAudio.playAlert();
      else QLUI.playChime();
    }
    renderTV(state);
  });

  renderTV(QLStore.getState());
})();
