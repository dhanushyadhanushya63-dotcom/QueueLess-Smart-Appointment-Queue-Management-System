/**
 * QueueLess – Spring Boot REST & STOMP WebSocket Adapter Scaffold
 * ---------------------------------------------------------------------------
 * Plug-in helper for transitioning from localStorage demo mode to a live
 * Java + Spring Boot + Spring Security + MySQL backend.
 *
 * Requires SockJS + StompJS only when connectQueueSocket() is invoked.
 */

window.QLApi = (function () {
  const BASE_URL = (window.QLStore && QLStore.CONFIG.API_BASE_URL) || 'http://localhost:8080/api';
  const WS_URL = (window.QLStore && QLStore.CONFIG.WS_ENDPOINT) || 'http://localhost:8080/ws-queueless';
  const TOKEN_KEY = 'queueless_jwt_token';

  function getAuthToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function setAuthToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }

  async function request(path, options = {}) {
    const headers = Object.assign(
      { 'Content-Type': 'application/json' },
      options.headers || {}
    );
    const jwt = getAuthToken();
    if (jwt) headers.Authorization = `Bearer ${jwt}`;

    const res = await fetch(`${BASE_URL}${path}`, Object.assign({}, options, { headers }));
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = (data && (data.message || data.error)) || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  }

  /* ---------- Auth Endpoints ---------- */
  const auth = {
    login: (email, password) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (payload) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    me: () => request('/auth/me')
  };

  /* ---------- Centres & Services ---------- */
  const centres = {
    listApproved: () => request('/centres?status=APPROVED'),
    getSlots: (serviceId, date) =>
      request(`/services/${encodeURIComponent(serviceId)}/slots?date=${encodeURIComponent(date)}`),
    createService: (payload) =>
      request('/services', { method: 'POST', body: JSON.stringify(payload) }),
    updateService: (serviceId, payload) =>
      request(`/services/${encodeURIComponent(serviceId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      })
  };

  /* ---------- Appointments & Live Queue ---------- */
  const queue = {
    book: (payload) =>
      request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
    cancel: (appointmentId) =>
      request(`/appointments/${encodeURIComponent(appointmentId)}/cancel`, { method: 'PATCH' }),
    callNext: (centreId) =>
      request(`/centres/${encodeURIComponent(centreId)}/queue/call-next`, { method: 'POST' }),
    updateStatus: (appointmentId, status) =>
      request(`/appointments/${encodeURIComponent(appointmentId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      }),
    togglePause: (centreId, paused) =>
      request(`/centres/${encodeURIComponent(centreId)}/queue/pause`, {
        method: 'PATCH',
        body: JSON.stringify({ paused })
      })
  };

  /* ---------- Admin Endpoints ---------- */
  const admin = {
    setCentreStatus: (centreId, status) =>
      request(`/admin/centres/${encodeURIComponent(centreId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      }),
    setUserStatus: (userId, status) =>
      request(`/admin/users/${encodeURIComponent(userId)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      }),
    reportsSummary: () => request('/admin/reports/summary')
  };

  /* ---------- STOMP WebSocket Subscription ---------- */
  function connectQueueSocket(centreId, onUpdate) {
    if (typeof SockJS === 'undefined' || typeof Stomp === 'undefined') {
      console.info('QLApi: SockJS/Stomp libraries not loaded; skipping live WebSocket.');
      return null;
    }
    const socket = new SockJS(WS_URL);
    const client = Stomp.over(socket);
    client.debug = null;
    client.connect({}, () => {
      client.subscribe(`/topic/queue/${centreId}`, (frame) => {
        try {
          onUpdate(JSON.parse(frame.body));
        } catch (err) {
          console.error('QLApi: failed parsing STOMP frame', err);
        }
      });
    });
    return client;
  }

  return {
    BASE_URL,
    WS_URL,
    getAuthToken,
    setAuthToken,
    request,
    auth,
    centres,
    queue,
    admin,
    connectQueueSocket
  };
})();
