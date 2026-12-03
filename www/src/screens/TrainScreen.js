/* ==========================================================================
   PROJECT APEX PERSONAL OS — Train Hub (Gym · Run · 35-Video Library · Progress)
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Train = function (state, ui) {
  const { Icons, Screens, getExerciseById, getEffectiveSets } = window.APEX;
  const subMode = ui.trainMode || 'gym'; // gym | run | library | progress
  const selectedDayIdx = ui.selectedDayIndex !== undefined ? ui.selectedDayIndex : (new Date().getDay());
  const dayPlan = state.program.find((d) => d.dayIndex === selectedDayIdx) || state.program[0];

  const warmupsByCategory = {
    Push: [
      '2 min arm circles, band pull-aparts & scapular wall slides',
      'Ramp-up Set 1: Lead press @ 50% working weight × 8 slow reps',
      'Ramp-up Set 2: Lead press @ 75% working weight × 4 crisp reps'
    ],
    Pull: [
      '2 min thoracic rotations, dead hangs & light band face-pulls',
      'Ramp-up Set 1: First pull @ 50% working weight × 8 controlled reps',
      'Ramp-up Set 2: First pull @ 75% working weight × 5 smooth reps'
    ],
    Legs: [
      '3 min hip circles, leg swings, ankle rocks & 10 bodyweight squats',
      'Ramp-up Set 1: First lower-body lift @ 50% × 8 reps',
      'Ramp-up Set 2: First lower-body lift @ 75% × 4 reps (focus on depth)'
    ]
  };
  const warmupList = warmupsByCategory[dayPlan.category] || [];

  const modeTabs = `
    <div class="chip-strip" role="tablist" aria-label="Fitness section">
      ${[
        { id: 'gym', label: 'Gym Plan' },
        { id: 'run', label: 'Run Tracker' },
        { id: 'library', label: '35-Video Library' },
        { id: 'progress', label: 'Progress & PRs' }
      ].map((t) => `
        <button class="chip ${subMode === t.id ? 'active' : ''}" data-action="set-train-mode" data-mode="${t.id}" role="tab" aria-selected="${subMode === t.id}">
          ${t.label}
        </button>
      `).join('')}
    </div>
  `;

  if (subMode === 'library') {
    return `<div class="screen stack-lg">${modeTabs}${Screens.Library(state, ui).replace('<div class="screen stack-lg">', '<div class="stack-lg">')}</div>`;
  }
  if (subMode === 'progress') {
    return `<div class="screen stack-lg">${modeTabs}${Screens.Progress(state, ui).replace('<div class="screen stack-lg">', '<div class="stack-lg">')}</div>`;
  }

  return `
    <div class="screen stack-lg">
      <header class="row-between">
        <div>
          <div class="t-eyebrow">Fitness System</div>
          <h1 class="t-display" style="margin-top:2px;">${subMode === 'run' ? 'Running Tracker' : '6-Day PPL Split'}</h1>
        </div>
        <button class="btn btn-secondary btn-sm" data-action="open-wellness">
          ${Icons.svg('wind', 15)} Daily Reset
        </button>
      </header>

      ${modeTabs}

      ${subMode === 'run' ? Screens.Run(state, ui.run) : `
        <section class="card row-between">
          <div style="padding-right:10px;">
            <div style="font-size:14px;font-weight:650;">Weeks 1–2 Beginner Ramp</div>
            <div class="t-small">Reduces 3-set lifts to 2 sets so joints and tendons adapt smoothly.</div>
          </div>
          <button class="switch ${state.prefs.reducedVolume ? 'on' : ''}" data-action="toggle-reduced-volume" role="switch" aria-checked="${state.prefs.reducedVolume}" aria-label="Toggle beginner 2-week reduced volume"></button>
        </section>

        <div class="chip-strip" role="tablist" aria-label="Training days">
          ${state.program.map((d) => `
            <button class="chip ${d.dayIndex === dayPlan.dayIndex ? 'active' : ''}" data-action="select-day" data-day="${d.dayIndex}" role="tab" aria-selected="${d.dayIndex === dayPlan.dayIndex}">
              ${d.shortDay} · ${d.isRestDay ? 'Rest' : d.title}
            </button>
          `).join('')}
        </div>

        <section class="card stack">
          <div class="row-between">
            <div>
              <span class="pill pill-accent">${dayPlan.dayName} · ${dayPlan.category}</span>
              <h2 class="t-h2" style="margin-top:8px;">${dayPlan.title} — ${dayPlan.subtitle}</h2>
            </div>
            ${!dayPlan.isRestDay ? `
              <button class="btn btn-primary btn-sm" data-action="start-workout" data-day="${dayPlan.dayIndex}">
                ${Icons.svg('play', 14)} Start
              </button>
            ` : ''}
          </div>

          ${dayPlan.isRestDay ? `
            <div class="stack" style="padding:12px 0;">
              <p class="t-muted" style="margin:0;">Rest is where muscle tissue rebuilds. Enjoy light walking, an easy recovery run, or our guided Daily Reset routines.</p>
              <button class="btn btn-primary" data-action="open-wellness">${Icons.svg('wind', 16)} Launch Daily Reset</button>
            </div>
          ` : `
            <div class="coach-strip stack-sm">
              <div class="t-eyebrow" style="color:var(--text-primary);">Coach’s 5-Min Warm-Up Protocol</div>
              <ul style="margin:0;padding-left:16px;font-size:12.5px;color:var(--text-secondary);display:flex;flex-direction:column;gap:4px;">
                ${warmupList.map((w) => `<li>${w}</li>`).join('')}
              </ul>
            </div>

            <div class="stack-sm">
              ${dayPlan.exercises.map((item, idx) => {
                const ex = getExerciseById(item.exerciseId);
                const effSets = getEffectiveSets(item.sets, state.prefs.reducedVolume);
                const savedWeight = (state.exerciseSettings[ex.id] && state.exerciseSettings[ex.id].lastWeightKg !== undefined)
                  ? state.exerciseSettings[ex.id].lastWeightKg
                  : ex.defaultWeightKg;
                return `
                  <div class="exercise-row">
                    <div style="width:30px;height:30px;border-radius:10px;background:var(--bg-card);border:1px solid var(--border-subtle);color:var(--text-primary);display:flex;align-items:center;justify-content:center;font-weight:750;font-size:13px;flex-shrink:0;">
                      ${idx + 1}
                    </div>
                    <div style="flex:1;min-width:0;cursor:pointer;" data-action="open-exercise-detail" data-id="${ex.id}">
                      <div style="font-weight:650;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ex.name}</div>
                      <div class="t-small tabular">${effSets} × ${item.repTarget} · Rest ${item.restSeconds}s${savedWeight > 0 ? ` · ${savedWeight} kg` : ''}</div>
                    </div>
                    <div class="row" style="gap:4px;">
                      <button class="btn-icon" style="width:34px;height:34px;min-height:34px;" data-action="open-exercise-detail" data-id="${ex.id}" aria-label="Watch ${ex.name} video" title="Watch Video">
                        ${Icons.svg('play', 13)}
                      </button>
                      <button class="btn-icon" style="width:34px;height:34px;min-height:34px;" data-action="edit-plan-exercise" data-day="${dayPlan.dayIndex}" data-idx="${idx}" aria-label="Edit sets or swap ${ex.name}" title="Customize">
                        ${Icons.svg('sliders', 15)}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <div class="row-between" style="padding-top:6px;">
              <button class="btn btn-secondary btn-sm" data-action="add-plan-exercise" data-day="${dayPlan.dayIndex}">
                ${Icons.svg('plus', 15)} Add Exercise
              </button>
              <button class="btn btn-primary" data-action="start-workout" data-day="${dayPlan.dayIndex}">
                ${Icons.svg('play', 15)} Begin Session
              </button>
            </div>
          `}
        </section>
      `}
    </div>
  `;
};
