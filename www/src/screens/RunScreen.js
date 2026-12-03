/* ==========================================================================
   PROJECT APEX — Offline Running Tracker (Outdoor GPS + Indoor Treadmill)
   100% Offline Haversine Distance · Live SVG Route Trail · 65kg Calorie Math
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Run = function (state, run) {
  const { Icons } = window.APEX;
  const wt = Number(state.profile.weightKg) || 65;
  const r = run || {
    mode: 'outdoor', // outdoor | indoor
    status: 'idle',  // idle | running | paused
    elapsedSec: 0,
    distanceKm: 0,
    points: [],      // [{ lat, lng, ts }]
    gpsStatus: 'Ready (uses device GPS offline)'
  };

  const mins = Math.floor(r.elapsedSec / 60);
  const secs = r.elapsedSec % 60;
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  let paceStr = '--:--';
  if (r.distanceKm >= 0.05 && r.elapsedSec > 0) {
    const paceSecPerKm = r.elapsedSec / r.distanceKm;
    const pm = Math.floor(paceSecPerKm / 60);
    const ps = Math.floor(paceSecPerKm % 60);
    if (pm < 30) paceStr = `${pm}:${String(ps).padStart(2, '0')}`;
  }

  // Standard running energy cost: ~1.036 kcal per kg per km
  const estCalories = Math.round(r.distanceKm * wt * 1.036);

  // Render Offline SVG Route Trail from GPS points
  function renderRouteSVG(points) {
    if (!points || points.length < 2) {
      return `
        <div style="height:132px;border-radius:16px;background:var(--bg-secondary);border:1px dashed var(--border-strong);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:12px;text-align:center;">
          <div style="font-size:13px;font-weight:650;">Offline Route Canvas</div>
          <div class="t-small">${r.mode === 'outdoor' ? r.gpsStatus : 'Indoor / Treadmill mode — log distance with quick buttons below'}</div>
        </div>
      `;
    }
    const lats = points.map((p) => p.lat);
    const lngs = points.map((p) => p.lng);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const spanLat = Math.max(0.0002, maxLat - minLat);
    const spanLng = Math.max(0.0002, maxLng - minLng);
    const w = 320, h = 132, pad = 18;
    const pts = points.map((p) => {
      const x = pad + ((p.lng - minLng) / spanLng) * (w - pad * 2);
      const y = h - pad - ((p.lat - minLat) / spanLat) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    const last = pts[pts.length - 1].split(',');
    return `
      <div style="border-radius:16px;background:var(--bg-secondary);border:1px solid var(--border-subtle);overflow:hidden;">
        <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:132px;display:block;" role="img" aria-label="Offline GPS route trail">
          <polyline points="${pts.join(' ')}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="${last[0]}" cy="${last[1]}" r="5" fill="var(--accent)"/>
        </svg>
      </div>
    `;
  }

  const runs = state.runs || [];
  const totalDistKm = runs.reduce((s, x) => s + (Number(x.distanceKm) || 0), 0);
  const longestKm = runs.reduce((m, x) => Math.max(m, Number(x.distanceKm) || 0), 0);

  return `
    <div class="stack-lg">
      <!-- Mode Switcher: Outdoor GPS vs Indoor Treadmill -->
      <div class="grid-2">
        <button class="chip ${r.mode === 'outdoor' ? 'active' : ''}" style="width:100%;text-align:center;" data-action="run-set-mode" data-mode="outdoor">
          Outdoor GPS
        </button>
        <button class="chip ${r.mode === 'indoor' ? 'active' : ''}" style="width:100%;text-align:center;" data-action="run-set-mode" data-mode="indoor">
          Indoor / Treadmill
        </button>
      </div>

      <!-- Live Run Telemetry Card -->
      <section class="card stack">
        <div class="row-between">
          <span class="pill pill-accent">${r.status === 'running' ? 'LIVE TRACKING' : (r.status === 'paused' ? 'PAUSED' : 'READY TO RUN')}</span>
          <span class="t-small tabular">${wt} kg calibration</span>
        </div>

        <div style="text-align:center;padding:6px 0;">
          <div class="t-display tabular" id="live-run-distance" style="font-size:48px;line-height:1;">${r.distanceKm.toFixed(2)}</div>
          <div class="t-eyebrow" style="margin-top:4px;">Kilometers</div>
        </div>

        <div class="grid-3">
          <div style="padding:11px;border-radius:12px;background:var(--bg-secondary);text-align:center;">
            <div class="t-small">Duration</div>
            <div class="t-h3 tabular" id="live-run-time" style="margin-top:2px;">${timeStr}</div>
          </div>
          <div style="padding:11px;border-radius:12px;background:var(--bg-secondary);text-align:center;">
            <div class="t-small">Avg Pace</div>
            <div class="t-h3 tabular" id="live-run-pace" style="margin-top:2px;">${paceStr}</div>
          </div>
          <div style="padding:11px;border-radius:12px;background:var(--bg-secondary);text-align:center;">
            <div class="t-small">Est. Burn</div>
            <div class="t-h3 tabular" id="live-run-cal" style="margin-top:2px;">${estCalories} kcal</div>
          </div>
        </div>

        ${renderRouteSVG(r.points)}

        ${r.mode === 'indoor' ? `
          <div class="stack-sm">
            <div class="t-eyebrow">Quick Add Treadmill Distance</div>
            <div class="row-wrap">
              ${[0.1, 0.25, 0.5, 1.0].map((d) => `
                <button class="chip tabular" data-action="run-add-distance" data-delta="${d}">+${d} km</button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Run Controls -->
        <div class="row" style="gap:10px;">
          ${r.status === 'idle' ? `
            <button class="btn btn-primary btn-full" data-action="run-start">
              ${Icons.svg('play', 16)} Start Run
            </button>
          ` : `
            <button class="btn btn-secondary" style="flex:1;" data-action="run-toggle-pause">
              ${r.status === 'running' ? `${Icons.svg('pause', 16)} Pause` : `${Icons.svg('play', 16)} Resume`}
            </button>
            <button class="btn btn-primary" style="flex:1.2;" data-action="run-finish">
              ${Icons.svg('check', 16)} Finish & Save
            </button>
          `}
        </div>
      </section>

      <!-- Personal Running Stats & Recent Runs -->
      <section class="card stack">
        <div class="row-between">
          <div>
            <div class="t-eyebrow">Your Running Log</div>
            <h3 class="t-h3" style="margin-top:2px;">${runs.length} ${runs.length === 1 ? 'Run' : 'Runs'} Logged</h3>
          </div>
          <span class="pill tabular">${totalDistKm.toFixed(1)} km total</span>
        </div>

        <div class="grid-2">
          <div style="padding:11px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Longest Run</div>
            <div class="t-h3 tabular" style="margin-top:2px;">${longestKm.toFixed(2)} km</div>
          </div>
          <div style="padding:11px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Weekly Cardio Guide</div>
            <div class="t-h3" style="margin-top:2px;">2–3 Easy Runs</div>
          </div>
        </div>

        ${runs.length ? `
          <div class="stack-sm">
            ${runs.slice(0, 5).map((item) => `
              <div class="row-between" style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
                <div>
                  <div style="font-weight:650;font-size:13.5px;">${item.distanceKm.toFixed(2)} km · ${item.mode === 'outdoor' ? 'Outdoor GPS' : 'Indoor'}</div>
                  <div class="t-small">${new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · ${Math.max(1, Math.round(item.durationSec / 60))} min · Pace ${item.paceStr}/km</div>
                </div>
                <span class="pill tabular">${item.calories} kcal</span>
              </div>
            `).join('')}
          </div>
        ` : `<div class="t-small">Complete your first run above—it saves automatically offline to IndexedDB.</div>`}
      </section>
    </div>
  `;
};
