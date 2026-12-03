/* ==========================================================================
   PROJECT APEX — Progress, Strength Trends, PRs, Body Tracking & History
   Strictly powered by real recorded IndexedDB data (never fabricated)
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Progress = function (state, ui) {
  const { Icons, Progress, Charts, EXERCISES, getExerciseById } = window.APEX;
  const subTab = ui.progressTab || 'strength';
  const selectedExId = ui.progressExerciseId || 'barbell-bench-press';
  const bodyMetric = ui.bodyMetric || 'weightKg';

  const weekly = Progress.getWeeklyStats(state.workouts);
  const streak = Progress.getStreak(state.workouts);
  const calendar = Progress.getMonthlyCalendar(state.workouts);
  const prList = Object.values(state.personalRecords || {}).sort((a, b) => new Date(b.date) - new Date(a.date));

  const exHistory = Progress.getExerciseHistory(state.workouts, selectedExId);
  const chartPoints = exHistory.map((pt) => ({ label: pt.label, value: pt.topWeight }));
  const e1rmPoints = exHistory.map((pt) => ({ label: pt.label, value: pt.bestEst1RM }));

  const bodyPoints = (state.bodyMeasurements || [])
    .filter((b) => b[bodyMetric] !== undefined && b[bodyMetric] !== null && b[bodyMetric] !== '')
    .map((b) => ({
      label: new Date(b.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
      value: Number(b[bodyMetric])
    }));

  const metricLabels = {
    weightKg: { label: 'Body Weight', unit: 'kg' },
    waistCm: { label: 'Waist', unit: 'cm' },
    chestCm: { label: 'Chest', unit: 'cm' },
    armCm: { label: 'Arm', unit: 'cm' },
    thighCm: { label: 'Thigh', unit: 'cm' }
  };

  return `
    <div class="screen stack-lg">
      <header class="row-between">
        <div>
          <div class="t-eyebrow">Evolution</div>
          <h1 class="t-display" style="margin-top:2px;">Progress</h1>
        </div>
        <span class="pill pill-accent tabular">${state.workouts.length} ${state.workouts.length === 1 ? 'Session' : 'Sessions'}</span>
      </header>

      <!-- Sub-navigation Chips -->
      <div class="chip-strip" role="tablist">
        ${[
          { id: 'strength', label: 'Strength' },
          { id: 'prs', label: `PRs (${prList.length})` },
          { id: 'consistency', label: 'Consistency' },
          { id: 'body', label: 'Body Tracking' },
          { id: 'history', label: 'History' }
        ].map((t) => `
          <button class="chip ${subTab === t.id ? 'active' : ''}" data-action="select-progress-tab" data-subtab="${t.id}" role="tab" aria-selected="${subTab === t.id}">
            ${t.label}
          </button>
        `).join('')}
      </div>

      ${subTab === 'strength' ? `
        <section class="card stack">
          <div class="stack-sm">
            <label class="t-eyebrow" for="progress-ex-select">Select Exercise</label>
            <select id="progress-ex-select" class="input" data-action="change-progress-ex">
              ${EXERCISES.map((ex) => `<option value="${ex.id}" ${ex.id === selectedExId ? 'selected' : ''}>${ex.name} (${ex.category})</option>`).join('')}
            </select>
          </div>

          <div class="stack-sm">
            <div class="row-between">
              <div class="t-h3">Top Working Weight</div>
              <span class="t-small">kg</span>
            </div>
            ${Charts.lineChart(chartPoints, { unit: 'kg', emptyText: 'Complete a session with this exercise to chart your working weight progression.' })}
          </div>

          <div class="stack-sm">
            <div class="row-between">
              <div class="t-h3">Estimated Strength Trend (1RM)</div>
              <span class="t-small">Epley estimate</span>
            </div>
            ${Charts.lineChart(e1rmPoints, { unit: 'kg', emptyText: 'Estimated 1RM trends appear automatically as you log sessions.' })}
          </div>
        </section>
      ` : ''}

      ${subTab === 'prs' ? `
        <section class="stack">
          ${prList.length ? prList.map((pr) => {
            const ex = getExerciseById(pr.exerciseId);
            return `
              <div class="card row-between">
                <div class="row" style="gap:12px;">
                  <div style="width:42px;height:42px;border-radius:14px;background:var(--accent-dim);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    ${Icons.svg('trophy', 20)}
                  </div>
                  <div>
                    <div style="font-weight:700;font-size:15px;">${ex.name}</div>
                    <div class="t-small">${new Date(pr.date).toLocaleDateString()} · ${pr.repsLabel}</div>
                  </div>
                </div>
                <div style="text-align:right;">
                  <div class="t-h3 tabular" style="color:var(--accent);">${pr.weightKg} kg</div>
                  <div class="t-small tabular">Est. 1RM: ${pr.est1RM} kg</div>
                </div>
              </div>
            `;
          }).join('') : `
            <div class="card stack" style="text-align:center;padding:32px 20px;">
              <div style="color:var(--accent);margin:0 auto;">${Icons.svg('trophy', 34)}</div>
              <div class="t-h3">Your PR Wall Awaits</div>
              <p class="t-muted" style="margin:0;">We never fabricate records. Complete your first workout in APEX Flow to unlock real Personal Records.</p>
            </div>
          `}
        </section>
      ` : ''}

      ${subTab === 'consistency' ? `
        <section class="card stack">
          <div class="grid-3">
            <div style="padding:12px;border-radius:12px;background:var(--bg-secondary);">
              <div class="t-small">This Week</div>
              <div class="t-h2 tabular" style="margin-top:4px;">${weekly.totalSessions}/6</div>
            </div>
            <div style="padding:12px;border-radius:12px;background:var(--bg-secondary);">
              <div class="t-small">Streak</div>
              <div class="t-h2 tabular" style="margin-top:4px;color:var(--accent);">${streak}d</div>
            </div>
            <div style="padding:12px;border-radius:12px;background:var(--bg-secondary);">
              <div class="t-small">All Time</div>
              <div class="t-h2 tabular" style="margin-top:4px;">${state.workouts.length}</div>
            </div>
          </div>

          <div class="stack-sm">
            <div class="row-between">
              <div class="t-h3">${calendar.monthLabel}</div>
              <div class="row" style="gap:10px;">
                <span class="t-small"><span class="status-dot" style="background:var(--accent);margin-right:4px;"></span>Trained</span>
                <span class="t-small"><span class="status-dot" style="background:var(--bg-elevated);margin-right:4px;"></span>Rest</span>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;">
              ${calendar.cells.map((c) => `
                <div style="height:34px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:650;background:${c.trained ? 'var(--accent)' : (c.isRestDay ? 'var(--bg-elevated)' : 'var(--bg-secondary)')};color:${c.trained ? 'var(--accent-ink)' : 'var(--text-secondary)'};border:${c.isToday ? '1.5px solid var(--accent)' : '1px solid var(--border-subtle)'};" class="tabular">
                  ${c.day}
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      ${subTab === 'body' ? `
        <section class="card stack">
          <div class="row-between">
            <div>
              <div class="t-h3">Body Measurements</div>
              <div class="t-small">100% optional · stored locally on your device</div>
            </div>
            <button class="btn btn-primary btn-sm" data-action="open-body-modal">${Icons.svg('plus', 15)} Log Entry</button>
          </div>

          <div class="chip-strip">
            ${Object.entries(metricLabels).map(([k, info]) => `
              <button class="chip ${bodyMetric === k ? 'active' : ''}" data-action="select-body-metric" data-metric="${k}">
                ${info.label}
              </button>
            `).join('')}
          </div>

          ${Charts.lineChart(bodyPoints, {
            unit: metricLabels[bodyMetric].unit,
            emptyText: `No ${metricLabels[bodyMetric].label.toLowerCase()} entries yet. Tap "Log Entry" whenever you wish to track.`
          })}

          ${state.bodyMeasurements.length ? `
            <div class="stack-sm">
              <div class="t-eyebrow">Recent Entries</div>
              ${[...state.bodyMeasurements].reverse().slice(0, 5).map((b) => `
                <div class="row-between" style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
                  <span class="t-small">${new Date(b.date).toLocaleDateString()}</span>
                  <div class="row-wrap tabular" style="font-size:12.5px;font-weight:600;">
                    ${b.weightKg ? `<span>${b.weightKg} kg</span>` : ''}
                    ${b.waistCm ? `<span>W: ${b.waistCm}cm</span>` : ''}
                    ${b.chestCm ? `<span>C: ${b.chestCm}cm</span>` : ''}
                    ${b.armCm ? `<span>A: ${b.armCm}cm</span>` : ''}
                    ${b.thighCm ? `<span>T: ${b.thighCm}cm</span>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </section>
      ` : ''}

      ${subTab === 'history' ? `
        <section class="stack">
          ${state.workouts.length ? state.workouts.map((w) => {
            const mins = Math.max(1, Math.round((w.durationSec || 0) / 60));
            const setsCount = (w.exercises || []).reduce((s, e) => s + (e.sets ? e.sets.length : 0), 0);
            return `
              <div class="card stack-sm">
                <div class="row-between">
                  <div>
                    <div class="t-h3">${w.dayTitle}</div>
                    <div class="t-small">${new Date(w.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <span class="pill pill-success">${w.status || 'Completed'}</span>
                </div>
                <div class="row-wrap">
                  <span class="pill tabular">${setsCount} sets</span>
                  <span class="pill tabular">${mins} min</span>
                </div>
                <div class="stack-sm" style="padding-top:4px;">
                  ${(w.exercises || []).map((exE) => {
                    const ex = getExerciseById(exE.exerciseId);
                    return `
                      <div style="font-size:13px;padding:8px 10px;border-radius:10px;background:var(--bg-secondary);">
                        <div style="font-weight:650;">${ex.name}</div>
                        <div class="t-small tabular">
                          ${exE.sets.map((s, idx) => `S${idx + 1}: ${s.weightKg}kg (${s.verifiedReps ? `${s.verifiedReps} verified` : `target ${s.plannedRepTarget}`}, ${s.effort})`).join(' · ')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('') : `
            <div class="card" style="text-align:center;padding:30px 18px;">
              <div class="t-h3">No Logged Workouts Yet</div>
              <p class="t-muted" style="margin:6px 0 0;">Start today’s session from Home or Train—every set logs automatically offline.</p>
            </div>
          `}
        </section>
      ` : ''}
    </div>
  `;
};
