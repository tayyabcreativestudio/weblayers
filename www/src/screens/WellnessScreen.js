/* ==========================================================================
   PROJECT APEX — DAILY RESET Guided Wellness Routines
   Posture · Breathing · Voice · Eye Comfort (100% Offline Visual Timers)
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.WellnessModal = function (wellnessState) {
  const { Icons, WELLNESS_ROUTINES, WELLNESS_DISCLAIMER } = window.APEX;

  // Active Guided Routine Player
  if (wellnessState && wellnessState.activeRoutineId) {
    const routine = WELLNESS_ROUTINES.find((r) => r.id === wellnessState.activeRoutineId);
    const step = routine.steps[wellnessState.stepIdx];
    const remSec = Math.max(0, wellnessState.remainingSec);
    const mins = Math.floor(remSec / 60);
    const secs = remSec % 60;
    const isBreath = !!routine.isBreathingPacer;
    const cycleSec = (step.durationSec - remSec) % 10;
    const breathPhase = cycleSec < 4 ? 'Inhale gently (4s)' : 'Exhale softly (6s)';
    const breathScale = cycleSec < 4 ? 'scale(1.12)' : 'scale(0.88)';

    return `
      <div class="stack">
        <div class="row-between">
          <button class="btn btn-ghost btn-sm" data-action="wellness-back">${Icons.svg('chevronLeft', 16)} Routines</button>
          <span class="t-eyebrow">Step ${wellnessState.stepIdx + 1} / ${routine.steps.length}</span>
          <button class="btn-icon" data-action="close-modal" aria-label="Close Daily Reset">${Icons.svg('x', 18)}</button>
        </div>

        <div style="text-align:center;">
          <span class="pill pill-accent">${routine.title}</span>
          <h2 class="t-h2" style="margin-top:8px;">${step.name}</h2>
        </div>

        <div class="wellness-orb" id="wellness-orb-el" style="transform:${isBreath && wellnessState.running ? breathScale : 'scale(1)'};">
          <div class="t-display tabular" id="wellness-timer-digits" style="font-size:38px;">${mins}:${String(secs).padStart(2, '0')}</div>
          <div class="t-small" id="wellness-breath-cue" style="margin-top:6px;color:var(--accent);font-weight:650;">
            ${isBreath ? (wellnessState.running ? breathPhase : 'Press Start') : (wellnessState.running ? 'Guided Active' : 'Paused')}
          </div>
        </div>

        <div class="card" style="background:var(--bg-secondary);">
          <div class="t-eyebrow">Guidance</div>
          <p style="margin:6px 0 0;font-size:14px;">${step.cue}</p>
        </div>

        <div class="row" style="gap:10px;">
          <button class="btn btn-primary" style="flex:1;" data-action="wellness-toggle-play">
            ${wellnessState.running ? `${Icons.svg('pause', 16)} Pause` : `${Icons.svg('play', 16)} Start Timer`}
          </button>
          <button class="btn btn-secondary" data-action="wellness-next-step">
            ${wellnessState.stepIdx < routine.steps.length - 1 ? 'Next Step' : 'Finish'}
          </button>
        </div>
      </div>
    `;
  }

  // Routine Hub
  return `
    <div class="stack">
      <div class="row-between">
        <div>
          <div class="t-eyebrow" style="color:var(--accent);">Daily Reset</div>
          <h2 class="t-h2" style="margin-top:2px;">Mindful Recovery Routines</h2>
        </div>
        <button class="btn-icon" data-action="close-modal" aria-label="Close Daily Reset">${Icons.svg('x', 18)}</button>
      </div>

      <div style="padding:11px 13px;border-radius:12px;background:var(--bg-secondary);border:1px solid var(--border-subtle);font-size:12.5px;color:var(--text-secondary);">
        ${WELLNESS_DISCLAIMER}
      </div>

      <div class="stack-sm">
        ${WELLNESS_ROUTINES.map((r) => `
          <button class="card card-interactive row-between" style="text-align:left;width:100%;padding:15px;" data-action="wellness-start-routine" data-id="${r.id}">
            <div class="row" style="gap:12px;">
              <div style="width:42px;height:42px;border-radius:14px;background:var(--accent-dim);color:var(--accent);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                ${Icons.svg(r.icon, 20)}
              </div>
              <div>
                <div style="font-weight:700;font-size:15px;">${r.title} <span class="t-small" style="font-weight:600;">· ${r.durationLabel}</span></div>
                <div class="t-small" style="margin-top:2px;">${r.summary}</div>
              </div>
            </div>
            ${Icons.svg('chevronRight', 18)}
          </button>
        `).join('')}
      </div>
    </div>
  `;
};
