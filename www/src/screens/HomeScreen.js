/* ==========================================================================
   PROJECT APEX PERSONAL OS — Mission Control Home Screen
   Unifies: Transparent 6-Pillar Life Score · Editable 4:15AM–9:15PM Schedule
   Today's Workout Hero · Daily Movement · Hydration · Readiness · Voice
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Home = function (state) {
  const { Icons, Progress, Tracking, Charts, LifeScore, PersonalOSData, getEffectiveSets } = window.APEX;
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : (hour < 17 ? 'Good afternoon' : 'Good evening');
  const dateLabel = now.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  const todayIdx = now.getDay();
  const todayPlan = state.program.find((d) => d.dayIndex === todayIdx) || state.program[0];
  const weekly = Progress.getWeeklyStats(state.workouts);
  const streak = Progress.getStreak(state.workouts);
  const todayKey = Progress.toDateKey(now);
  const readiness = state.readinessByDate[todayKey] || 'normal';
  const advice = Tracking.getReadinessAdvice(readiness);
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const initials = (state.profile.name || 'AP').slice(0, 2).toUpperCase();

  // Life Score + Schedule Analysis
  const score = LifeScore.computeDaily(state, todayKey);
  const schedInfo = LifeScore.analyzeSchedule(state.schedule);
  const nextInfo = LifeScore.getNextBlock(state.schedule, now);
  const todayRotation = PersonalOSData.LEARNING_ROTATION[todayIdx] || 'Weekly Review';

  // Personalized daily metrics for 65 kg / 160 cm profile
  const wt = Number(state.profile.weightKg) || 65;
  const proteinMin = Math.round(wt * 1.7);
  const proteinMax = Math.round(wt * 2.0);
  const waterTargetGlasses = 10;
  const waterToday = (state.hydrationByDate && state.hydrationByDate[todayKey]) || 0;
  const waterPct = Math.min(100, Math.round((waterToday / waterTargetGlasses) * 100));
  const stepsToday = (state.stepsByDate && state.stepsByDate[todayKey]) || 0;
  const runKmToday = (state.runs || [])
    .filter((r) => Progress.toDateKey(r.date) === todayKey)
    .reduce((s, r) => s + (Number(r.distanceKm) || 0), 0);

  const totalSetsToday = (todayPlan.exercises || []).reduce(
    (sum, ex) => sum + getEffectiveSets(ex.sets, state.prefs.reducedVolume), 0
  );

  return `
    <div class="screen stack-lg">
      <!-- Top Header -->
      <header class="row-between">
        <div>
          <div class="t-small" style="font-weight:600;">${dateLabel}</div>
          <h1 class="t-display" style="margin-top:2px;">${greeting}, ${state.profile.name}</h1>
        </div>
        <div class="row" style="gap:8px;">
          <button class="btn-icon" style="width:38px;height:38px;min-height:38px;" data-action="open-assistant" aria-label="Open Offline Voice & AI Advisor" title="Offline Voice & Advisor">
            ${Icons.svg('mic', 17)}
          </button>
          <button class="avatar" data-action="nav" data-tab="profile" aria-label="Open Profile">${initials}</button>
        </div>
      </header>

      ${state.appBlocker && state.appBlocker.active ? `
      <section class="card-inset row-between" style="gap:10px;border:1.5px solid var(--text-primary);">
        <div>
          <div class="t-label">APP BLOCKER ACTIVE</div>
          <div class="t-small" style="color:var(--text-primary);font-weight:600;">${state.appBlocker.reason || 'Study / Workout Shield'} · ${(state.appBlocker.blockedPackages || []).length} apps blocked</div>
        </div>
        <button class="btn btn-secondary btn-sm" data-action="blocker-toggle-manual">Unlock</button>
      </section>
      ` : ''}
      <!-- Mission Control: Transparent 6-Pillar Life Score -->
      <section class="card stack">
        <div class="row-between">
          <div>
            <div class="t-eyebrow">Mission Control · Life Score</div>
            <h2 class="t-h2" style="margin-top:2px;">${score.isProtectedDay ? `Protected (${score.exception})` : `${score.total} / 100 Today`}</h2>
            <div class="t-small">Focus Rotation: <strong>${todayRotation}</strong></div>
          </div>
          ${Charts.progressRing(score.total, 62, 5.5, `${score.total}`)}
        </div>

        <div class="grid-3">
          ${score.pillars.map((p) => `
            <div style="padding:8px 10px;border-radius:11px;background:var(--bg-secondary);">
              <div class="row-between">
                <span class="t-small" style="font-weight:650;">${p.label}</span>
                <span class="tabular" style="font-size:12px;font-weight:750;">${p.score}%</span>
              </div>
              <div class="progress-track" style="height:4px;margin-top:5px;"><div class="progress-fill" style="width:${p.score}%;"></div></div>
            </div>
          `).join('')}
        </div>

        <div class="row-between">
          <span class="t-small">${isOnline ? 'Offline-First Ready' : 'Offline Mode Active'}</span>
          <button class="btn btn-ghost btn-sm" data-action="open-lifescore-modal">Inspect Formula</button>
        </div>
      </section>

      <!-- Architectural Monochrome Hero Card: Today's Workout -->
      <section class="card-hero stack">
        <div class="row-between">
          <span class="pill pill-accent">${todayPlan.dayName.toUpperCase()} · ${todayPlan.category.toUpperCase()}</span>
          ${state.prefs.reducedVolume ? '<span class="pill">Weeks 1–2 Ramp</span>' : '<span class="pill">35 Verified Videos</span>'}
        </div>
        <div>
          <h2 class="t-display" style="font-size:26px;color:#FFFFFF;">${todayPlan.title}</h2>
          <p class="t-muted" style="margin:4px 0 0;">${todayPlan.subtitle}</p>
        </div>
        ${todayPlan.isRestDay ? `
          <div class="row" style="gap:10px;margin-top:4px;">
            <button class="btn btn-primary btn-full" data-action="open-wellness">${Icons.svg('wind', 18)} Open Daily Reset</button>
            <button class="btn btn-secondary" data-action="open-run-tracker">Run</button>
          </div>
        ` : `
          <div class="row-wrap" style="gap:8px;">
            <span class="pill">${Icons.svg('dumbbell', 14)} ${todayPlan.exercises.length} exercises</span>
            <span class="pill">${Icons.svg('activity', 14)} ${totalSetsToday} sets</span>
            <span class="pill">${Icons.svg('clock', 14)} ~${todayPlan.estimatedMinutes} min</span>
          </div>
          <div class="row" style="gap:10px;margin-top:4px;">
            <button class="btn btn-primary btn-full" data-action="start-workout" data-day="${todayPlan.dayIndex}">
              ${Icons.svg('play', 16)} START WORKOUT
            </button>
            <button class="btn btn-secondary" data-action="open-run-tracker">Run</button>
          </div>
        `}
      </section>

      <!-- Editable Daily Schedule (4:15 AM – 9:15 PM Proposed Template + Conflict Warnings) -->
      <section class="card stack">
        <div class="row-between">
          <div>
            <div class="t-eyebrow">Daily Schedule · ${nextInfo.state === 'now' ? 'ACTIVE NOW' : (nextInfo.state === 'next' ? 'UP NEXT' : 'QUIET HOURS')}</div>
            <h3 class="t-h3" style="margin-top:2px;">${nextInfo.block ? `${LifeScore.fmtMin(nextInfo.block.startMin)} — ${nextInfo.block.label}` : 'No blocks scheduled'}</h3>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="open-schedule-modal">Full Schedule (${schedInfo.sorted.length})</button>
        </div>

        ${schedInfo.warnings.length ? `
          <div style="padding:9px 12px;border-radius:11px;background:var(--warning-dim);color:var(--warning);font-size:12px;font-weight:600;">
            ${schedInfo.warnings[0]}
          </div>
        ` : ''}

        <div class="stack-sm">
          ${(() => {
            const nowMin = now.getHours() * 60 + now.getMinutes();
            const startIdx = Math.max(0, schedInfo.sorted.findIndex((x) => x.endMin > nowMin));
            const preview = schedInfo.sorted.slice(startIdx, startIdx + 4);
            return (preview.length ? preview : schedInfo.sorted.slice(0, 4));
          })().map((b) => {
            const done = (b.doneDates || []).includes(todayKey);
            return `
              <button class="exercise-row" style="width:100%;text-align:left;padding:10px 12px;" data-action="toggle-schedule-done" data-id="${b.id}">
                <div style="width:22px;height:22px;border-radius:7px;background:${done ? 'var(--accent)' : 'var(--bg-card)'};border:1.5px solid var(--border-strong);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  ${done ? Icons.svg('check', 13) : ''}
                </div>
                <div style="flex:1;min-width:0;">
                  <div style="font-size:13.5px;font-weight:650;${done ? 'text-decoration:line-through;opacity:0.6;' : ''}">${b.label}</div>
                  <div class="t-small tabular">${LifeScore.fmtMin(b.startMin)} – ${LifeScore.fmtMin(b.endMin)} · ${b.category}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Daily Fuel, Steps & Readiness -->
      <section class="card stack">
        <div class="row-between">
          <div>
            <div class="t-eyebrow">My Daily Movement & Fuel</div>
            <div class="t-small">${wt} kg · Protein ${proteinMin}–${proteinMax}g · Run ${runKmToday.toFixed(1)} km · ${weekly.totalSessions}/6 gym (${streak}d streak)</div>
          </div>
        </div>

        <div class="grid-2">
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Steps Today</div>
            <div class="row-between" style="margin-top:2px;">
              <span class="t-h3 tabular">${stepsToday.toLocaleString()}</span>
              <button class="chip active tabular" style="padding:3px 9px;min-height:26px;font-size:11.5px;" data-action="steps-delta" data-delta="1000">+1k</button>
            </div>
          </div>
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Hydration (${(waterToday * 0.25).toFixed(2)}L)</div>
            <div class="row-between" style="margin-top:2px;">
              <span class="t-h3 tabular">${waterToday}/${waterTargetGlasses}</span>
              <div class="row" style="gap:4px;">
                <button class="btn-icon" style="width:26px;height:26px;min-height:26px;" data-action="water-delta" data-delta="-1" aria-label="Remove water">${Icons.svg('minus', 12)}</button>
                <button class="btn-icon" style="width:26px;height:26px;min-height:26px;background:var(--accent);color:var(--accent-ink);" data-action="water-delta" data-delta="1" aria-label="Add water">${Icons.svg('plus', 12)}</button>
              </div>
            </div>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${waterPct}%;"></div></div>

        <div class="readiness-grid" role="radiogroup" aria-label="Daily readiness">
          ${[
            { id: 'fresh', label: 'Fresh', color: 'var(--success)' },
            { id: 'normal', label: 'Normal', color: 'var(--text-primary)' },
            { id: 'tired', label: 'Tired', color: 'var(--warning)' }
          ].map((item) => `
            <button class="readiness-btn ${readiness === item.id ? 'active' : ''}" data-action="set-readiness" data-value="${item.id}" role="radio" aria-checked="${readiness === item.id}">
              <span class="readiness-dot" style="background:${item.color};"></span>
              <span style="font-size:13px;font-weight:650;">${item.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="coach-strip">
          <div style="font-size:12.5px;font-weight:700;">${advice.title}</div>
          <div class="t-small" style="margin-top:2px;">${advice.text}</div>
        </div>
      </section>

      <!-- Daily Reset Quick Launch -->
      <section class="card card-interactive row-between" data-action="open-wellness" role="button" tabindex="0">
        <div class="row" style="gap:12px;">
          <div style="width:42px;height:42px;border-radius:13px;background:var(--bg-secondary);color:var(--text-primary);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            ${Icons.svg('wind', 20)}
          </div>
          <div>
            <div class="t-eyebrow">Daily Reset</div>
            <div class="t-h3">Posture, Breathing, Voice & Eye Comfort</div>
          </div>
        </div>
        ${Icons.svg('chevronRight', 18)}
      </section>
    </div>
  `;
};
