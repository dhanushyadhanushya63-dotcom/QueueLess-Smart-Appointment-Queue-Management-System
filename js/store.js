/**
 * QueueLess – Centralized Store & Real-Time Queue Sync Engine
 * ---------------------------------------------------------------------------
 * Currently runs on localStorage + BroadcastChannel so all 3 roles
 * (Customer, Service Provider, Admin) and the TV Display update LIVE across tabs!
 *
 * SPRING BOOT INTEGRATION READY:
 * Set USE_BACKEND_API = true and point API_BASE_URL to your Spring Boot server
 * to swap mock calls with real REST APIs + STOMP over WebSocket.
 */

window.QLStore = (function () {
  const STORAGE_KEY = 'queueless_state_v2';
  const SESSION_KEY = 'queueless_session_v1';
  const CHANNEL_NAME = 'queueless_live_channel';

  const CONFIG = {
    USE_BACKEND_API: false,
    API_BASE_URL: 'http://localhost:8080/api',
    WS_ENDPOINT: 'http://localhost:8080/ws-queueless'
  };

  const listeners = new Set();
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

  function emit(reason = 'update', payload = null) {
    listeners.forEach((fn) => {
      try { fn(getState(), reason, payload); } catch (e) { console.error(e); }
    });
  }

  if (channel) {
    channel.onmessage = (evt) => {
      const data = evt.data || {};
      emit(data.reason || 'sync', data.payload || null);
    };
  }

  window.addEventListener('storage', (evt) => {
    if (evt.key === STORAGE_KEY) {
      emit('sync', null);
    }
  });

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.warn('QueueLess: resetting corrupted state', e);
    }
    const fresh = QLSeed.createInitialState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }

  function saveState(state, reason = 'update', payload = null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (channel) {
      channel.postMessage({ reason, payload, ts: Date.now() });
    }
    emit(reason, payload);
    return state;
  }

  function resetDemoData() {
    const fresh = QLSeed.createInitialState();
    saveState(fresh, 'reset');
    return fresh;
  }

  /* ---------- Authentication & Session ---------- */
  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      const state = getState();
      return state.users.find((u) => u.id === session.userId) || null;
    } catch {
      return null;
    }
  }

  function login(email, password, expectedRole = null) {
    const state = getState();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
    );
    if (!user) return { ok: false, error: 'No account found with this email address.' };
    if (user.password !== password) return { ok: false, error: 'Incorrect password. Please try again.' };
    if (user.status === 'SUSPENDED') return { ok: false, error: 'This account has been suspended by Admin.' };
    if (expectedRole && user.role !== expectedRole) {
      return { ok: false, error: `This email is registered as ${user.role}. Please switch role tab.` };
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, role: user.role, loginAt: Date.now() }));
    return { ok: true, user };
  }

  function quickLogin(role) {
    const state = getState();
    const user = state.users.find((u) => u.role === role && u.status === 'ACTIVE');
    if (!user) return { ok: false, error: 'No demo user available for this role.' };
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: user.id, role: user.role, loginAt: Date.now() }));
    return { ok: true, user };
  }

  function register({ name, email, phone, password, role, centreName, category, address }) {
    const state = getState();
    const normalized = String(email).trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }

    const userId = 'u-' + Date.now();
    const newUser = {
      id: userId,
      name: name.trim(),
      email: normalized,
      phone: phone.trim() || '+91 90000 00000',
      password,
      role: role || 'CUSTOMER',
      status: 'ACTIVE',
      createdAt: QLSeed.getTodayISO()
    };

    if (role === 'PROVIDER') {
      const centreId = 'c-' + Date.now();
      const prefix = (centreName || 'S').trim().charAt(0).toUpperCase() || 'Q';
      const newCentre = {
        id: centreId,
        name: (centreName || `${name}'s Service Centre`).trim(),
        category: category || 'General',
        address: (address || 'Main Road, Chennai').trim(),
        openHours: '09:00 AM – 06:00 PM',
        rating: 4.5,
        tokenPrefix: prefix,
        providerId: userId,
        status: 'PENDING',
        queuePaused: false,
        avgServiceMins: 10
      };
      newUser.centreId = centreId;
      state.centres.push(newCentre);
      state.tokenCounters[centreId] = 0;
      addNotificationInternal(
        state,
        'u-admin-1',
        'New Centre Pending Approval',
        `${newCentre.name} registered by ${newUser.name} and awaits approval.`,
        'warning'
      );
    }

    state.users.push(newUser);
    saveState(state, 'register');
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: newUser.id, role: newUser.role, loginAt: Date.now() }));
    return { ok: true, user: newUser };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  /* ---------- Notifications helper ---------- */
  function addNotificationInternal(state, userId, title, message, type = 'info') {
    state.notifications.unshift({
      id: 'n-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      userId,
      title,
      message,
      type,
      read: false,
      timestamp: new Date().toISOString()
    });
    if (state.notifications.length > 60) {
      state.notifications.length = 60;
    }
  }

  function markNotificationsRead(userId) {
    const state = getState();
    state.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    saveState(state, 'notifications_read');
  }

  /* ---------- Slot Capacity & Queue Metrics ---------- */
  function getSlotAvailability(serviceId, date) {
    const state = getState();
    const service = state.services.find((s) => s.id === serviceId);
    if (!service) return [];
    const capacity = service.capacityPerSlot || 4;
    return state.defaultSlots.map((slot) => {
      const booked = state.appointments.filter(
        (a) =>
          a.serviceId === serviceId &&
          a.date === date &&
          a.slot === slot &&
          a.status !== 'CANCELLED'
      ).length;
      return {
        slot,
        capacity,
        booked,
        remaining: Math.max(0, capacity - booked),
        full: booked >= capacity
      };
    });
  }

  function getCentreQueueStats(centreId, date = QLSeed.getTodayISO()) {
    const state = getState();
    const centre = state.centres.find((c) => c.id === centreId);
    const todayAppts = state.appointments.filter((a) => a.centreId === centreId && a.date === date);
    const serving = todayAppts.find((a) => a.status === 'SERVING') || null;
    const waiting = todayAppts
      .filter((a) => a.status === 'WAITING')
      .sort((a, b) => a.tokenSeq - b.tokenSeq);
    const completed = todayAppts.filter((a) => a.status === 'COMPLETED');
    const skipped = todayAppts.filter((a) => a.status === 'SKIPPED');
    const avgMins = centre ? centre.avgServiceMins : 8;
    return {
      centre,
      serving,
      waiting,
      completed,
      skipped,
      total: todayAppts.filter((a) => a.status !== 'CANCELLED').length,
      avgWaitMins: waiting.length * avgMins
    };
  }

  function getPositionForAppointment(apt) {
    if (!apt || apt.status !== 'WAITING') return { ahead: 0, waitMins: 0, progress: apt && apt.status === 'COMPLETED' ? 100 : apt && apt.status === 'SERVING' ? 92 : 0 };
    const state = getState();
    const centre = state.centres.find((c) => c.id === apt.centreId);
    const aheadList = state.appointments.filter(
      (a) =>
        a.centreId === apt.centreId &&
        a.date === apt.date &&
        a.status === 'WAITING' &&
        a.tokenSeq < apt.tokenSeq
    );
    const servingExists = state.appointments.some(
      (a) => a.centreId === apt.centreId && a.date === apt.date && a.status === 'SERVING'
    );
    const ahead = aheadList.length + (servingExists ? 1 : 0);
    const avgMins = centre ? centre.avgServiceMins : 8;
    const totalBefore = state.appointments.filter(
      (a) => a.centreId === apt.centreId && a.date === apt.date && a.tokenSeq <= apt.tokenSeq && a.status !== 'CANCELLED'
    ).length || 1;
    const done = state.appointments.filter(
      (a) => a.centreId === apt.centreId && a.date === apt.date && a.status === 'COMPLETED' && a.tokenSeq < apt.tokenSeq
    ).length;
    const progress = Math.min(90, Math.max(12, Math.round(((done + (servingExists ? 0.5 : 0)) / totalBefore) * 100)));
    return {
      ahead,
      waitMins: Math.max(avgMins, ahead * avgMins),
      progress
    };
  }

  /* ---------- Customer Booking Actions ---------- */
  function bookAppointment({ centreId, serviceId, date, slot, notes, customer }) {
    const state = getState();
    const centre = state.centres.find((c) => c.id === centreId);
    const service = state.services.find((s) => s.id === serviceId);
    if (!centre || !service) return { ok: false, error: 'Selected service is unavailable.' };

    const bookedCount = state.appointments.filter(
      (a) => a.serviceId === serviceId && a.date === date && a.slot === slot && a.status !== 'CANCELLED'
    ).length;
    if (bookedCount >= (service.capacityPerSlot || 4)) {
      return { ok: false, error: 'Sorry, this time slot is now full. Please select another slot.' };
    }

    const nextSeq = (state.tokenCounters[centreId] || 0) + 1;
    state.tokenCounters[centreId] = nextSeq;
    const token = `${centre.tokenPrefix || 'Q'}-${String(nextSeq).padStart(3, '0')}`;

    const apt = {
      id: 'apt-' + Date.now(),
      token,
      tokenSeq: nextSeq,
      centreId,
      serviceId,
      customerId: customer.id,
      customerName: customer.name,
      date,
      slot,
      status: 'WAITING',
      notes: (notes || '').trim(),
      createdAt: new Date().toISOString()
    };

    state.appointments.push(apt);
    addNotificationInternal(
      state,
      customer.id,
      `Token ${token} Confirmed`,
      `${service.name} at ${centre.name} on ${date} (${slot}).`,
      'success'
    );
    if (centre.providerId) {
      addNotificationInternal(
        state,
        centre.providerId,
        `New Booking: ${token}`,
        `${customer.name} booked ${service.name} (${slot}).`,
        'info'
      );
    }

    saveState(state, 'booking_created', { token, centreId });
    return { ok: true, appointment: apt };
  }

  function cancelAppointment(appointmentId, userId) {
    const state = getState();
    const apt = state.appointments.find((a) => a.id === appointmentId);
    if (!apt) return { ok: false, error: 'Appointment not found.' };
    if (apt.status === 'COMPLETED' || apt.status === 'CANCELLED') {
      return { ok: false, error: 'This appointment cannot be cancelled.' };
    }
    apt.status = 'CANCELLED';
    addNotificationInternal(
      state,
      userId || apt.customerId,
      `Token ${apt.token} Cancelled`,
      `Your appointment for ${apt.slot} (${apt.date}) has been cancelled.`,
      'warning'
    );
    saveState(state, 'booking_cancelled', { token: apt.token, centreId: apt.centreId });
    return { ok: true };
  }

  /* ---------- Provider Queue Actions ---------- */
  function callNextToken(centreId) {
    const state = getState();
    const today = QLSeed.getTodayISO();
    const centre = state.centres.find((c) => c.id === centreId);
    if (!centre) return { ok: false, error: 'Centre not found.' };

    // Mark current serving as completed
    const current = state.appointments.find(
      (a) => a.centreId === centreId && a.date === today && a.status === 'SERVING'
    );
    if (current) {
      current.status = 'COMPLETED';
      addNotificationInternal(
        state,
        current.customerId,
        `Token ${current.token} Completed`,
        `Thank you for visiting ${centre.name}.`,
        'success'
      );
    }

    const next = state.appointments
      .filter((a) => a.centreId === centreId && a.date === today && a.status === 'WAITING')
      .sort((a, b) => a.tokenSeq - b.tokenSeq)[0];

    if (!next) {
      saveState(state, 'queue_updated', { centreId, servingToken: null });
      return { ok: true, next: null, message: current ? `Completed ${current.token}. No more waiting tokens.` : 'Queue is currently empty.' };
    }

    next.status = 'SERVING';
    addNotificationInternal(
      state,
      next.customerId,
      `NOW SERVING: ${next.token}!`,
      `Please proceed to the counter at ${centre.name}.`,
      'success'
    );

    // Also alert the next-in-line customer
    const upcoming = state.appointments
      .filter((a) => a.centreId === centreId && a.date === today && a.status === 'WAITING')
      .sort((a, b) => a.tokenSeq - b.tokenSeq)[0];
    if (upcoming) {
      addNotificationInternal(
        state,
        upcoming.customerId,
        `Get Ready! You're Next (${upcoming.token})`,
        `Token ${next.token} is now serving at ${centre.name}. Please stay nearby.`,
        'warning'
      );
    }

    saveState(state, 'token_called', { centreId, servingToken: next.token });
    return { ok: true, next, completed: current };
  }

  function updateAppointmentStatus(appointmentId, newStatus) {
    const state = getState();
    const apt = state.appointments.find((a) => a.id === appointmentId);
    if (!apt) return { ok: false, error: 'Appointment not found.' };

    const today = QLSeed.getTodayISO();
    if (newStatus === 'SERVING') {
      state.appointments.forEach((a) => {
        if (a.centreId === apt.centreId && a.date === today && a.status === 'SERVING' && a.id !== apt.id) {
          a.status = 'COMPLETED';
        }
      });
    }

    apt.status = newStatus;
    const centre = state.centres.find((c) => c.id === apt.centreId);
    addNotificationInternal(
      state,
      apt.customerId,
      `Token ${apt.token} → ${newStatus}`,
      `Queue update from ${centre ? centre.name : 'service centre'}.`,
      newStatus === 'SERVING' || newStatus === 'COMPLETED' ? 'success' : 'warning'
    );

    saveState(state, newStatus === 'SERVING' ? 'token_called' : 'queue_updated', {
      centreId: apt.centreId,
      servingToken: newStatus === 'SERVING' ? apt.token : null
    });
    return { ok: true, appointment: apt };
  }

  function toggleQueuePause(centreId) {
    const state = getState();
    const centre = state.centres.find((c) => c.id === centreId);
    if (!centre) return { ok: false };
    centre.queuePaused = !centre.queuePaused;
    saveState(state, 'queue_updated', { centreId });
    return { ok: true, paused: centre.queuePaused };
  }

  function addService(payload) {
    const state = getState();
    const svc = {
      id: 's-' + Date.now(),
      centreId: payload.centreId,
      name: payload.name.trim(),
      description: payload.description.trim(),
      durationMins: Number(payload.durationMins) || 10,
      fee: payload.fee.trim() || 'Free',
      counter: payload.counter.trim() || 'Counter 1',
      capacityPerSlot: Number(payload.capacityPerSlot) || 4,
      active: true
    };
    state.services.push(svc);
    saveState(state, 'services_updated');
    return { ok: true, service: svc };
  }

  function toggleServiceActive(serviceId) {
    const state = getState();
    const svc = state.services.find((s) => s.id === serviceId);
    if (!svc) return;
    svc.active = !svc.active;
    saveState(state, 'services_updated');
  }

  function updateServiceCapacity(serviceId, capacity) {
    const state = getState();
    const svc = state.services.find((s) => s.id === serviceId);
    if (!svc) return;
    svc.capacityPerSlot = Math.max(1, Math.min(30, Number(capacity) || 4));
    saveState(state, 'services_updated');
  }

  /* ---------- Admin Actions ---------- */
  function setCentreStatus(centreId, status) {
    const state = getState();
    const centre = state.centres.find((c) => c.id === centreId);
    if (!centre) return { ok: false };
    centre.status = status;
    if (centre.providerId) {
      addNotificationInternal(
        state,
        centre.providerId,
        `Service Centre ${status}`,
        `${centre.name} has been ${status.toLowerCase()} by the Administrator.`,
        status === 'APPROVED' ? 'success' : 'danger'
      );
    }
    saveState(state, 'admin_updated');
    return { ok: true };
  }

  function setUserStatus(userId, status) {
    const state = getState();
    const user = state.users.find((u) => u.id === userId);
    if (!user || user.role === 'ADMIN') return { ok: false };
    user.status = status;
    saveState(state, 'admin_updated');
    return { ok: true };
  }

  /* ---------- Feedback & Ratings ---------- */
  function submitFeedback({ appointmentId, rating, comment, userId }) {
    const state = getState();
    const apt = state.appointments.find((a) => a.id === appointmentId);
    if (!apt) return { ok: false, error: 'Appointment not found.' };
    const safeRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    if (!Array.isArray(state.feedbacks)) state.feedbacks = [];
    const existing = state.feedbacks.find((f) => f.appointmentId === appointmentId);
    if (existing) {
      existing.rating = safeRating;
      existing.comment = (comment || '').trim();
      existing.updatedAt = new Date().toISOString();
    } else {
      state.feedbacks.push({
        id: 'fb-' + Date.now(),
        appointmentId,
        centreId: apt.centreId,
        userId: userId || apt.customerId,
        rating: safeRating,
        comment: (comment || '').trim(),
        createdAt: new Date().toISOString()
      });
    }
    // Recalculate centre rating smoothly
    const centre = state.centres.find((c) => c.id === apt.centreId);
    const cFeedbacks = state.feedbacks.filter((f) => f.centreId === apt.centreId);
    if (centre && cFeedbacks.length) {
      const avg = cFeedbacks.reduce((sum, f) => sum + f.rating, 0) / cFeedbacks.length;
      centre.rating = Number(avg.toFixed(1));
    }
    saveState(state, 'feedback_submitted', { centreId: apt.centreId });
    return { ok: true };
  }

  function getFeedbackForAppointment(appointmentId) {
    const state = getState();
    return (state.feedbacks || []).find((f) => f.appointmentId === appointmentId) || null;
  }

  return {
    CONFIG,
    subscribe,
    getState,
    saveState,
    resetDemoData,
    getCurrentUser,
    login,
    quickLogin,
    register,
    logout,
    markNotificationsRead,
    getSlotAvailability,
    getCentreQueueStats,
    getPositionForAppointment,
    bookAppointment,
    cancelAppointment,
    callNextToken,
    updateAppointmentStatus,
    toggleQueuePause,
    addService,
    toggleServiceActive,
    updateServiceCapacity,
    setCentreStatus,
    setUserStatus,
    submitFeedback,
    getFeedbackForAppointment
  };
})();
