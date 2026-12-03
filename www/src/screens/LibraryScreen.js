/* ==========================================================================
   PROJECT APEX — Searchable Exercise Library & Detail View (11 Categories)
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Library = function (state, ui) {
  const { Icons, CATEGORIES, EXERCISES } = window.APEX;
  const query = (ui.libraryQuery || '').trim().toLowerCase();
  const cat = ui.libraryCategory || 'All';

  const filtered = EXERCISES.filter((ex) => {
    const matchCat = cat === 'All' || ex.category === cat;
    const matchQuery = !query ||
      ex.name.toLowerCase().includes(query) ||
      ex.category.toLowerCase().includes(query) ||
      ex.equipment.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  return `
    <div class="screen stack-lg">
      <header>
        <div class="t-eyebrow">Movement Encyclopedia</div>
        <h1 class="t-display" style="margin-top:2px;">Exercise Library</h1>
      </header>

      <div class="search-wrap">
        ${Icons.svg('search', 18)}
        <input class="input" id="library-search-input" type="search" placeholder="Search exercises, muscles, or equipment..." value="${(ui.libraryQuery || '').replace(/"/g, '&quot;')}" aria-label="Search exercises">
      </div>

      <div class="chip-strip" role="tablist" aria-label="Muscle categories">
        ${CATEGORIES.map((c) => `
          <button class="chip ${cat === c ? 'active' : ''}" data-action="select-library-cat" data-cat="${c}" role="tab" aria-selected="${cat === c}">
            ${c}
          </button>
        `).join('')}
      </div>

      <div class="stack-sm">
        ${filtered.length ? filtered.map((ex) => `
          <button class="exercise-row" style="width:100%;text-align:left;" data-action="open-exercise-detail" data-id="${ex.id}">
            <div style="width:40px;height:40px;border-radius:12px;background:var(--accent-dim);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
              ${Icons.svg('dumbbell', 18)}
            </div>
            <div style="flex:1;min-width:0;">
              <div class="row" style="gap:6px;"><span style="font-weight:650;font-size:14.5px;">${ex.name}</span>${(ex.videoSrc || (state.customVideos && state.customVideos[ex.id])) ? '<span class="pill pill-accent" style="padding:2px 7px;font-size:10px;">Video</span>' : ''}</div>
              <div class="t-small">${ex.category} · ${ex.equipment} · ${ex.difficulty}</div>
            </div>
            ${Icons.svg('chevronRight', 18)}
          </button>
        `).join('') : `
          <div class="card" style="text-align:center;padding:28px;">
            <div class="t-muted">No exercises match "${ui.libraryQuery}".</div>
          </div>
        `}
      </div>
    </div>
  `;
};

window.APEX.Screens.ExerciseDetailModal = function (exercise, state, ui) {
  const { Icons, ExerciseDemo } = window.APEX;
  const savedWt = (state.exerciseSettings[exercise.id] && state.exerciseSettings[exercise.id].lastWeightKg !== undefined)
    ? state.exerciseSettings[exercise.id].lastWeightKg
    : exercise.defaultWeightKg;

  return `
    <div class="stack">
      <div class="row-between">
        <div>
          <span class="pill pill-accent">${exercise.category} · ${exercise.difficulty}</span>
          <h2 class="t-h2" style="margin-top:8px;">${exercise.name}</h2>
        </div>
        <button class="btn-icon" data-action="close-modal" aria-label="Close detail">${Icons.svg('x', 18)}</button>
      </div>

      ${ExerciseDemo.renderStage(exercise, { active: true, demoMode: ui && ui.demoMode, customVideos: state.customVideos })}

      <div class="row-wrap">
        <span class="pill">${Icons.svg('dumbbell', 14)} ${exercise.equipment}</span>
        <span class="pill">${Icons.svg('clock', 14)} Rest ${exercise.restSeconds}s</span>
        ${savedWt > 0 ? `<span class="pill tabular">Last: ${savedWt} kg</span>` : '<span class="pill">Bodyweight</span>'}
      </div>

      <div class="card" style="padding:14px;">
        ${ExerciseDemo.renderMuscleMap(exercise.muscles)}
      </div>

      <div class="stack-sm">
        <div class="t-eyebrow">Starting Position</div>
        <p style="margin:0;font-size:14px;">${exercise.startPosition}</p>
      </div>

      <div class="stack-sm">
        <div class="t-eyebrow">Movement Cues</div>
        <ol style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;">
          ${exercise.instructions.map((s) => `<li>${s}</li>`).join('')}
        </ol>
      </div>

      <div style="padding:12px 14px;border-radius:12px;background:var(--success-dim);">
        <div style="font-size:12px;font-weight:700;color:var(--success);text-transform:uppercase;letter-spacing:0.08em;">Breathing</div>
        <div style="font-size:13.5px;margin-top:3px;">${exercise.breathing}</div>
      </div>

      <div style="padding:12px 14px;border-radius:12px;background:var(--warning-dim);">
        <div style="font-size:12px;font-weight:700;color:var(--warning);text-transform:uppercase;letter-spacing:0.08em;">Common Mistakes to Avoid</div>
        <ul style="margin:4px 0 0;padding-left:18px;font-size:13.5px;display:flex;flex-direction:column;gap:4px;">
          ${exercise.mistakes.map((m) => `<li>${m}</li>`).join('')}
        </ul>
      </div>

      <div class="row" style="gap:8px;">
        <button class="btn btn-secondary btn-sm" style="flex:1;" data-action="trigger-custom-video" data-id="${exercise.id}">
          ${Icons.svg('upload', 15)} Attach Offline Video
        </button>
        <button class="btn btn-primary btn-sm" style="flex:1;" data-action="close-modal">Done</button>
      </div>
      <input type="file" id="custom-video-input" accept="video/mp4,video/webm" data-ex-id="${exercise.id}" style="display:none;" aria-label="Attach custom offline video">
    </div>
  `;
};
