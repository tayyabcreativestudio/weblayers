/* ==========================================================================
   PROJECT APEX PERSONAL OS — Profile, Optional PIN, Local AI & Verified Backup
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Profile = function (state) {
  const { Icons } = window.APEX;
  const p = state.profile;
  const isDark = state.prefs.theme === 'dark';

  return `
    <div class="screen stack-lg">
      <header class="row-between">
        <div>
          <div class="t-eyebrow">Personal OS Settings</div>
          <h1 class="t-display" style="margin-top:2px;">Profile & Data</h1>
        </div>
        <span class="pill pill-success">${Icons.svg('shield', 13)} 100% On-Device</span>
      </header>

      <!-- Athlete & Student Profile -->
      <section class="card stack">
        <div class="row-between">
          <div class="row" style="gap:12px;">
            <div class="avatar" style="width:48px;height:48px;font-size:17px;">${(p.name || 'AP').slice(0, 2).toUpperCase()}</div>
            <div>
              <div class="t-h3">${p.name}</div>
              <div class="t-small">DU SOL CS (Sem 1) · JEE · ${p.goal}</div>
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="open-profile-edit">Edit</button>
        </div>

        <div class="grid-3">
          <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Age</div>
            <div style="font-weight:700;margin-top:2px;">${p.ageRange}</div>
          </div>
          <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Height</div>
            <div style="font-weight:700;margin-top:2px;" class="tabular">${p.heightCm} cm</div>
          </div>
          <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
            <div class="t-small">Weight</div>
            <div style="font-weight:700;margin-top:2px;" class="tabular">${p.weightKg} kg</div>
          </div>
        </div>
      </section>

      <!-- Appearance, Audio & Privacy PIN -->
      <section class="card stack">
        <div class="t-eyebrow">Appearance & Optional Security</div>

        <div class="row-between">
          <div class="row" style="gap:10px;">
            ${Icons.svg(isDark ? 'moon' : 'sun', 18)}
            <div>
              <div style="font-weight:650;font-size:14px;">Monochrome Theme</div>
              <div class="t-small">${isDark ? 'Obsidian Dark (Black · Grey · White)' : 'Studio Light (White · Soft Grey · Black)'}</div>
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="toggle-theme">Switch to ${isDark ? 'Light' : 'Dark'}</button>
        </div>

        <div class="row-between">
          <div>
            <div style="font-weight:650;font-size:14px;">Private Habit PIN Lock (Optional)</div>
            <div class="t-small">${state.privatePinHash ? 'Active (SHA-256 local hash) — protects Sensitive Habits only' : 'Off — no login required for main app'}</div>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="open-pin-modal">${state.privatePinHash ? 'Change / Off' : 'Set PIN'}</button>
        </div>

        <div class="row-between">
          <div>
            <div style="font-weight:650;font-size:14px;">Tactile Audio Cues</div>
            <div class="t-small">Subtle chimes for countdowns & rest timers (zero TTS)</div>
          </div>
          <button class="switch ${state.prefs.sound ? 'on' : ''}" data-action="toggle-pref" data-key="sound" role="switch" aria-checked="${state.prefs.sound}" aria-label="Toggle audio cues"></button>
        </div>

        <div class="row-between">
          <div>
            <div style="font-weight:650;font-size:14px;">Haptic Feedback</div>
            <div class="t-small">Gentle vibration cues on Moto G84 / mobile devices</div>
          </div>
          <button class="switch ${state.prefs.haptics ? 'on' : ''}" data-action="toggle-pref" data-key="haptics" role="switch" aria-checked="${state.prefs.haptics}" aria-label="Toggle haptics"></button>
        </div>

        <div class="row-between">
          <div>
            <div style="font-weight:650;font-size:14px;">Beginner 2-Week Reduced Volume</div>
            <div class="t-small">Trim 3-set exercises to 2 sets during weeks 1–2</div>
          </div>
          <button class="switch ${state.prefs.reducedVolume ? 'on' : ''}" data-action="toggle-reduced-volume" role="switch" aria-checked="${state.prefs.reducedVolume}" aria-label="Toggle reduced volume"></button>
        </div>

        <div class="grid-2">
          <button class="btn btn-secondary btn-sm" data-action="open-assistant">${Icons.svg('mic', 15)} Offline Voice / AI</button>
          <button class="btn btn-secondary btn-sm" data-action="open-onboarding">${Icons.svg('sparkle', 15)} Onboarding</button>
        </div>
      </section>

      <!-- Moto G84 Native Notifications & Device Setup -->
      <section class="card stack">
        <div class="t-eyebrow">Android Notifications & Phone Setup</div>
        <p class="t-small" style="margin:0;">Schedule real offline Android notifications for your 4:15 AM – 9:15 PM blocks (Quiet Hours 9:15 PM – 4:15 AM respected automatically).</p>
        <div class="grid-2">
          <button class="btn btn-primary btn-sm" data-action="sync-android-notifications">Sync Schedule Alerts</button>
          <button class="btn btn-secondary btn-sm" data-action="test-android-notification">Test Alert (5s)</button>
        </div>
        <div class="grid-2"><button class="btn btn-secondary btn-sm" data-action="open-onboarding">Phone Setup Wizard</button><button class="btn btn-secondary btn-sm" data-action="check-device-info">Moto G84 Status</button></div>
      </section>

      <!-- Verified Atomic Backup & Restore (IndexedDB v2) -->
      <section class="card stack">
        <div class="t-eyebrow">Verified Offline Backup (IndexedDB v2 · SHA-256)</div>
        <p class="t-small" style="margin:0;">Every export includes a SHA-256 integrity checksum and all stores (workouts, runs, study, earning, recovery, custom videos). Imports create an automatic rollback snapshot first.</p>

        <div class="grid-2">
          <button class="btn btn-secondary btn-sm" data-action="export-json">${Icons.svg('download', 15)} Export Verified JSON</button>
          <button class="btn btn-secondary btn-sm" data-action="trigger-import-json">${Icons.svg('upload', 15)} Restore Backup</button>
        </div>
        <input type="file" id="import-json-input" accept="application/json,.json" style="display:none;" aria-label="Import JSON backup">

        <div class="grid-2">
          <button class="btn btn-secondary btn-sm" data-action="confirm-reset-plan">${Icons.svg('swap', 15)} Reset Workout Plan</button>
          <button class="btn btn-danger btn-sm" data-action="confirm-clear-data">${Icons.svg('trash', 15)} Clear All Data</button>
        </div>
      </section>

      <div style="text-align:center;padding:6px 0;" class="t-small">
        APEX Personal OS v4.0 Gold · Monochrome Studio Edition<br>
        35 Exact Offline Videos · Exercise media by RepDB (repdb.co)
      </div>
    </div>
  `;
};
