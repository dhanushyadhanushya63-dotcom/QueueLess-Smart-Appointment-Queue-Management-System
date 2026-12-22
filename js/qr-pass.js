/**
 * QueueLess – Offline Digital Token Visual Pass (SVG Matrix + Pass Code)
 * Generates a deterministic check-in pass graphic with zero external dependencies.
 */

window.QLPass = (function () {
  function hashSeed(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function isFinderCell(r, c, size) {
    const inCorner = (rr, cc) => rr >= 0 && rr < 7 && cc >= 0 && cc < 7;
    if (inCorner(r, c)) return { rr: r, cc: c };
    if (inCorner(r, size - 1 - c)) return { rr: r, cc: size - 1 - c };
    if (inCorner(size - 1 - r, c)) return { rr: size - 1 - r, cc: c };
    return null;
  }

  function renderSVG(payload, pixelSize = 132) {
    const grid = 21;
    const cell = pixelSize / grid;
    let seed = hashSeed(String(payload || 'QL-PASS'));
    const nextBit = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed >>> 24) & 1;
    };

    const rects = [];
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const finder = isFinderCell(r, c, grid);
        let dark = false;
        if (finder) {
          const { rr, cc } = finder;
          const border = rr === 0 || rr === 6 || cc === 0 || cc === 6;
          const center = rr >= 2 && rr <= 4 && cc >= 2 && cc <= 4;
          dark = border || center;
        } else {
          dark = nextBit() === 1;
        }
        if (dark) {
          rects.push(
            `<rect x="${(c * cell).toFixed(2)}" y="${(r * cell).toFixed(2)}" width="${(cell + 0.15).toFixed(2)}" height="${(cell + 0.15).toFixed(2)}" rx="0.8" fill="#0B1F3A"/>`
          );
        }
      }
    }

    return `
      <svg width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${pixelSize} ${pixelSize}"
           role="img" aria-label="Digital token check-in pass"
           style="background:#fff;padding:8px;border-radius:12px;border:1px solid #e2e8f0;">
        ${rects.join('')}
      </svg>`;
  }

  function buildPassCode(token, date) {
    const code = hashSeed(`${token}|${date}`).toString(36).toUpperCase().slice(0, 6);
    return `QL-${token}-${code}`;
  }

  return { renderSVG, buildPassCode };
})();
