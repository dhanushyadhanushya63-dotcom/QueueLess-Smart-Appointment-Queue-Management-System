/**
 * QueueLess – Peak Hours / Busy Time Chart Widget
 * Renders an offline-safe SVG bar chart from active slot bookings so
 * customers can spot the quietest times to visit.
 */

window.QLPeakHours = (function () {
  function getSlotCounts(centreId) {
    const state = window.QLStore ? QLStore.getState() : { defaultSlots: [], appointments: [] };
    const counts = {};
    (state.defaultSlots || []).forEach((s) => { counts[s] = 0; });
    (state.appointments || [])
      .filter((a) => (!centreId || a.centreId === centreId) && a.status !== 'CANCELLED')
      .forEach((a) => {
        counts[a.slot] = (counts[a.slot] || 0) + 1;
      });
    return Object.entries(counts).map(([slot, count]) => ({ slot, count }));
  }

  function renderSVG(centreId = null, width = 520, height = 190) {
    const data = getSlotCounts(centreId);
    const max = Math.max(2, ...data.map((d) => d.count));
    const padL = 24;
    const padB = 34;
    const chartH = height - padB - 14;
    const step = (width - padL - 12) / Math.max(1, data.length);

    const bars = data.map((d, i) => {
      const bw = Math.max(12, step * 0.62);
      const x = padL + i * step + (step - bw) / 2;
      const h = (d.count / max) * chartH;
      const y = 14 + chartH - h;
      const color = d.count >= max * 0.75 ? '#EF4444' : d.count >= max * 0.45 ? '#F59E0B' : '#06B6D4';
      const label = d.slot.replace(':00 ', '').replace(':30 ', '.5');
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(4, h).toFixed(1)}" rx="4" fill="${color}"/>
          <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#0B1F3A">${d.count}</text>
          <text x="${(x + bw / 2).toFixed(1)}" y="${height - 12}" text-anchor="middle" font-size="8.5" fill="#64748B">${label}</text>
        </g>`;
    }).join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" class="w-100" role="img" aria-label="Peak hours booking load chart">
        <line x1="${padL}" y1="${14 + chartH}" x2="${width - 8}" y2="${14 + chartH}" stroke="#CBD5E1"/>
        ${bars}
      </svg>`;
  }

  function findBestSlot(centreId = null) {
    const data = getSlotCounts(centreId);
    if (!data.length) return null;
    return data.reduce((best, cur) => (cur.count < best.count ? cur : best), data[0]);
  }

  return { getSlotCounts, renderSVG, findBestSlot };
})();
