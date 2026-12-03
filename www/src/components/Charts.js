/* ==========================================================================
   PROJECT APEX — Minimalist Offline SVG Chart Library (Zero CDN)
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.Charts = (function () {
  function lineChart(points, opts = {}) {
    const unit = opts.unit || 'kg';
    const emptyText = opts.emptyText || 'Complete workouts to reveal your progression trend.';
    if (!points || !points.length) {
      return `
        <div style="padding:28px 16px;text-align:center;border-radius:14px;background:var(--bg-secondary);border:1px dashed var(--border-strong);">
          <div class="t-muted">${emptyText}</div>
        </div>
      `;
    }

    const w = 340;
    const h = 156;
    const padL = 34;
    const padR = 14;
    const padT = 16;
    const padB = 28;
    const vals = points.map((p) => Number(p.value) || 0);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const range = maxV - minV || Math.max(1, maxV * 0.2);
    const yMin = Math.max(0, minV - range * 0.18);
    const yMax = maxV + range * 0.18;

    const coords = points.map((p, i) => {
      const x = points.length === 1
        ? (padL + (w - padL - padR) / 2)
        : padL + (i / (points.length - 1)) * (w - padL - padR);
      const y = padT + (1 - (p.value - yMin) / (yMax - yMin || 1)) * (h - padT - padB);
      return { x, y, label: p.label, value: p.value };
    });

    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const areaD = coords.length > 1
      ? `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padB} L ${coords[0].x.toFixed(1)} ${h - padB} Z`
      : '';

    const yTicks = [yMax, (yMax + yMin) / 2, yMin];

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="Progression chart">
        <defs>
          <linearGradient id="chartAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="var(--accent)" stop-opacity="0.0"/>
          </linearGradient>
        </defs>
        ${yTicks.map((tv) => {
          const y = padT + (1 - (tv - yMin) / (yMax - yMin || 1)) * (h - padT - padB);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="var(--border-subtle)" stroke-width="1"/>
            <text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="9.5" class="tabular">${Math.round(tv)}</text>
          `;
        }).join('')}
        ${areaD ? `<path d="${areaD}" fill="url(#chartAreaGrad)"/>` : ''}
        ${coords.length > 1 ? `<path d="${pathD}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${coords.map((c, idx) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${idx === coords.length - 1 ? 4.5 : 3}" fill="var(--bg-card)" stroke="var(--accent)" stroke-width="2.2"/>
          ${(idx === 0 || idx === coords.length - 1 || coords.length <= 5) ? `
            <text x="${c.x.toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="var(--text-secondary)" font-size="9">${c.label}</text>
          ` : ''}
        `).join('')}
        <text x="${w - padR}" y="11" text-anchor="end" fill="var(--accent)" font-size="10" font-weight="700" class="tabular">Latest: ${coords[coords.length - 1].value} ${unit}</text>
      </svg>
    `;
  }

  function progressRing(pct, size = 68, strokeWidth = 6, label = '') {
    const r = (size - strokeWidth) / 2;
    const circ = 2 * Math.PI * r;
    const clamped = Math.max(0, Math.min(100, pct || 0));
    const offset = circ * (1 - clamped / 100);
    return `
      <div style="position:relative;width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--bg-elevated)" stroke-width="${strokeWidth}"/>
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${strokeWidth}" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" style="transition:stroke-dashoffset 0.5s ease;"/>
        </svg>
        <div style="position:absolute;font-size:13px;font-weight:750;" class="tabular">${label || `${clamped}%`}</div>
      </div>
    `;
  }

  return { lineChart, progressRing };
})();
