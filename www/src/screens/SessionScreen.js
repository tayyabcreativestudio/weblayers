/* ==========================================================================
   PROJECT APEX — APEX FLOW TRACKING Full-Screen Workout Session
   Includes Live Coach Cues, Barbell Plate Calculator & Joint Comfort Check
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Session = function (state, session, ui) {
  const { Icons, ExerciseDemo, Tracking, getExerciseById } = window.APEX;
  if (!session) return '';

  // Helper: Barbell plate breakdown per side (standard 20 kg Olympic barbell)
  function getBarbellPlates(totalKg) {
    if (!totalKg || totalKg <= 20) return 'Empty 20 kg barbell';
    let perSide = (totalKg - 20) / 2;
    const plates = [20, 15, 10, 5, 2.5, 1.25];
    const used = [];
    plates.forEach((p) => {
      while (perSide >= p - 0.001) {
        used.push(p);
        perSide -= p;
      }
    });
    return used.length ? `20 kg bar + ${used.join(' + ')} kg / side` : `20 kg bar`;
  }

  const totalExercises = session.planExercises.length;
  const currentPlanItem = session.planExercises[session.exerciseIdx];
  const exercise = currentPlanItem ? getExerciseById(currentPlanItem.exerciseId) : null;
  const nextPlanItem = session.planExercises[session.exerciseIdx + 1];
  const nextExercise = nextPlanItem ? getExerciseById(nextPlanItem.exerciseId) : null;

  const totalPlannedSets = session.planExercises.reduce((s, e) => s + e.effectiveSets, 0);
  const completedSetsTotal = session.loggedExercises.reduce((s, e) => s + e.sets.length, 0);
  const overallPct = totalPlannedSets > 0 ? Math.min(100, Math.round((completedSetsTotal / totalPlannedSets) * 100)) : 0;

  // Phase: COMPLETE CELEBRATION + JOINT CHECK
  if (session.phase === 'complete') {
    const mins = Math.max(1, Math.round((session.completedDurationSec || 60) / 60));
    const jointStatus = session.jointStatus || 'good';
    return `
      <div class="session-overlay">
        <div class="session-inner" style="justify-content:center;text-align:center;">
          <div style="width:78px;height:78px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;margin:0 auto;box-shadow:var(--shadow-md);">
            ${Icons.svg('trophy', 36)}
          </div>
          <div class="t-eyebrow">Session Complete</div>
          <h1 class="t-display">${session.dayTitle} Finished</h1>
          <p class="t-muted" style="margin:0;">Saved offline to your device.</p>

          <div class="grid-3" style="margin-top:6px;">
            <div class="card" style="padding:14px;">
              <div class="t-small">Duration</div>
              <div class="t-h2 tabular" style="margin-top:4px;">${mins}m</div>
            </div>
            <div class="card" style="padding:14px;">
              <div class="t-small">Sets Done</div>
              <div class="t-h2 tabular" style="margin-top:4px;">${completedSetsTotal}</div>
            </div>
            <div class="card" style="padding:14px;">
              <div class="t-small">New PRs</div>
              <div class="t-h2 tabular" style="margin-top:4px;">${(session.newPRs || []).length}</div>
            </div>
          </div>

          ${(session.newPRs && session.newPRs.length) ? `
            <div class="card stack-sm" style="text-align:left;border-color:var(--accent);">
              <div class="row" style="font-weight:700;font-size:13px;">
                ${Icons.svg('sparkle', 16)} Personal Records Unlocked
              </div>
              ${session.newPRs.map((pr) => {
                const ex = getExerciseById(pr.exerciseId);
                return `<div class="row-between"><span style="font-weight:600;">${ex.name}</span><span class="pill pill-accent tabular">${pr.weightKg} kg</span></div>`;
              }).join('')}
            </div>
          ` : ''}

          <!-- Trainer Post-Session Joint Comfort Check -->
          <div class="card stack-sm" style="text-align:left;">
            <div class="t-eyebrow">Coach’s Joint Check</div>
            <div class="readiness-grid">
              ${[
                { id: 'good', label: 'All Good' },
                { id: 'tight', label: 'Mild Tight' },
                { id: 'pain', label: 'Discomfort' }
              ].map((j) => `
                <button class="readiness-btn ${jointStatus === j.id ? 'active' : ''}" data-action="session-set-joint" data-joint="${j.id}">
                  <span style="font-size:12.5px;font-weight:650;">${j.label}</span>
                </button>
              `).join('')}
            </div>
            ${jointStatus === 'pain' ? '<div class="t-small" style="color:var(--danger);">Flagged in your log. Rest the joint and consider lighter load or a machine variation next session.</div>' : ''}
          </div>

          <button class="btn btn-primary btn-full" style="margin-top:8px;" data-action="session-exit-done">
            Back to Dashboard
          </button>
        </div>
      </div>
    `;
  }

  const headerBar = `
    <div class="stack-sm">
      <div class="row-between">
        <button class="btn-icon" data-action="session-close-prompt" aria-label="End workout">${Icons.svg('x', 18)}</button>
        <div style="text-align:center;">
          <div class="t-eyebrow">${session.dayTitle} · Ex ${session.exerciseIdx + 1}/${totalExercises}</div>
          <div style="font-size:13px;font-weight:650;" class="tabular">Set ${session.setNumber} of ${currentPlanItem.effectiveSets} · Target ${currentPlanItem.repTarget}</div>
        </div>
        <button class="btn-icon" data-action="open-exercise-detail" data-id="${exercise.id}" aria-label="Exercise form guide" title="Form Guide">
          ${Icons.svg('info', 18)}
        </button>
      </div>
      <div class="progress-track" aria-label="Session progress ${overallPct}%">
        <div class="progress-fill" style="width:${overallPct}%;"></div>
      </div>
    </div>
  `;

  // Phase: READY
  if (session.phase === 'ready') {
    const prevSetting = state.exerciseSettings[exercise.id];
    const prevSummary = prevSetting && prevSetting.lastDate
      ? `Last: ${prevSetting.lastWeightKg} kg · ${prevSetting.lastEffort || 'logged'}`
      : 'First recorded session for this lift';
    const isBarbell = /barbell/i.test(exercise.equipment || '');
    const primaryCue = (exercise.instructions && exercise.instructions[1]) || exercise.startPosition;

    return `
      <div class="session-overlay">
        <div class="session-inner">
          ${headerBar}

          <div>
            <span class="pill pill-accent">${exercise.category} · RPE 7–8 (2 RIR)</span>
            <h1 class="t-display" style="font-size:24px;margin-top:8px;">${exercise.name}</h1>
            <div class="t-small" style="margin-top:3px;">${prevSummary}</div>
          </div>

          ${ExerciseDemo.renderStage(exercise, { active: true, demoMode: ui && ui.demoMode, customVideos: state.customVideos })}

          <!-- Live Coach's Cue -->
          <div class="coach-strip">
            <div class="t-eyebrow" style="color:var(--text-primary);">Coach’s Key Cue</div>
            <div class="t-small" style="margin-top:2px;">${primaryCue}</div>
          </div>

          <!-- Tactile Weight Selector + Barbell Plate Calculator -->
          <div class="weight-box stack-sm">
            <div class="row-between">
              <span class="t-eyebrow">Working Load</span>
              <span class="t-small">${session.currentWeightKg === 0 ? 'Bodyweight / Unloaded' : (isBarbell ? getBarbellPlates(session.currentWeightKg) : 'Kilograms (kg)')}</span>
            </div>
            <div class="row-between">
              <button class="btn-icon" style="width:46px;height:46px;" data-action="session-weight-delta" data-delta="-2.5" aria-label="Decrease weight by 2.5 kg">
                ${Icons.svg('minus', 20)}
              </button>
              <div class="weight-value tabular">${session.currentWeightKg} <span style="font-size:15px;font-weight:600;color:var(--text-secondary);">kg</span></div>
              <button class="btn-icon" style="width:46px;height:46px;" data-action="session-weight-delta" data-delta="2.5" aria-label="Increase weight by 2.5 kg">
                ${Icons.svg('plus', 20)}
              </button>
            </div>
            <div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap;">
              ${[-5, -1.25, 1.25, 5].map((d) => `
                <button class="chip tabular" style="padding:5px 11px;min-height:30px;font-size:12px;" data-action="session-weight-delta" data-delta="${d}">
                  ${d > 0 ? '+' : ''}${d} kg
                </button>
              `).join('')}
            </div>
          </div>

          <div class="row-between" style="padding:10px 14px;border-radius:14px;background:var(--bg-secondary);border:1px solid var(--border-subtle);">
            <div>
              <div style="font-size:13px;font-weight:650;">Motion Rhythm Assist (Optional)</div>
              <div class="t-small">Local accelerometer tempo cue only, not exact rep counting.</div>
            </div>
            <button class="switch ${session.motionEnabled ? 'on' : ''}" data-action="session-toggle-motion" role="switch" aria-checked="${session.motionEnabled}" aria-label="Toggle optional motion rhythm assist"></button>
          </div>

          <div style="margin-top:auto;padding-top:4px;" class="stack-sm">
            <button class="btn btn-primary btn-full" style="min-height:54px;font-size:15.5px;" data-action="session-start-set">
              ${Icons.svg('play', 17)} START SET ${session.setNumber}
            </button>
            <button class="btn btn-ghost btn-sm btn-full" data-action="session-skip-exercise">
              Skip to Next Exercise
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Phase: PREP (3-2-1 Countdown)
  if (session.phase === 'prep') {
    return `
      <div class="session-overlay">
        <div class="session-inner" style="justify-content:center;text-align:center;">
          <div class="t-eyebrow">Get Into Position</div>
          <h2 class="t-h2">${exercise.name}</h2>
          <div class="rest-ring-wrap">
            <div class="rest-breath"></div>
            <div class="rest-time-text">
              <div class="rest-digits tabular" style="font-size:74px;">${session.prepRemaining}</div>
              <div class="t-small" style="margin-top:6px;">Set ${session.setNumber} · ${session.currentWeightKg} kg</div>
            </div>
          </div>
          <p class="t-muted" style="max-width:340px;margin:0 auto;">${exercise.startPosition}</p>
        </div>
      </div>
    `;
  }

  // Phase: PERFORMING
  if (session.phase === 'performing') {
    const elapsedSec = Math.max(0, Math.floor((Date.now() - (session.setStartTime || Date.now())) / 1000));
    const cad = exercise.cadence || { eccentric: 2.5, pause: 0.5, concentric: 1.5 };
    const cycleMs = ((cad.eccentric || 2.5) + (cad.pause || 0.5) + (cad.concentric || 1.5)) * 1000;
    const inCycleMs = (Date.now() - (session.setStartTime || Date.now())) % cycleMs;
    const pct = Math.min(100, Math.round((inCycleMs / cycleMs) * 100));
    let phaseCue = 'CONTROLLED LOWER';
    if (exercise.isTimed) phaseCue = 'STEADY BRACE · BREATHE CALMLY';
    else if (inCycleMs > (cad.eccentric + cad.pause) * 1000) phaseCue = 'SMOOTH DRIVE UP';
    else if (inCycleMs > cad.eccentric * 1000) phaseCue = 'BRIEF PAUSE';

    return `
      <div class="session-overlay">
        <div class="session-inner">
          ${headerBar}

          <div class="row-between">
            <div>
              <h1 class="t-h2">${exercise.name}</h1>
              <div class="t-small tabular">Set ${session.setNumber}/${currentPlanItem.effectiveSets} · ${session.currentWeightKg} kg · Target ${currentPlanItem.repTarget}</div>
            </div>
            <span class="pill pill-accent tabular" id="live-set-timer">${elapsedSec}s</span>
          </div>

          ${ExerciseDemo.renderStage(exercise, { active: true, demoMode: ui && ui.demoMode, customVideos: state.customVideos })}

          <div class="card stack-sm" style="padding:14px 16px;">
            <div class="row-between">
              <span class="t-eyebrow" style="color:var(--text-primary);" id="live-cadence-cue">${phaseCue}</span>
              <span class="t-small">Guided Tempo</span>
            </div>
            <div class="cadence-bar">
              <div class="cadence-fill" id="live-cadence-fill" style="width:${pct}%;"></div>
            </div>
            <div class="t-small">${exercise.breathing}</div>
            ${session.motionEnabled ? `<div class="t-small" style="font-weight:650;">Motion rhythm cycles: <strong id="live-motion-count">${session.motionCycles || 0}</strong> (estimate)</div>` : ''}
          </div>

          <div style="margin-top:auto;" class="stack-sm">
            <div class="swipe-track" id="swipe-finish-track" aria-label="Swipe right to finish set">
              <div class="swipe-fill" id="swipe-finish-fill" style="width:0%;"></div>
              <span class="swipe-label">Slide to Finish Set</span>
              <div class="swipe-knob" id="swipe-finish-knob" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
                ${Icons.svg('chevronRight', 24)}
              </div>
            </div>
            <button class="btn btn-secondary btn-sm btn-full" data-action="session-finish-set">
              ${Icons.svg('check', 16)} Tap to Finish Set
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Phase: FEEDBACK
  if (session.phase === 'feedback') {
    const selected = session.selectedEffort;
    const rec = selected ? Tracking.getLoadRecommendation(selected, session.currentWeightKg, exercise.equipment) : null;

    return `
      <div class="session-overlay">
        <div class="session-inner">
          ${headerBar}

          <div style="text-align:center;padding-top:6px;">
            <span class="pill pill-success">${Icons.svg('check', 14)} Set ${session.setNumber} Completed</span>
            <h1 class="t-display" style="font-size:24px;margin-top:10px;">How did that set feel?</h1>
            <p class="t-muted" style="margin:6px 0 0;">One tap calibrates your next set’s load.</p>
          </div>

          <div class="effort-dial" role="radiogroup" aria-label="Set effort level">
            <button class="effort-node ${selected === 'comfortable' ? 'selected-comfortable' : ''}" data-action="session-select-effort" data-effort="comfortable" role="radio" aria-checked="${selected === 'comfortable'}">
              <div class="effort-ring" style="background:var(--success-dim);color:var(--success);">1</div>
              <div style="font-size:13.5px;font-weight:700;">Comfortable</div>
              <div class="t-small" style="text-align:center;">3+ reps left</div>
            </button>
            <button class="effort-node ${selected === 'challenging' ? 'selected-challenging' : ''}" data-action="session-select-effort" data-effort="challenging" role="radio" aria-checked="${selected === 'challenging'}">
              <div class="effort-ring" style="background:var(--accent-dim);color:var(--text-primary);">2</div>
              <div style="font-size:13.5px;font-weight:700;">Challenging</div>
              <div class="t-small" style="text-align:center;">1–2 reps left</div>
            </button>
            <button class="effort-node ${selected === 'maximum' ? 'selected-maximum' : ''}" data-action="session-select-effort" data-effort="maximum" role="radio" aria-checked="${selected === 'maximum'}">
              <div class="effort-ring" style="background:var(--warning-dim);color:var(--warning);">3</div>
              <div style="font-size:13.5px;font-weight:700;">Maximum</div>
              <div class="t-small" style="text-align:center;">At limit</div>
            </button>
          </div>

          ${rec ? `
            <div class="card stack-sm" style="border-color:var(--border-strong);">
              <div class="row-between">
                <span class="t-eyebrow" style="color:var(--text-primary);">Coach Load Suggestion</span>
                <span class="pill pill-accent">${rec.label}</span>
              </div>
              <p class="t-muted" style="margin:0;">${rec.suggestion}</p>
              ${rec.suggestedWeight !== session.currentWeightKg ? `
                <button class="btn btn-secondary btn-sm" data-action="session-apply-suggested" data-weight="${rec.suggestedWeight}">
                  ${session.appliedSuggestedWeight === rec.suggestedWeight ? `${Icons.svg('check', 15)} Applied ${rec.suggestedWeight} kg for Next Set` : `Apply ${rec.suggestedWeight} kg for Next Set`}
                </button>
              ` : ''}
            </div>
          ` : ''}

          <div class="card row-between" style="padding:12px 14px;">
            <div>
              <div style="font-size:13px;font-weight:650;">Log verified reps? (Optional)</div>
              <div class="t-small">Default logs planned target (${currentPlanItem.repTarget}).</div>
            </div>
            <div class="row" style="gap:6px;">
              <button class="btn-icon" style="width:32px;height:32px;min-height:32px;" data-action="session-verified-reps" data-delta="-1" aria-label="Decrease verified reps">${Icons.svg('minus', 14)}</button>
              <span class="tabular" style="min-width:28px;text-align:center;font-weight:700;font-size:14px;">${session.verifiedReps || '—'}</span>
              <button class="btn-icon" style="width:32px;height:32px;min-height:32px;" data-action="session-verified-reps" data-delta="1" aria-label="Increase verified reps">${Icons.svg('plus', 14)}</button>
            </div>
          </div>

          <div style="margin-top:auto;">
            <button class="btn btn-primary btn-full" style="min-height:54px;" data-action="session-confirm-feedback" ${!selected ? 'disabled style="opacity:0.45;"' : ''}>
              ${session.setNumber < currentPlanItem.effectiveSets ? 'Continue to Rest Timer' : (nextExercise ? `Rest & Prep ${nextExercise.name}` : 'Complete Workout')}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Phase: REST
  const totalRest = Math.max(1, session.restTotalSec || 90);
  const remSec = Math.max(0, Math.ceil(((session.restEndTime || Date.now()) - Date.now()) / 1000));
  const mins = Math.floor(remSec / 60);
  const secs = remSec % 60;
  const timeStr = `${mins}:${String(secs).padStart(2, '0')}`;
  const r = 98;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - Math.min(1, remSec / totalRest));

  const nextLabel = session.setNumber <= currentPlanItem.effectiveSets
    ? `${exercise.name} · Set ${session.setNumber} (${session.currentWeightKg} kg)`
    : (nextExercise ? `Next: ${nextExercise.name}` : 'Final wrap-up');

  return `
    <div class="session-overlay">
      <div class="session-inner" style="text-align:center;">
        ${headerBar}

        <div style="margin-top:8px;">
          <div class="t-eyebrow">Recovery Window</div>
          <h1 class="t-h2" style="margin-top:4px;">Breathe & Reset</h1>
        </div>

        <div class="rest-ring-wrap">
          <div class="rest-breath"></div>
          <svg width="224" height="224" viewBox="0 0 224 224" style="position:absolute;inset:0;transform:rotate(-90deg);">
            <circle cx="112" cy="112" r="${r}" fill="none" stroke="var(--bg-secondary)" stroke-width="8"/>
            <circle id="live-rest-arc" cx="112" cy="112" r="${r}" fill="none" stroke="var(--accent)" stroke-width="8" stroke-linecap="round"
              stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" style="transition:stroke-dashoffset 0.35s linear;"/>
          </svg>
          <div class="rest-time-text">
            <div class="rest-digits tabular" id="live-rest-digits">${timeStr}</div>
            <div class="t-small" style="margin-top:6px;">remaining</div>
          </div>
        </div>

        <div class="card" style="text-align:left;">
          <div class="t-eyebrow">Up Next</div>
          <div class="t-h3" style="margin-top:4px;">${nextLabel}</div>
          <div class="t-small" style="margin-top:3px;">Target ${currentPlanItem.repTarget} · Timestamp-synced offline</div>
        </div>

        <div class="row" style="gap:10px;margin-top:auto;">
          <button class="btn btn-secondary" style="flex:1;" data-action="session-rest-add">+15 sec</button>
          <button class="btn btn-primary" style="flex:1.4;" data-action="session-rest-skip">Skip Rest</button>
        </div>
      </div>
    </div>
  `;
};
