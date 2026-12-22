/**
 * QueueLess – Shared UI Helpers
 * Crisp SVG brand logo (matching the presentation mark), toasts, audio chime,
 * status badge renderers, and dashboard shell helpers.
 */


window.QLUI = (function () {
  function logoSVG(size = 36) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="32" cy="8" r="4" fill="#22D3EE"/>
        <circle cx="49" cy="15" r="4" fill="#22D3EE"/>
        <circle cx="56" cy="32" r="4" fill="#22D3EE"/>
        <circle cx="49" cy="49" r="4" fill="#22D3EE"/>
        <circle cx="32" cy="56" r="4" fill="#22D3EE"/>
        <circle cx="15" cy="49" r="4" fill="#22D3EE"/>
        <circle cx="8" cy="32" r="4" fill="#22D3EE"/>
        <circle cx="15" cy="15" r="4" fill="#22D3EE"/>
        <circle cx="32" cy="32" r="19" fill="#2563EB" stroke="#0B1F3A" stroke-width="3"/>
        <rect x="23" y="26.5" width="18" height="3.6" rx="1.8" fill="#FFFFFF"/>
        <rect x="23" y="34" width="18" height="3.6" rx="1.8" fill="#FFFFFF"/>
      </svg>`;
  }

  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function statusBadge(status) {
    const map = {
      WAITING: { cls: 'ql-badge-waiting', label: 'Waiting' },
      SERVING: { cls: 'ql-badge-serving', label: 'Now Serving' },
      COMPLETED: { cls: 'ql-badge-completed', label: 'Completed' },
      CANCELLED: { cls: 'ql-badge-cancelled', label: 'Cancelled' },
      SKIPPED: { cls: 'ql-badge-skipped', label: 'Skipped' },
      APPROVED: { cls: 'ql-badge-approved', label: 'Approved' },
      PENDING: { cls: 'ql-badge-pending', label: 'Pending' },
      REJECTED: { cls: 'ql-badge-cancelled', label: 'Rejected' },
      ACTIVE: { cls: 'ql-badge-approved', label: 'Active' },
      SUSPENDED: { cls: 'ql-badge-suspended', label: 'Suspended' }
    };
    const info = map[status] || { cls: 'ql-badge-waiting', label: status };
    return `<span class="ql-badge ${info.cls}">${escapeHTML(info.label)}</span>`;
  }

  function initials(name) {
    return String(name || 'U')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }

  function formatTimeAgo(iso) {
    const diffSec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }

  function toast(title, message = '', type = 'info') {
    let container = document.getElementById('qlToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'qlToastContainer';
      container.className = 'ql-toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = `ql-toast ${type}`;
    el.innerHTML = `
      <div class="flex-grow-1">
        <div class="fw-bold small">${escapeHTML(title)}</div>
        ${message ? `<div class="small text-white-50 mt-1">${escapeHTML(message)}</div>` : ''}
      </div>
      <button type="button" class="btn-close btn-close-white btn-sm" aria-label="Close"></button>
    `;
    el.querySelector('button').onclick = () => el.remove();
    container.appendChild(el);
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      setTimeout(() => el.remove(), 260);
    }, 4200);
  }

  function playChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = [587.33, 880]; // D5 -> A5 gentle hospital/airport chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.22 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.22 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.22);
        osc.stop(ctx.currentTime + i * 0.22 + 0.6);
      });
    } catch {
      // Ignore autoplay blocks
    }
  }

  function initSidebarMobile() {
    const toggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('qlSidebar');
    const backdrop = document.getElementById('qlSidebarBackdrop');
    if (!toggle || !sidebar || !backdrop) return;
    const close = () => {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    };
    toggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      backdrop.classList.toggle('open');
    });
    backdrop.addEventListener('click', close);
    sidebar.querySelectorAll('.ql-nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.innerWidth < 992) close();
      });
    });
  }

  function requireRole(expectedRole) {
    let user = QLStore.getCurrentUser();
    if (!user) {
      // Friendly demo auto-login so users opening dashboards directly still see a live experience
      const res = QLStore.quickLogin(expectedRole);
      if (res.ok) {
        user = res.user;
        toast('Demo Session Active', `Signed in as ${user.name} (${expectedRole})`, 'info');
      } else {
        window.location.href = `auth.html?role=${expectedRole}`;
        return null;
      }
    }
    return user;
  }

  function renderBrandLogos() {
    document.querySelectorAll('[data-ql-logo]').forEach((el) => {
      const size = Number(el.getAttribute('data-ql-logo')) || 34;
      el.innerHTML = logoSVG(size);
    });
  }

  function initThemeToggle() {
    const THEME_KEY = 'queueless_theme';
    const apply = (mode) => {
      if (mode === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      const btn = document.getElementById('qlThemeToggleBtn');
      if (btn) {
        btn.innerHTML = mode === 'dark' ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
        btn.title = mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      }
    };

    const saved = localStorage.getItem(THEME_KEY) || 'light';
    apply(saved);

    const topbarRight = document.querySelector('.ql-topbar > div:last-child');
    if (topbarRight && !document.getElementById('qlThemeToggleBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'qlThemeToggleBtn';
      btn.className = 'btn btn-sm btn-ql-outline';
      btn.setAttribute('aria-label', 'Toggle dark mode');
      btn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        apply(next);
      });
      topbarRight.prepend(btn);
      apply(saved);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeToggle);
  } else {
    initThemeToggle();
  }

  return {
    logoSVG,
    escapeHTML,
    statusBadge,
    initials,
    formatTimeAgo,
    toast,
    playChime,
    initSidebarMobile,
    requireRole,
    renderBrandLogos,
    initThemeToggle
  };
})();
