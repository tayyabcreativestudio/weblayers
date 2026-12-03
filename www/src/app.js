/* ==========================================================================
   PROJECT APEX PERSONAL OS — Main Application Controller, Router & Guards
   ========================================================================== */
window.APEX = window.APEX || {};

(function () {
  const { Storage, Tracking, Progress, LifeScore, AIVoice, PersonalOSData, Icons, Screens, EXERCISES, DEFAULT_PROGRAM, getExerciseById, getEffectiveSets } = window.APEX;

  let state = null;
  const ui = {
    tab: 'home',
    selectedDayIndex: new Date().getDay(),
    trainMode: 'gym',
    studyCourse: 'JEE',
    growthTab: 'earning',
    libraryQuery: '',
    libraryCategory: 'All',
    progressTab: 'strength',
    progressExerciseId: 'barbell-bench-press',
    bodyMetric: 'weightKg',
    modal: null,
    demoMode: 'video',
    privateUnlocked: false,
    session: null,
    wellness: null,
    run: { mode: 'outdoor', status: 'idle', elapsedSec: 0, distanceKm: 0, points: [], gpsStatus: 'Ready (uses device GPS offline)' },
    studyTimer: { running: false, elapsedSec: 0 },
    focus: { running: false, remainingSec: 25 * 60, totalSec: 25 * 60, category: 'JEE' },
    voice: { tab: 'voice', mode: 'tap', status: 'idle', transcript: '', pendingAction: null, lastResponseText: '', sessionElapsedSec: 0, continuousPaused: false, vadLevel: 0, pendingAttachId: null, pendingAttachKind: null }
  };

  let activeTimers = {
    prepInterval: null,
    performInterval: null,
    restInterval: null,
    wellnessInterval: null,
    motionMonitor: null,
    runInterval: null,
    geoWatchId: null,
    studyInterval: null,
    focusInterval: null,
    voiceInterval: null,
    speechRec: null,
    vadHandle: null
  };

  function clearSessionTimers() {
    ['prepInterval', 'performInterval', 'restInterval'].forEach((k) => {
      if (activeTimers[k]) { clearInterval(activeTimers[k]); activeTimers[k] = null; }
    });
    if (activeTimers.motionMonitor) { activeTimers.motionMonitor.stop(); activeTimers.motionMonitor = null; }
  }

  function clearWellnessTimer() {
    if (activeTimers.wellnessInterval) { clearInterval(activeTimers.wellnessInterval); activeTimers.wellnessInterval = null; }
  }

  function stopVoiceCapture() {
    if (activeTimers.voiceInterval) { clearInterval(activeTimers.voiceInterval); activeTimers.voiceInterval = null; }
    const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
    if (np) { try { np.stopListening(); } catch (_) {} }
    if (activeTimers.vadHandle) { try { activeTimers.vadHandle.stop(); } catch (_) {} activeTimers.vadHandle = null; }
    if (activeTimers.speechRec) {
      try { activeTimers.speechRec.stop(); } catch (_) {}
      activeTimers.speechRec = null;
    }
    if (ui.voice) {
      ui.voice.status = 'idle';
      ui.voice.continuousPaused = false;
    }
  }

  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span style="color:#FFFFFF;display:flex;">${Icons.svg('check', 16)}</span><span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => { el.remove(); }, 2800);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#09090B' : '#F5F5F7');
  }

  function render() {
    if (!state) return;
    const mainEl = document.getElementById('app-main');
    const navEl = document.getElementById('app-nav');
    const sessionEl = document.getElementById('app-session-root');
    const modalEl = document.getElementById('app-modal-root');

    let html = '';
    if (ui.tab === 'home') html = Screens.Home(state, ui);
    else if (ui.tab === 'study') html = Screens.Study(state, ui);
    else if (ui.tab === 'train') html = Screens.Train(state, ui);
    else if (ui.tab === 'growth') html = Screens.Growth(state, ui);
    else if (ui.tab === 'profile') html = Screens.Profile(state, ui);
    mainEl.innerHTML = html;

    const searchInput = document.getElementById('library-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        ui.libraryQuery = e.target.value;
        render();
        const nextInput = document.getElementById('library-search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    const exSelect = document.getElementById('progress-ex-select');
    if (exSelect) {
      exSelect.addEventListener('change', (e) => {
        ui.progressExerciseId = e.target.value;
        render();
      });
    }

    const importInput = document.getElementById('import-json-input');
    if (importInput) {
      importInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          state = await Storage.importAllJSON(text, state);
          applyTheme(state.prefs.theme);
          await Storage.logAudit(state, 'backup_restored', { filename: file.name }, 'imported');
          showToast('Verified backup restored cleanly');
          render();
        } catch (err) {
          showToast(err.message || 'Backup restore failed — data untouched');
        }
      });
    }

    const navItems = [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'study', label: 'Study', icon: 'library' },
      { id: 'train', label: 'Train', icon: 'dumbbell' },
      { id: 'growth', label: 'Growth', icon: 'chart' },
      { id: 'profile', label: 'Profile', icon: 'user' }
    ];
    navEl.innerHTML = navItems.map((item) => `
      <button class="nav-item ${ui.tab === item.id ? 'active' : ''}" data-action="nav" data-tab="${item.id}" aria-label="${item.label}" aria-current="${ui.tab === item.id ? 'page' : 'false'}">
        ${Icons.svg(item.icon, 21)}
        <span>${item.label}</span>
      </button>
    `).join('');

    if (ui.session) {
      sessionEl.innerHTML = Screens.Session(state, ui.session, ui);
      if (ui.session.phase === 'performing') bindSwipeGesture();
    } else {
      sessionEl.innerHTML = '';
    }

    if (ui.modal) {
      modalEl.innerHTML = `
        <div class="modal-backdrop" data-action="modal-backdrop">
          <div class="modal-sheet" role="dialog" aria-modal="true">
            ${renderModalContent()}
          </div>
        </div>
      `;
      const vidInput = document.getElementById('custom-video-input');
      if (vidInput) {
        vidInput.addEventListener('change', (ev) => {
          const f = ev.target.files && ev.target.files[0];
          if (!f) return;
          if (f.size > 15 * 1024 * 1024) { showToast('Choose a short video under 15 MB'); return; }
          const exId = vidInput.dataset.exId;
          const reader = new FileReader();
          reader.onload = async () => {
            state.customVideos = state.customVideos || {};
            state.customVideos[exId] = reader.result;
            await Storage.saveMeta('customVideos', state.customVideos);
            ui.demoMode = 'video';
            showToast('Offline video saved to device');
            render();
          };
          reader.readAsDataURL(f);
        });
      }
      const trInput = document.getElementById('voice-transcript-input');
      if (trInput) {
        trInput.addEventListener('input', (ev) => { ui.voice.transcript = ev.target.value; });
      }
    } else {
      modalEl.innerHTML = '';
    }
  }

  function renderModalContent() {
    const m = ui.modal;
    if (!m) return '';
    if (m.type === 'exercise-detail') return Screens.ExerciseDetailModal(getExerciseById(m.exerciseId), state, ui);
    if (m.type === 'wellness') return Screens.WellnessModal(ui.wellness);
    if (m.type === 'assistant') return Screens.AssistantModal(state, ui);

    if (m.type === 'lifescore') {
      const todayKey = Progress.toDateKey(new Date());
      const score = LifeScore.computeDaily(state, todayKey);
      return `
        <div class="stack">
          <div class="row-between">
            <h2 class="t-h2">Transparent Life Score</h2>
            <button class="btn-icon" data-action="close-modal" aria-label="Close">${Icons.svg('x', 18)}</button>
          </div>
          <div class="coach-strip"><div class="t-small">${score.formulaText}</div></div>
          <div class="stack-sm">
            ${score.pillars.map((p) => `
              <div class="row-between" style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
                <div>
                  <div style="font-weight:700;font-size:13.5px;">${p.label} (${Math.round(p.weight * 100)}%)</div>
                  <div class="t-small">${p.raw}</div>
                </div>
                <span class="pill pill-accent tabular">${p.score}%</span>
              </div>
            `).join('')}
          </div>
          <button class="btn btn-primary btn-full" data-action="close-modal">Done</button>
        </div>
      `;
    }

    if (m.type === 'schedule') {
      const todayKey = Progress.toDateKey(new Date());
      const info = LifeScore.analyzeSchedule(state.schedule);
      return `
        <div class="stack">
          <div class="row-between">
            <div>
              <div class="t-eyebrow">Proposed Daily Template (Editable)</div>
              <h2 class="t-h2">Full Day Schedule</h2>
            </div>
            <button class="btn-icon" data-action="close-modal" aria-label="Close">${Icons.svg('x', 18)}</button>
          </div>
          ${info.warnings.map((w) => `<div style="padding:8px 10px;border-radius:10px;background:var(--warning-dim);color:var(--warning);font-size:12px;">${w}</div>`).join('')}
          <div class="stack-sm">
            ${info.sorted.map((b) => {
              const done = (b.doneDates || []).includes(todayKey);
              return `
                <div class="exercise-row" style="padding:9px 11px;">
                  <button style="width:22px;height:22px;border-radius:7px;background:${done ? 'var(--accent)' : 'var(--bg-card)'};border:1.5px solid var(--border-strong);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;flex-shrink:0;" data-action="toggle-schedule-done" data-id="${b.id}" aria-label="Toggle ${b.label}">
                    ${done ? Icons.svg('check', 13) : ''}
                  </button>
                  <div style="flex:1;min-width:0;">
                    <div style="font-size:13px;font-weight:650;">${b.label}</div>
                    <div class="t-small tabular">${LifeScore.fmtMin(b.startMin)} – ${LifeScore.fmtMin(b.endMin)} · ${b.category}</div>
                  </div>
                  <button class="btn-icon" style="width:28px;height:28px;min-height:28px;" data-action="delete-schedule-block" data-id="${b.id}" aria-label="Remove block">${Icons.svg('trash', 13)}</button>
                </div>
              `;
            }).join('')}
          </div>
          <div class="card stack-sm" style="background:var(--bg-secondary);">
            <div class="t-eyebrow">Add Custom Block</div>
            <input id="sch-label" class="input" type="text" placeholder="Block title (e.g. JEE Physics Revision)">
            <div class="grid-2">
              <div>
                <div class="t-small" style="margin-bottom:4px;">Start Time</div>
                <input id="sch-start" class="input" type="time" value="18:00" aria-label="Start time">
              </div>
              <div>
                <div class="t-small" style="margin-bottom:4px;">End Time</div>
                <input id="sch-end" class="input" type="time" value="19:00" aria-label="End time">
              </div>
            </div>
            <select id="sch-cat" class="input" aria-label="Category">
              <option value="JEE">JEE</option>
              <option value="DU SOL">DU SOL</option>
              <option value="Fitness">Fitness</option>
              <option value="Earning">Earning</option>
              <option value="Recovery">Recovery</option>
            </select>
            <div class="row" style="gap:8px;">
              <button class="btn btn-primary btn-sm" style="flex:1;" data-action="add-schedule-block">+ Add Block</button>
              <button class="btn btn-secondary btn-sm" data-action="reset-default-schedule">Reset 15 Blocks</button>
            </div>
          </div>
        </div>
      `;
    }

    if (m.type === 'study-session') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log ${ui.studyCourse} Study Session</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <input id="ss-subject" class="input" type="text" placeholder="Subject (e.g. Physics / CS Core)" value="${ui.studyCourse === 'JEE' ? 'Physics' : 'CS Core (Sem 1)'}">
          <input id="ss-mins" class="input" type="number" min="5" max="600" value="60" placeholder="Minutes">
          <input id="ss-notes" class="input" type="text" placeholder="Topics covered / key takeaway">
          <button class="btn btn-primary btn-full" data-action="save-study-session">Save Session</button>
        </div>
      `;
    }

    if (m.type === 'topic-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Add ${ui.studyCourse} Topic</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <input id="top-subj" class="input" type="text" placeholder="Subject" value="${ui.studyCourse === 'JEE' ? 'Physics' : 'CS Core (Sem 1)'}">
          <input id="top-title" class="input" type="text" placeholder="Topic name (e.g. Rotational Motion)">
          <button class="btn btn-primary btn-full" data-action="save-topic">Add Topic</button>
        </div>
      `;
    }

    if (m.type === 'pyq-log') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log PYQ / Practice</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <div class="grid-2">
            <div class="stack-sm"><label class="t-eyebrow" for="pyq-att">Attempted</label><input id="pyq-att" class="input" type="number" min="1" value="20"></div>
            <div class="stack-sm"><label class="t-eyebrow" for="pyq-cor">Correct</label><input id="pyq-cor" class="input" type="number" min="0" value="15"></div>
          </div>
          <button class="btn btn-primary btn-full" data-action="save-pyq" data-id="${m.topicId}">Save Accuracy</button>
        </div>
      `;
    }

    if (m.type === 'mock-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log ${ui.studyCourse} Mock Test</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <input id="mk-title" class="input" type="text" placeholder="Mock name (e.g. Full Test 01)">
          <div class="grid-3">
            <input id="mk-score" class="input" type="number" placeholder="Score" value="160">
            <input id="mk-max" class="input" type="number" placeholder="Max" value="300">
            <input id="mk-acc" class="input" type="number" placeholder="Acc %" value="78">
          </div>
          <button class="btn btn-primary btn-full" data-action="save-mock">Save Mock Result</button>
        </div>
      `;
    }

    if (m.type === 'notice-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Add Official Date / Syllabus</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <div class="t-small">Source citation is required so unverified exam dates never enter your tracker.</div>
          <input id="nt-title" class="input" type="text" placeholder="Title (e.g. JEE Main Session 1 / DU SOL Sem 1 Datesheet)">
          <input id="nt-date" class="input" type="text" placeholder="Official Exam Date (e.g. Jan 2027 — from official notice)">
          <input id="nt-source" class="input" type="text" placeholder="Source URL or Notice Reference (required)">
          <div class="grid-2">
            <input id="nt-pub" class="input" type="text" placeholder="Publication Date">
            <input id="nt-ver" class="input" type="text" placeholder="Version (e.g. 1.0)" value="1.0">
          </div>
          <button class="btn btn-primary btn-full" data-action="save-notice">Save Verified Notice</button>
        </div>
      `;
    }

    if (m.type === 'money-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log ${m.moneyType === 'income' ? 'Income' : 'Expense'}</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <input id="mn-amount" class="input" type="number" min="1" placeholder="Amount (₹)">
          <input id="mn-label" class="input" type="text" placeholder="Description (e.g. AI Automation Client / Gym Nutrition)">
          <button class="btn btn-primary btn-full" data-action="save-money" data-type="${m.moneyType}">Save Entry</button>
        </div>
      `;
    }

    if (m.type === 'project-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">New Earning Project</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <input id="pr-title" class="input" type="text" placeholder="Project or Skill Track">
          <input id="pr-cat" class="input" type="text" placeholder="Category (AI Automation / Freelancing / Lead Gen)" value="AI Automation">
          <input id="pr-total" class="input" type="number" min="1" value="5" placeholder="Total Deliverables">
          <button class="btn btn-primary btn-full" data-action="save-project">Create Project</button>
        </div>
      `;
    }

    if (m.type === 'recovery-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log Today’s Recovery</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <div class="grid-2">
            <div class="stack-sm"><label class="t-eyebrow" for="rc-sleep">Sleep (hrs)</label><input id="rc-sleep" class="input" type="number" step="0.5" value="7.5"></div>
            <div class="stack-sm"><label class="t-eyebrow" for="rc-nap">Nap (min)</label><input id="rc-nap" class="input" type="number" value="0"></div>
            <div class="stack-sm"><label class="t-eyebrow" for="rc-energy">Energy (1–5)</label><input id="rc-energy" class="input" type="number" min="1" max="5" value="4"></div>
            <div class="stack-sm"><label class="t-eyebrow" for="rc-sore">Soreness (1–5)</label><input id="rc-sore" class="input" type="number" min="1" max="5" value="2"></div>
          </div>
          <div class="stack-sm">
            <label class="t-eyebrow" for="rc-exc">Day Exception (Protected in Life Score)</label>
            <select id="rc-exc" class="input">
              ${PersonalOSData.EXCEPTIONS.map((e) => `<option value="${e.id}">${e.label}</option>`).join('')}
            </select>
          </div>
          <button class="btn btn-primary btn-full" data-action="save-recovery">Save Recovery</button>
        </div>
      `;
    }

    if (m.type === 'private-habit-add') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log Private Reflection</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <div class="t-small">Stored locally on this device only. Focus on trigger context + one practical adjustment.</div>
          <input id="ph-habit" class="input" type="text" placeholder="Habit / Focus area (e.g. Late-night phone scroll)">
          <input id="ph-context" class="input" type="text" placeholder="Trigger context (tired, bored, alone, stressed)">
          <input id="ph-adj" class="input" type="text" placeholder="One concrete adjustment for next time">
          <button class="btn btn-primary btn-full" data-action="save-private-habit">Save Locally</button>
        </div>
      `;
    }

    if (m.type === 'pin-setup') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Optional Private PIN</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <div class="t-small">Protects only the Sensitive Habit Reflections section. Stored as a local SHA-256 hash.</div>
          <input id="pin-new-input" class="input" type="password" inputmode="numeric" maxlength="4" placeholder="Enter 4-digit PIN">
          <div class="row" style="gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" data-action="save-private-pin">Save 4-Digit PIN</button>
            ${state.privatePinHash ? '<button class="btn btn-danger btn-sm" data-action="remove-private-pin">Disable PIN</button>' : ''}
          </div>
        </div>
      `;
    }

    if (m.type === 'onboarding') {
      return `
        <div class="stack">
          <div class="row-between">
            <span class="pill pill-accent">MOTO G84 PHONE SETUP</span>
            <button class="btn-icon" data-action="complete-onboarding" aria-label="Close setup">${Icons.svg('x', 18)}</button>
          </div>
          <h2 class="t-display" style="font-size:23px;">Setup APEX on your phone.</h2>
          <p class="t-muted" style="margin:0;">Grant these optional on-device permissions once so daily schedule alerts, offline voice, and GPS running work smoothly.</p>

          <div class="stack-sm">
            <div class="card row-between" style="padding:12px;background:var(--bg-secondary);box-shadow:none;">
              <div><div style="font-weight:700;font-size:13.5px;">1. Daily Schedule & Rest Alerts</div><div class="t-small">4:15 AM–9:15 PM (Quiet Hours respected)</div></div>
              <button class="btn btn-primary btn-sm" data-action="sync-android-notifications">Enable</button>
            </div>
            <div class="card row-between" style="padding:12px;background:var(--bg-secondary);box-shadow:none;">
              <div><div style="font-weight:700;font-size:13.5px;">2. Offline Voice Microphone</div><div class="t-small">Foreground-only · Zero hidden mic · Zero TTS</div></div>
              <button class="btn btn-secondary btn-sm" data-action="setup-request-mic">Allow</button>
            </div>
            <div class="card row-between" style="padding:12px;background:var(--bg-secondary);box-shadow:none;">
              <div><div style="font-weight:700;font-size:13.5px;">3. Auto Step Counter & GPS</div><div class="t-small">Moto G84 hardware steps + offline run</div></div>
              <button class="btn btn-secondary btn-sm" data-action="setup-request-gps">Allow</button>
            </div>
            <div class="card row-between" style="padding:12px;background:var(--bg-secondary);box-shadow:none;">
              <div style="padding-right:8px;"><div style="font-weight:700;font-size:13.5px;">4. Weeks 1–2 Beginner Gym Ramp</div><div class="t-small">Trims 3-set lifts to 2 sets initially</div></div>
              <button class="switch ${state.prefs.reducedVolume ? 'on' : ''}" data-action="toggle-reduced-volume" role="switch" aria-checked="${state.prefs.reducedVolume}" aria-label="Toggle reduced volume"></button>
            </div>
          </div>

          <button class="btn btn-primary btn-full" data-action="complete-onboarding">Enter Mission Control</button>
        </div>
      `;
    }

    if (m.type === 'edit-plan-exercise') {
      const day = state.program.find((d) => d.dayIndex === m.dayIndex);
      const item = day.exercises[m.idx];
      const ex = getExerciseById(item.exerciseId);
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Customize Exercise</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <select id="plan-swap-select" class="input">${EXERCISES.map((e) => `<option value="${e.id}" ${e.id === ex.id ? 'selected' : ''}>${e.name} (${e.category})</option>`).join('')}</select>
          <div class="grid-2">
            <input id="plan-sets-input" class="input" type="number" min="1" max="8" value="${item.sets}">
            <input id="plan-reps-input" class="input" type="text" value="${item.repTarget}">
          </div>
          <input id="plan-rest-input" class="input" type="number" min="30" max="240" step="15" value="${item.restSeconds}">
          <div class="row" style="gap:10px;">
            <button class="btn btn-danger" data-action="remove-plan-exercise" data-day="${m.dayIndex}" data-idx="${m.idx}">Remove</button>
            <button class="btn btn-primary" style="flex:1;" data-action="save-plan-exercise" data-day="${m.dayIndex}" data-idx="${m.idx}">Save</button>
          </div>
        </div>
      `;
    }

    if (m.type === 'add-plan-exercise') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Add Exercise</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <select id="add-ex-select" class="input">${EXERCISES.map((e) => `<option value="${e.id}">${e.name} (${e.category})</option>`).join('')}</select>
          <div class="grid-2">
            <input id="add-sets-input" class="input" type="number" min="1" max="6" value="3">
            <input id="add-reps-input" class="input" type="text" value="8–12">
          </div>
          <button class="btn btn-primary btn-full" data-action="confirm-add-plan-exercise" data-day="${m.dayIndex}">Add to Workout</button>
        </div>
      `;
    }

    if (m.type === 'body-entry') {
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Log Body Measurements</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <div class="grid-2">
            <input id="body-wt" class="input" type="number" step="0.1" placeholder="Weight (kg)">
            <input id="body-waist" class="input" type="number" step="0.5" placeholder="Waist (cm)">
            <input id="body-chest" class="input" type="number" step="0.5" placeholder="Chest (cm)">
            <input id="body-arm" class="input" type="number" step="0.5" placeholder="Arm (cm)">
          </div>
          <input id="body-thigh" class="input" type="number" step="0.5" placeholder="Thigh (cm)">
          <button class="btn btn-primary btn-full" data-action="save-body-entry">Save Entry Offline</button>
        </div>
      `;
    }

    if (m.type === 'profile-edit') {
      const p = state.profile;
      return `
        <div class="stack">
          <div class="row-between"><h2 class="t-h2">Edit Profile</h2><button class="btn-icon" data-action="close-modal">${Icons.svg('x', 18)}</button></div>
          <input id="prof-name" class="input" type="text" value="${p.name}">
          <div class="grid-2">
            <input id="prof-height" class="input" type="number" value="${p.heightCm}">
            <input id="prof-weight" class="input" type="number" step="0.5" value="${p.weightKg}">
          </div>
          <input id="prof-goal" class="input" type="text" value="${p.goal}">
          <button class="btn btn-primary btn-full" data-action="save-profile-edit">Save Profile</button>
        </div>
      `;
    }

    if (m.type === 'confirm-dialog') {
      return `
        <div class="stack">
          <h2 class="t-h2">${m.title}</h2>
          <p class="t-muted" style="margin:0;">${m.message}</p>
          <div class="row" style="gap:10px;">
            <button class="btn btn-secondary" style="flex:1;" data-action="close-modal">Cancel</button>
            <button class="btn ${m.danger ? 'btn-danger' : 'btn-primary'}" style="flex:1;" data-action="${m.confirmAction}">${m.confirmLabel}</button>
          </div>
        </div>
      `;
    }
    return '';
  }

  function bindSwipeGesture() {
    const track = document.getElementById('swipe-finish-track');
    const knob = document.getElementById('swipe-finish-knob');
    const fill = document.getElementById('swipe-finish-fill');
    if (!track || !knob || !fill) return;
    let dragging = false, startX = 0, maxTravel = 1;
    knob.addEventListener('pointerdown', (e) => {
      knob.setPointerCapture(e.pointerId);
      dragging = true; startX = e.clientX;
      maxTravel = Math.max(1, track.clientWidth - knob.clientWidth - 10);
    });
    knob.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = Math.max(0, Math.min(maxTravel, e.clientX - startX));
      const pct = dx / maxTravel;
      knob.style.transform = `translateX(${dx}px)`;
      fill.style.width = `${Math.round(pct * 100)}%`;
      if (pct >= 0.88) { dragging = false; finishCurrentSet(); }
    });
    const reset = () => { if (!dragging) return; dragging = false; knob.style.transform = 'translateX(0px)'; fill.style.width = '0%'; };
    knob.addEventListener('pointerup', reset);
    knob.addEventListener('pointercancel', reset);
  }


  // ---- NATIVE APP BLOCKER (STUDY & WORKOUT SHIELD) ----
  function ensureAppBlockerState() {
    if (!state.appBlocker) {
      state.appBlocker = {
        autoDuringStudy: true,
        autoDuringWorkout: true,
        blockedPackages: [
          'com.instagram.android', 'com.google.android.youtube', 'com.snapchat.android',
          'com.twitter.android', 'com.reddit.frontpage', 'com.facebook.katana',
          'com.pubg.imobile', 'com.dts.freefiremax'
        ],
        active: false, reason: '', endTimeMs: 0, nativeEnabled: false
      };
    }
    return state.appBlocker;
  }

  async function refreshNativeBlockerStatus() {
    const ab = ensureAppBlockerState();
    const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
    if (!np || !np.getBlockerStatus) return;
    try {
      const st = await np.getBlockerStatus();
      ab.nativeEnabled = !!st.enabled;
      ab.active = !!st.active;
      ab.reason = st.reason || '';
      ab.endTimeMs = Number(st.endTimeMs) || 0;
      await Storage.saveMeta('appBlocker', ab);
    } catch (_) {}
  }

  async function syncAppBlocker(active, reason, durationMinutes) {
    const ab = ensureAppBlockerState();
    ab.active = !!active;
    ab.reason = active ? (reason || 'Study / Workout Block') : '';
    ab.endTimeMs = active && durationMinutes > 0 ? (Date.now() + durationMinutes * 60000) : 0;
    const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
    if (np && np.setAppBlocking) {
      try {
        const res = await np.setAppBlocking({
          active: ab.active,
          reason: ab.reason,
          durationMinutes: durationMinutes || 0,
          blockedPackages: ab.blockedPackages || []
        });
        ab.nativeEnabled = !!res.enabled;
      } catch (_) {}
    }
    await Storage.saveMeta('appBlocker', ab);
  }

  // ---- WORKOUT SESSION LIFECYCLE ----
  function startWorkoutSession(dayIndex) {
    const dayPlan = state.program.find((d) => d.dayIndex === dayIndex);
    if (!dayPlan || !dayPlan.exercises.length) { showToast('No exercises scheduled for this day'); return; }
    const planExercises = dayPlan.exercises.map((item) => ({
      exerciseId: item.exerciseId, sets: item.sets,
      effectiveSets: getEffectiveSets(item.sets, state.prefs.reducedVolume),
      repTarget: item.repTarget, restSeconds: item.restSeconds
    }));
    const firstEx = getExerciseById(planExercises[0].exerciseId);
    const saved = state.exerciseSettings[firstEx.id];
    const startWeight = saved && saved.lastWeightKg !== undefined ? saved.lastWeightKg : firstEx.defaultWeightKg;
    clearSessionTimers();
    ui.session = {
      id: 'wk_' + Date.now(), dayIndex, dayTitle: `${dayPlan.dayName} — ${dayPlan.title}`,
      startedAt: Date.now(), planExercises, loggedExercises: [], exerciseIdx: 0, setNumber: 1,
      phase: 'ready', currentWeightKg: startWeight, appliedSuggestedWeight: null,
      selectedEffort: null, verifiedReps: null, motionEnabled: false, motionCycles: 0,
      prepRemaining: 3, setStartTime: null, restTotalSec: 90, restEndTime: null, newPRs: []
    };
    Tracking.vibrate(15, state.prefs.haptics);
    const ab = ensureAppBlockerState();
    if (ab.autoDuringWorkout) { syncAppBlocker(true, 'Workout Block', 90); }
    render();
  }

  function startSetPrep() {
    if (!ui.session) return;
    clearSessionTimers();
    ui.session.phase = 'prep';
    ui.session.prepRemaining = 3;
    Tracking.playTone('tick', state.prefs.sound);
    render();
    activeTimers.prepInterval = setInterval(() => {
      if (!ui.session || ui.session.phase !== 'prep') return clearSessionTimers();
      ui.session.prepRemaining -= 1;
      if (ui.session.prepRemaining <= 0) {
        clearInterval(activeTimers.prepInterval); activeTimers.prepInterval = null;
        beginPerformingSet();
      } else { Tracking.playTone('tick', state.prefs.sound); render(); }
    }, 850);
  }

  function beginPerformingSet() {
    if (!ui.session) return;
    ui.session.phase = 'performing';
    ui.session.setStartTime = Date.now();
    ui.session.motionCycles = 0;
    Tracking.playTone('start', state.prefs.sound);
    if (ui.session.motionEnabled) {
      activeTimers.motionMonitor = Tracking.createMotionMonitor((count) => {
        if (!ui.session) return;
        ui.session.motionCycles = count;
        const el = document.getElementById('live-motion-count');
        if (el) el.textContent = String(count);
      });
      activeTimers.motionMonitor.start();
    }
    render();
    const item = ui.session.planExercises[ui.session.exerciseIdx];
    const ex = getExerciseById(item.exerciseId);
    const cad = ex.cadence || { eccentric: 2.5, pause: 0.5, concentric: 1.5 };
    const cycleMs = ((cad.eccentric || 2.5) + (cad.pause || 0.5) + (cad.concentric || 1.5)) * 1000;
    activeTimers.performInterval = setInterval(() => {
      if (!ui.session || ui.session.phase !== 'performing') return;
      const elapsedMs = Date.now() - ui.session.setStartTime;
      const timerEl = document.getElementById('live-set-timer');
      if (timerEl) timerEl.textContent = `${Math.floor(elapsedMs / 1000)}s`;
      const inCycle = elapsedMs % cycleMs;
      const fillEl = document.getElementById('live-cadence-fill');
      if (fillEl) fillEl.style.width = `${Math.min(100, Math.round((inCycle / cycleMs) * 100))}%`;
      const cueEl = document.getElementById('live-cadence-cue');
      if (cueEl) {
        if (ex.isTimed) cueEl.textContent = 'STEADY BRACE · BREATHE CALMLY';
        else if (inCycle > (cad.eccentric + cad.pause) * 1000) cueEl.textContent = 'SMOOTH DRIVE UP';
        else if (inCycle > cad.eccentric * 1000) cueEl.textContent = 'BRIEF PAUSE';
        else cueEl.textContent = 'CONTROLLED LOWER';
      }
    }, 120);
  }

  function finishCurrentSet() {
    if (!ui.session) return;
    clearSessionTimers();
    ui.session.phase = 'feedback';
    ui.session.selectedEffort = null;
    ui.session.verifiedReps = null;
    ui.session.appliedSuggestedWeight = null;
    Tracking.playTone('complete', state.prefs.sound);
    render();
  }

  async function confirmFeedbackAndAdvance() {
    if (!ui.session || !ui.session.selectedEffort) return;
    const s = ui.session;
    const item = s.planExercises[s.exerciseIdx];
    const ex = getExerciseById(item.exerciseId);
    let exLog = s.loggedExercises.find((e) => e.exerciseId === item.exerciseId);
    if (!exLog) { exLog = { exerciseId: item.exerciseId, sets: [] }; s.loggedExercises.push(exLog); }
    exLog.sets.push({
      setNumber: s.setNumber, weightKg: s.currentWeightKg, plannedRepTarget: item.repTarget,
      verifiedReps: s.verifiedReps || null, effort: s.selectedEffort, restPlannedSec: item.restSeconds,
      completedAt: new Date().toISOString()
    });
    const nextWeight = s.appliedSuggestedWeight !== null ? s.appliedSuggestedWeight : s.currentWeightKg;
    state.exerciseSettings[ex.id] = { lastWeightKg: nextWeight, lastEffort: s.selectedEffort, lastDate: new Date().toISOString() };
    await Storage.saveExerciseSetting(ex.id, state.exerciseSettings[ex.id]);
    if (s.setNumber < item.effectiveSets) {
      s.setNumber += 1; s.currentWeightKg = nextWeight; startRestTimer(item.restSeconds);
    } else if (s.exerciseIdx < s.planExercises.length - 1) {
      s.exerciseIdx += 1; s.setNumber = 1;
      const nextEx = getExerciseById(s.planExercises[s.exerciseIdx].exerciseId);
      const savedNext = state.exerciseSettings[nextEx.id];
      s.currentWeightKg = savedNext && savedNext.lastWeightKg !== undefined ? savedNext.lastWeightKg : nextEx.defaultWeightKg;
      startRestTimer(item.restSeconds);
    } else { await completeWorkoutSession(); }
  }

  function startRestTimer(seconds) {
    if (!ui.session) return;
    clearSessionTimers();
    ui.session.phase = 'rest';
    ui.session.restTotalSec = seconds;
    ui.session.restEndTime = Date.now() + seconds * 1000;
    const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) {
      LN.schedule({ notifications: [{ id: 9955, channelId: 'apex_reminders', title: 'APEX · Rest Complete', body: 'Time for your next set!', schedule: { at: new Date(ui.session.restEndTime) } }] }).catch(() => {});
    }
    render();
    const circ = 2 * Math.PI * 98;
    activeTimers.restInterval = setInterval(() => {
      if (!ui.session || ui.session.phase !== 'rest') return clearSessionTimers();
      const remSec = Math.max(0, Math.ceil((ui.session.restEndTime - Date.now()) / 1000));
      const dEl = document.getElementById('live-rest-digits');
      if (dEl) dEl.textContent = `${Math.floor(remSec / 60)}:${String(remSec % 60).padStart(2, '0')}`;
      const aEl = document.getElementById('live-rest-arc');
      if (aEl) aEl.setAttribute('stroke-dashoffset', (circ * (1 - Math.min(1, remSec / Math.max(1, ui.session.restTotalSec)))).toFixed(1));
      if (remSec <= 0) {
        clearSessionTimers();
        Tracking.playTone('restDone', state.prefs.sound);
        ui.session.phase = 'ready';
        render();
      }
    }, 250);
  }

  async function completeWorkoutSession() {
    const _ab = ensureAppBlockerState();
    if (_ab.active && /workout/i.test(_ab.reason || '')) { await syncAppBlocker(false, '', 0); }
    clearSessionTimers();
    const s = ui.session;
    const durationSec = Math.max(10, Math.round((Date.now() - s.startedAt) / 1000));
    const workoutRecord = { id: s.id, date: new Date().toISOString(), dayIndex: s.dayIndex, dayTitle: s.dayTitle, durationSec, status: 'Completed', source_type: 'manual', exercises: s.loggedExercises };
    const { newPRs, updatedPRs } = Progress.detectNewPRs(workoutRecord, state.personalRecords);
    state.workouts.unshift(workoutRecord);
    state.personalRecords = updatedPRs;
    await Storage.saveWorkout(workoutRecord);
    for (const pr of newPRs) await Storage.savePersonalRecord(pr.exerciseId, pr);
    s.completedDurationSec = durationSec; s.newPRs = newPRs; s.phase = 'complete';
    Tracking.playTone('complete', state.prefs.sound);
    render();
  }

  // ---- RUNNING TRACKER ----
  function haversineKm(a, b) {
    const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function stopRunWatchers() {
    if (activeTimers.runInterval) { clearInterval(activeTimers.runInterval); activeTimers.runInterval = null; }
    if (activeTimers.geoWatchId !== null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(activeTimers.geoWatchId); } catch (_) {}
      activeTimers.geoWatchId = null;
    }
  }

  function startRunTicker() {
    stopRunWatchers();
    activeTimers.runInterval = setInterval(() => {
      if (!ui.run || ui.run.status !== 'running') return;
      ui.run.elapsedSec += 1;
      const tEl = document.getElementById('live-run-time');
      if (tEl) tEl.textContent = `${String(Math.floor(ui.run.elapsedSec / 60)).padStart(2, '0')}:${String(ui.run.elapsedSec % 60).padStart(2, '0')}`;
    }, 1000);
    if (ui.run.mode === 'outdoor' && navigator.geolocation) {
      ui.run.gpsStatus = 'Acquiring GPS signal...';
      try {
        activeTimers.geoWatchId = navigator.geolocation.watchPosition(
          (pos) => {
            if (!ui.run || ui.run.status !== 'running') return;
            const pt = { lat: pos.coords.latitude, lng: pos.coords.longitude, ts: Date.now() };
            ui.run.gpsStatus = `GPS active (±${Math.round(pos.coords.accuracy || 10)}m)`;
            if (ui.run.points.length > 0) {
              const delta = haversineKm(ui.run.points[ui.run.points.length - 1], pt);
              if (delta > 0.004 && delta < 0.25) { ui.run.distanceKm += delta; ui.run.points.push(pt); render(); }
            } else { ui.run.points.push(pt); render(); }
          },
          () => { if (ui.run) { ui.run.gpsStatus = 'GPS unavailable — switch to Indoor/Treadmill'; render(); } },
          { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
        );
      } catch (_) {}
    }
  }

  function startWellnessTicker() {
    clearWellnessTimer();
    activeTimers.wellnessInterval = setInterval(() => {
      if (!ui.wellness || !ui.wellness.running) return;
      ui.wellness.remainingSec -= 1;
      const routine = window.APEX.WELLNESS_ROUTINES.find((r) => r.id === ui.wellness.activeRoutineId);
      const step = routine.steps[ui.wellness.stepIdx];
      if (ui.wellness.remainingSec <= 0) {
        Tracking.playTone('restDone', state.prefs.sound);
        if (ui.wellness.stepIdx < routine.steps.length - 1) {
          ui.wellness.stepIdx += 1; ui.wellness.remainingSec = routine.steps[ui.wellness.stepIdx].durationSec; render();
        } else {
          ui.wellness.running = false; clearWellnessTimer(); showToast(`${routine.title} complete`);
          ui.wellness.activeRoutineId = null; render();
        }
        return;
      }
      const digits = document.getElementById('wellness-timer-digits');
      if (digits) digits.textContent = `${Math.floor(ui.wellness.remainingSec / 60)}:${String(ui.wellness.remainingSec % 60).padStart(2, '0')}`;
      if (routine.isBreathingPacer) {
        const cyc = (step.durationSec - ui.wellness.remainingSec) % 10;
        const cue = document.getElementById('wellness-breath-cue');
        const orb = document.getElementById('wellness-orb-el');
        if (cue) cue.textContent = cyc < 4 ? 'Inhale gently (4s)' : 'Exhale softly (6s)';
        if (orb) orb.style.transform = cyc < 4 ? 'scale(1.12)' : 'scale(0.88)';
      }
    }, 1000);
  }

  // ---- VOICE ASR CAPTURE (Foreground Only, Zero TTS) ----
  function startVoiceCapture() {
    stopVoiceCapture();
    ui.voice.status = 'recording';
    ui.voice.sessionElapsedSec = 0;
    ui.voice.continuousPaused = false;
    ui.voice.vadLevel = 0;

    // 1. Prefer real Native Android Offline SpeechRecognizer inside APK (zero WebView crash!)
    const nativePlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
    if (nativePlugin) {
      nativePlugin.startListening({ lang: 'en-IN' }).catch((err) => {
        stopVoiceCapture();
        ui.voice.lastResponseText = (err && err.message) || 'Allow Microphone permission in Android Settings for offline voice.';
        render();
      });
      render();
      return;
    }
    // Start real live RMS Mic VAD (never faked)
    AIVoice.startLiveMicVAD(
      (pct) => {
        if (!ui.voice || ui.voice.status !== 'recording') return;
        ui.voice.vadLevel = pct;
        const bar = document.getElementById('live-vad-bar');
        const txt = document.getElementById('live-vad-pct');
        if (bar) bar.style.width = `${pct}%`;
        if (txt) txt.textContent = `${pct}%`;
      },
      () => {
        if (ui.voice && ui.voice.status === 'recording' && ui.voice.mode === 'tap') {
          stopVoiceCapture();
          render();
        }
      },
      1400
    ).then((handle) => { activeTimers.vadHandle = handle; }).catch(() => {});
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = 'en-IN';
        rec.continuous = ui.voice.mode === 'continuous';
        rec.interimResults = false;
        rec.onresult = (ev) => {
          const text = Array.from(ev.results).map((r) => r[0].transcript).join(' ').trim();
          ui.voice.transcript = text;
          if (ui.voice.mode === 'tap') stopVoiceCapture();
          render();
        };
        rec.onerror = () => {
          stopVoiceCapture();
          ui.voice.lastResponseText = 'Browser mic/ASR unavailable here. Type your Hinglish/English command directly in the Transcript Review box (100% offline).';
          render();
        };
        rec.start();
        activeTimers.speechRec = rec;
      } catch (_) {}
    } else {
      ui.voice.lastResponseText = 'Offline ASR model not attached in browser preview — type your command in Transcript Review below. On Moto G84 Android APK, whisper.cpp / sherpa-onnx handles local speech.';
    }
    activeTimers.voiceInterval = setInterval(() => {
      if (ui.voice.status !== 'recording') return;
      ui.voice.sessionElapsedSec += 1;
      if (ui.voice.sessionElapsedSec >= 180) {
        stopVoiceCapture();
        showToast('Continuous session auto-stopped (inactivity timeout)');
        render();
      }
    }, 1000);
    render();
  }

  // ---- GLOBAL CLICK DELEGATION ----
  document.addEventListener('click', async (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    const todayKey = Progress.toDateKey(new Date());

    if (action === 'modal-backdrop') {
      if (e.target === target) { clearWellnessTimer(); stopVoiceCapture(); ui.modal = null; render(); }
      return;
    }
    if (action === 'close-modal') { clearWellnessTimer(); stopVoiceCapture(); ui.modal = null; render(); return; }
    if (action === 'nav') { ui.tab = target.dataset.tab; window.scrollTo({ top: 0, behavior: 'instant' }); render(); return; }
    if (action === 'toggle-demo-mode') { ui.demoMode = ui.demoMode === 'svg' ? 'video' : 'svg'; render(); return; }
    if (action === 'trigger-custom-video') { const inp = document.getElementById('custom-video-input'); if (inp) inp.click(); return; }

    // Mission Control & Schedule
    if (action === 'open-lifescore-modal') { ui.modal = { type: 'lifescore' }; render(); return; }
    if (action === 'open-schedule-modal') { ui.modal = { type: 'schedule' }; render(); return; }
    if (action === 'toggle-schedule-done') {
      const b = state.schedule.find((x) => x.id === target.dataset.id);
      if (b) {
        b.doneDates = b.doneDates || [];
        if (b.doneDates.includes(todayKey)) b.doneDates = b.doneDates.filter((d) => d !== todayKey);
        else b.doneDates.push(todayKey);
        await Storage.putRecord('schedule', b);
        render();
      }
      return;
    }
    if (action === 'reset-default-schedule') {
      const defaults = JSON.parse(JSON.stringify(window.APEX.PersonalOSData.PROPOSED_SCHEDULE));
      state.schedule = defaults;
      for (const b of defaults) { await Storage.putRecord('schedule', b); }
      await Storage.saveMeta('v42ScheduleSeeded', true);
      showToast('Full 15-block schedule (4:15 AM – 9:15 PM) restored!');
      render();
      return;
    }
    if (action === 'delete-schedule-block') {
      state.schedule = state.schedule.filter((x) => x.id !== target.dataset.id);
      await Storage.deleteRecord('schedule', target.dataset.id);
      render();
      return;
    }
    if (action === 'add-schedule-block') {
      const lbl = (document.getElementById('sch-label').value || '').trim();
      const [sh, sm] = (document.getElementById('sch-start').value || '18:00').split(':').map(Number);
      const [eh, em] = (document.getElementById('sch-end').value || '19:00').split(':').map(Number);
      if (!lbl) { showToast('Enter a block title'); return; }
      const nb = { id: 'sch_' + Date.now(), startMin: sh * 60 + sm, endMin: eh * 60 + em, label: lbl, category: document.getElementById('sch-cat').value, status: 'USER_CONFIRMED', doneDates: [] };
      state.schedule.push(nb);
      state.schedule.sort((a, b) => a.startMin - b.startMin);
      await Storage.putRecord('schedule', nb);
      showToast('Schedule block added');
      render();
      return;
    }

    // Study Actions
    if (action === 'set-study-course') { ui.studyCourse = target.dataset.course; render(); return; }
    if (action === 'study-timer-toggle') {
      ui.studyTimer.running = !ui.studyTimer.running;
      if (ui.studyTimer.running) {
        if (activeTimers.studyInterval) clearInterval(activeTimers.studyInterval);
        activeTimers.studyInterval = setInterval(() => {
          if (!ui.studyTimer.running) return;
          ui.studyTimer.elapsedSec += 1;
          const el = document.getElementById('live-study-timer');
          if (el) el.textContent = `${String(Math.floor(ui.studyTimer.elapsedSec / 60)).padStart(2, '0')}:${String(ui.studyTimer.elapsedSec % 60).padStart(2, '0')}`;
        }, 1000);
      } else if (activeTimers.studyInterval) { clearInterval(activeTimers.studyInterval); activeTimers.studyInterval = null; }
      render();
      return;
    }
    if (action === 'study-timer-save') {
      const mins = Math.max(1, Math.round(ui.studyTimer.elapsedSec / 60));
      ui.studyTimer = { running: false, elapsedSec: 0 };
      if (activeTimers.studyInterval) { clearInterval(activeTimers.studyInterval); activeTimers.studyInterval = null; }
      const rec = { id: 'st_' + Date.now(), date: new Date().toISOString(), course: ui.studyCourse, subject: ui.studyCourse === 'JEE' ? 'General JEE' : 'DU SOL Core', minutes: mins, notes: 'Live timer session', source_type: 'manual' };
      state.studySessions.unshift(rec);
      await Storage.putRecord('studySessions', rec);
      showToast(`Saved ${mins} min ${ui.studyCourse} study`);
      render();
      return;
    }
    if (action === 'open-study-session-modal') { ui.modal = { type: 'study-session' }; render(); return; }
    if (action === 'save-study-session') {
      const rec = { id: 'st_' + Date.now(), date: new Date().toISOString(), course: ui.studyCourse, subject: document.getElementById('ss-subject').value.trim() || 'General', minutes: Math.max(1, Number(document.getElementById('ss-mins').value) || 30), notes: document.getElementById('ss-notes').value.trim(), source_type: 'manual' };
      state.studySessions.unshift(rec);
      await Storage.putRecord('studySessions', rec);
      ui.modal = null; showToast('Study session logged'); render(); return;
    }
    if (action === 'open-topic-modal') { ui.modal = { type: 'topic-add' }; render(); return; }
    if (action === 'save-topic') {
      const title = document.getElementById('top-title').value.trim();
      if (!title) { showToast('Enter a topic name'); return; }
      const t = { id: 'top_' + Date.now(), course: ui.studyCourse, subject: document.getElementById('top-subj').value.trim() || 'Core', title, status: 'in_progress', pyqAttempted: 0, pyqCorrect: 0, weak: false, source_type: 'manual' };
      state.studyTopics.push(t);
      await Storage.putRecord('studyTopics', t);
      ui.modal = null; showToast('Topic added'); render(); return;
    }
    if (action === 'toggle-topic-weak') {
      const t = state.studyTopics.find((x) => x.id === target.dataset.id);
      if (t) { t.weak = !t.weak; await Storage.putRecord('studyTopics', t); render(); }
      return;
    }
    if (action === 'open-pyq-modal') { ui.modal = { type: 'pyq-log', topicId: target.dataset.id }; render(); return; }
    if (action === 'save-pyq') {
      const t = state.studyTopics.find((x) => x.id === target.dataset.id);
      if (t) {
        const att = Math.max(1, Number(document.getElementById('pyq-att').value) || 0);
        const cor = Math.max(0, Math.min(att, Number(document.getElementById('pyq-cor').value) || 0));
        t.pyqAttempted += att; t.pyqCorrect += cor;
        await Storage.putRecord('studyTopics', t);
      }
      ui.modal = null; showToast('PYQ accuracy updated'); render(); return;
    }
    if (action === 'open-mock-modal') { ui.modal = { type: 'mock-add' }; render(); return; }
    if (action === 'save-mock') {
      const rec = { id: 'mk_' + Date.now(), date: new Date().toISOString(), course: ui.studyCourse, title: document.getElementById('mk-title').value.trim() || 'Mock Test', score: Number(document.getElementById('mk-score').value) || 0, maxScore: Number(document.getElementById('mk-max').value) || 300, accuracyPct: Number(document.getElementById('mk-acc').value) || 0, source_type: 'manual' };
      state.mockTests.unshift(rec);
      await Storage.putRecord('mockTests', rec);
      ui.modal = null; showToast('Mock test recorded'); render(); return;
    }
    if (action === 'open-notice-modal') { ui.modal = { type: 'notice-add' }; render(); return; }
    if (action === 'save-notice') {
      const title = document.getElementById('nt-title').value.trim();
      const sourceRef = document.getElementById('nt-source').value.trim();
      if (!title || !sourceRef) { showToast('Title & official source reference are required'); return; }
      state.officialNotices = state.officialNotices || [];
      state.officialNotices.unshift({ id: 'nt_' + Date.now(), course: ui.studyCourse, title, examDate: document.getElementById('nt-date').value.trim(), sourceRef, pubDate: document.getElementById('nt-pub').value.trim() || todayKey, version: document.getElementById('nt-ver').value.trim() || '1.0', source_type: 'imported' });
      await Storage.saveMeta('officialNotices', state.officialNotices);
      ui.modal = null; showToast('Verified official notice saved'); render(); return;
    }

    // Growth, Earning, Recovery, Private Habits & Focus
    if (action === 'set-growth-tab') { ui.growthTab = target.dataset.sub; render(); return; }
    if (action === 'open-money-modal') { ui.modal = { type: 'money-add', moneyType: target.dataset.type }; render(); return; }
    if (action === 'save-money') {
      const amt = Number(document.getElementById('mn-amount').value);
      if (!amt || amt <= 0) { showToast('Enter a valid amount'); return; }
      const rec = { id: 'mn_' + Date.now(), date: new Date().toISOString(), type: target.dataset.type, amount: amt, label: document.getElementById('mn-label').value.trim() || target.dataset.type, source_type: 'manual' };
      state.moneyEntries.unshift(rec);
      await Storage.putRecord('moneyEntries', rec);
      ui.modal = null; showToast('Entry saved offline'); render(); return;
    }
    if (action === 'open-project-modal') { ui.modal = { type: 'project-add' }; render(); return; }
    if (action === 'save-project') {
      const title = document.getElementById('pr-title').value.trim();
      if (!title) { showToast('Enter project title'); return; }
      const p = { id: 'prj_' + Date.now(), title, category: document.getElementById('pr-cat').value.trim() || 'Freelance', status: 'active', leadsContacted: 0, deliverablesDone: 0, deliverablesTotal: Math.max(1, Number(document.getElementById('pr-total').value) || 5), source_type: 'manual' };
      state.earningProjects.unshift(p);
      await Storage.putRecord('earningProjects', p);
      ui.modal = null; showToast('Project added'); render(); return;
    }
    if (action === 'project-add-lead') {
      const p = state.earningProjects.find((x) => x.id === target.dataset.id);
      if (p) { p.leadsContacted = (p.leadsContacted || 0) + 1; await Storage.putRecord('earningProjects', p); render(); }
      return;
    }
    if (action === 'project-add-deliv') {
      const p = state.earningProjects.find((x) => x.id === target.dataset.id);
      if (p) { p.deliverablesDone = Math.min(p.deliverablesTotal, (p.deliverablesDone || 0) + 1); await Storage.putRecord('earningProjects', p); render(); }
      return;
    }
    if (action === 'open-recovery-modal') { ui.modal = { type: 'recovery-add' }; render(); return; }
    if (action === 'save-recovery') {
      const rec = { id: 'rec_' + todayKey, date: new Date().toISOString(), sleepHours: Number(document.getElementById('rc-sleep').value) || 7, napMin: Number(document.getElementById('rc-nap').value) || 0, energy: Number(document.getElementById('rc-energy').value) || 3, soreness: Number(document.getElementById('rc-sore').value) || 2, exception: document.getElementById('rc-exc').value || 'none', source_type: 'manual' };
      state.recoveryLogs = state.recoveryLogs.filter((r) => r.id !== rec.id);
      state.recoveryLogs.unshift(rec);
      await Storage.putRecord('recoveryLogs', rec);
      ui.modal = null; showToast('Recovery logged'); render(); return;
    }
    if (action === 'open-private-habit-modal') { ui.modal = { type: 'private-habit-add' }; render(); return; }
    if (action === 'save-private-habit') {
      const habit = document.getElementById('ph-habit').value.trim();
      if (!habit) { showToast('Enter a focus area'); return; }
      state.privateHabits = state.privateHabits || [];
      state.privateHabits.unshift({ id: 'ph_' + Date.now(), date: new Date().toISOString(), habit, context: document.getElementById('ph-context').value.trim() || 'Not specified', adjustment: document.getElementById('ph-adj').value.trim() || 'Resume next block calmly' });
      await Storage.saveMeta('privateHabits', state.privateHabits);
      ui.modal = null; showToast('Saved locally on device'); render(); return;
    }
    if (action === 'open-pin-modal') { ui.modal = { type: 'pin-setup' }; render(); return; }
    if (action === 'save-private-pin') {
      const pin = (document.getElementById('pin-new-input').value || '').trim();
      if (!/^\d{4}$/.test(pin)) { showToast('Enter a 4-digit numeric PIN'); return; }
      state.privatePinHash = await Storage.sha256Hex('apex_pin_' + pin);
      await Storage.saveMeta('privatePinHash', state.privatePinHash);
      ui.privateUnlocked = false; ui.modal = null; showToast('Optional Private PIN enabled'); render(); return;
    }
    if (action === 'remove-private-pin') {
      state.privatePinHash = null;
      await Storage.saveMeta('privatePinHash', null);
      ui.privateUnlocked = true; ui.modal = null; showToast('Private PIN disabled'); render(); return;
    }
    if (action === 'unlock-private-habits') {
      const pin = (document.getElementById('private-pin-unlock-input').value || '').trim();
      const h = await Storage.sha256Hex('apex_pin_' + pin);
      if (h === state.privatePinHash) { ui.privateUnlocked = true; showToast('Unlocked'); render(); }
      else showToast('Incorrect PIN');
      return;
    }
    if (action === 'lock-private-habits') { ui.privateUnlocked = false; render(); return; }

    // Focus Timer
    if (action === 'focus-set-cat') { ui.focus.category = target.dataset.cat; render(); return; }
    if (action === 'focus-set-mins') {
      const mins = Number(target.dataset.mins) || 25;
      ui.focus.running = false; ui.focus.totalSec = mins * 60; ui.focus.remainingSec = mins * 60;
      if (activeTimers.focusInterval) { clearInterval(activeTimers.focusInterval); activeTimers.focusInterval = null; }
      render(); return;
    }
    if (action === 'focus-toggle') {
      ui.focus.running = !ui.focus.running;
      if (ui.focus.running) {
        const _ab = ensureAppBlockerState();
        if (_ab.autoDuringStudy) { syncAppBlocker(true, 'Study Focus (' + ui.focus.category + ')', Math.max(1, Math.ceil(ui.focus.remainingSec / 60))); }
        if (activeTimers.focusInterval) clearInterval(activeTimers.focusInterval);
        activeTimers.focusInterval = setInterval(async () => {
          if (!ui.focus.running) return;
          ui.focus.remainingSec -= 1;
          const el = document.getElementById('live-focus-timer');
          if (el) el.textContent = `${String(Math.floor(Math.max(0, ui.focus.remainingSec) / 60)).padStart(2, '0')}:${String(Math.max(0, ui.focus.remainingSec) % 60).padStart(2, '0')}`;
          if (ui.focus.remainingSec <= 0) {
            clearInterval(activeTimers.focusInterval); activeTimers.focusInterval = null;
            ui.focus.running = false;
            const rec = { id: 'fc_' + Date.now(), date: new Date().toISOString(), category: ui.focus.category, minutes: Math.round(ui.focus.totalSec / 60), source_type: 'manual' };
            state.focusSessions.unshift(rec);
            await Storage.putRecord('focusSessions', rec);
            Tracking.playTone('complete', state.prefs.sound);
            const _abDone = ensureAppBlockerState();
            if (_abDone.active && /study|focus/i.test(_abDone.reason || '')) { await syncAppBlocker(false, '', 0); }
            showToast('Focus session completed!');
            ui.focus.remainingSec = ui.focus.totalSec;
            render();
          }
        }, 1000);
      } else {
        if (activeTimers.focusInterval) { clearInterval(activeTimers.focusInterval); activeTimers.focusInterval = null; }
        const _abPause = ensureAppBlockerState();
        if (_abPause.active && /study|focus/i.test(_abPause.reason || '')) { syncAppBlocker(false, '', 0); }
      }
      render(); return;
    }
    if (action === 'focus-end') {
      if (activeTimers.focusInterval) { clearInterval(activeTimers.focusInterval); activeTimers.focusInterval = null; }
      ui.focus.running = false; ui.focus.remainingSec = ui.focus.totalSec;
      const _abEnd = ensureAppBlockerState();
      if (_abEnd.active && /study|focus/i.test(_abEnd.reason || '')) { await syncAppBlocker(false, '', 0); }
      showToast('Focus session ended & apps unlocked'); render(); return;
    }


    // Native Android App Blocker Actions
    if (action === 'blocker-open-settings') {
      const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
      if (np && np.openAccessibilitySettings) {
        try { await np.openAccessibilitySettings(); showToast('Turn ON "APEX App Blocker" in Accessibility'); }
        catch (err) { showToast((err && err.message) || 'Open Android Settings → Accessibility'); }
      } else {
        showToast('Install the Android APK on Moto G84 to enable native App Blocker');
      }
      return;
    }
    if (action === 'blocker-refresh') {
      await refreshNativeBlockerStatus();
      showToast(ensureAppBlockerState().nativeEnabled ? 'APEX App Blocker is ENABLED!' : 'Still OFF — enable APEX App Blocker in Accessibility');
      render(); return;
    }
    if (action === 'blocker-toggle-auto') {
      const ab = ensureAppBlockerState();
      const field = target.dataset.field;
      if (field === 'autoDuringStudy' || field === 'autoDuringWorkout') {
        ab[field] = !ab[field];
        await Storage.saveMeta('appBlocker', ab);
        showToast((field === 'autoDuringStudy' ? 'Study' : 'Workout') + ' auto-block ' + (ab[field] ? 'ON' : 'OFF'));
        render();
      }
      return;
    }
    if (action === 'blocker-toggle-pkg') {
      const ab = ensureAppBlockerState();
      const pkg = target.dataset.pkg;
      const list = Array.isArray(ab.blockedPackages) ? ab.blockedPackages.slice() : [];
      const idx = list.indexOf(pkg);
      if (idx >= 0) list.splice(idx, 1); else list.push(pkg);
      ab.blockedPackages = list;
      if (ab.active) {
        const remMin = ab.endTimeMs > Date.now() ? Math.max(1, Math.ceil((ab.endTimeMs - Date.now()) / 60000)) : 45;
        await syncAppBlocker(true, ab.reason, remMin);
      } else {
        await Storage.saveMeta('appBlocker', ab);
      }
      render(); return;
    }
    if (action === 'blocker-add-custom') {
      const inp = document.getElementById('custom-block-pkg');
      const pkg = inp ? inp.value.trim() : '';
      if (!pkg || !pkg.includes('.') || pkg === 'com.apex.personalos') {
        showToast('Enter a valid Android package name (e.g. com.netflix.mediaclient)'); return;
      }
      const ab = ensureAppBlockerState();
      if (!ab.blockedPackages.includes(pkg)) ab.blockedPackages.push(pkg);
      await Storage.saveMeta('appBlocker', ab);
      if (inp) inp.value = '';
      showToast('Added ' + pkg + ' to block list');
      render(); return;
    }
    if (action === 'blocker-toggle-manual') {
      const ab = ensureAppBlockerState();
      if (ab.active) {
        await syncAppBlocker(false, '', 0);
        showToast('All apps unlocked!');
      } else {
        await syncAppBlocker(true, 'Manual Focus Shield', 45);
        showToast(ab.nativeEnabled ? 'Distracting apps locked for 45 min!' : 'Shield active (enable APEX App Blocker in Accessibility for Android enforcement)');
      }
      render(); return;
    }

    // Local AI Advisor & Offline Voice ASR
    if (action === 'test-android-notification') {
      const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
      if (np && np.showInstantNotification) {
        try {
          await np.showInstantNotification({ title: 'APEX Personal OS', body: 'Moto G84 Notifications are LIVE! Stay locked in.' });
          showToast('Notification sent to your status bar!');
        } catch (err) { showToast((err && err.message) || 'Allow Notifications in Android Settings'); }
        return;
      }
      const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
      if (!LN) {
        showToast('Install the Android APK to test native Moto G84 notifications');
        return;
      }
      try {
        const perm = await LN.requestPermissions();
        if (perm && perm.display !== 'granted') { showToast('Please allow Notifications in Android Settings'); return; }
        if (LN.createChannel) {
          await LN.createChannel({ id: 'apex_reminders', name: 'APEX Reminders', description: 'Daily schedule and workout alerts', importance: 4, visibility: 1, vibration: true });
        }
        await LN.schedule({
          notifications: [{
            id: 9901,
            channelId: 'apex_reminders',
            title: 'APEX Personal OS',
            body: 'Notifications are active on your Moto G84! Stay locked in.',
            schedule: { at: new Date(Date.now() + 5000) }
          }]
        });
        showToast('Test notification scheduled — arrives in 5 seconds!');
      } catch (err) {
        showToast('Notification error: ' + (err.message || 'Check permissions'));
      }
      return;
    }

    if (action === 'sync-android-notifications') {
      const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
      if (!LN) {
        showToast('Install the Android APK to enable native schedule notifications');
        return;
      }
      try {
        const perm = await LN.requestPermissions();
        if (perm && perm.display !== 'granted') { showToast('Notification permission denied'); return; }
        const pending = await LN.getPending();
        if (pending && pending.notifications && pending.notifications.length) {
          await LN.cancel(pending);
        }
        // Schedule daily repeating alerts for active blocks outside Quiet Hours (21:15–04:15)
        const notifs = [];
        let nid = 100;
        (state.schedule || []).forEach((b) => {
          if (b.startMin >= 255 && b.startMin <= 1275) {
            const hour = Math.floor(b.startMin / 60);
            const minute = b.startMin % 60;
            notifs.push({
              id: nid++,
              channelId: 'apex_reminders',
              title: `APEX · ${b.category}`,
              body: `${b.label} (${LifeScore.fmtMin(b.startMin)})`,
              schedule: { on: { hour, minute }, repeats: true }
            });
          }
        });
        if (LN.createChannel) {
          await LN.createChannel({ id: 'apex_reminders', name: 'APEX Reminders', description: 'Daily schedule and workout alerts', importance: 4, visibility: 1, vibration: true });
        }
        if (notifs.length) await LN.schedule({ notifications: notifs });
        await Storage.logAudit(state, 'sync_android_notifications', { count: notifs.length }, 'manual');
        const npSync = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
        if (npSync && npSync.showInstantNotification) {
          npSync.showInstantNotification({ title: 'APEX Alerts Active', body: `${notifs.length} daily schedule reminders enabled (Quiet Hours 9:15 PM–4:15 AM).` }).catch(() => {});
        }
        showToast(`Synced ${notifs.length} daily Android reminders!`);
      } catch (err) {
        showToast('Could not schedule alerts: ' + (err.message || 'Check permissions'));
      }
      return;
    }

    if (action === 'setup-request-mic') {
      const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
      if (np && np.requestMicPermission) {
        try {
          const res = await np.requestMicPermission();
          showToast(res && res.granted ? 'Microphone permission granted!' : 'Please allow Microphone in Android Settings');
        } catch (err) { showToast('Mic setup: ' + (err.message || 'denied')); }
      } else {
        showToast('Install Android APK on Moto G84 to grant native mic permission');
      }
      return;
    }

    if (action === 'setup-request-gps') {
      const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
      if (np && np.requestStepPermission) {
        try {
          const r = await np.requestStepPermission();
          if (r && r.granted) showToast(r.hasSensor ? 'Hardware Auto Step Counter active!' : 'Activity permission granted');
        } catch (_) {}
      }
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          () => showToast('GPS location ready for Offline Running Tracker!'),
          () => showToast('Allow Location permission when starting an Outdoor Run'),
          { timeout: 6000 }
        );
      }
      return;
    }

    if (action === 'native-load-llm') {
      const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
      if (!np || !np.pickAndLoadLlmModel) {
        showToast('Open the installed Moto G84 APK to load a .task model into MediaPipe');
        return;
      }
      showToast('Select your Gemma .task/.bin model — copying & loading offline...');
      try {
        const res = await np.pickAndLoadLlmModel();
        state.aiConfig = state.aiConfig || { activeLlm: 'none', activeAsr: 'none', installedModels: {} };
        state.aiConfig.activeLlm = 'gemma-2b-litert';
        state.aiConfig.installedModels = state.aiConfig.installedModels || {};
        state.aiConfig.installedModels['gemma-2b-litert'] = { fileName: res.fileName, sizeMB: res.sizeMB, sha256: res.sha256, verifiedAt: new Date().toISOString(), nativeLoaded: true };
        await Storage.saveMeta('aiConfig', state.aiConfig);
        await Storage.logAudit(state, 'mediapipe_llm_loaded', { fileName: res.fileName, sizeMB: res.sizeMB }, 'imported');
        showToast(`Offline AI loaded: ${res.fileName} (${res.sizeMB} MB)`);
        render();
      } catch (err) {
        showToast((err && err.message) || 'Could not load model');
      }
      return;
    }

    if (action === 'check-device-info') {
      const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
      if (!np) {
        showToast('Browser Preview Mode — install APK on Moto G84 for native diagnostics');
        return;
      }
      try {
        const info = await np.getDeviceInfo();
        showToast(`${info.manufacturer} ${info.model} · Android ${info.androidVersion} · ${Math.round((info.totalRamMB || 0) / 1024)} GB RAM`);
      } catch (_) {
        showToast('Could not read device info');
      }
      return;
    }

    if (action === 'open-assistant') { ui.modal = { type: 'assistant' }; render(); return; }
    if (action === 'voice-set-tab') { ui.voice.tab = target.dataset.vtab; render(); return; }
    if (action === 'voice-quick-fill') { ui.voice.transcript = target.dataset.cmd || ''; render(); return; }
    if (action === 'model-select-asr') {
      state.aiConfig = state.aiConfig || { activeLlm: 'none', activeAsr: 'none', installedModels: {} };
      state.aiConfig.activeAsr = target.dataset.id;
      await Storage.saveMeta('aiConfig', state.aiConfig);
      await Storage.logAudit(state, 'select_asr_runtime', { activeAsr: target.dataset.id }, 'manual');
      showToast('Active ASR runtime updated (single engine)');
      render(); return;
    }
    if (action === 'model-select-llm') {
      state.aiConfig = state.aiConfig || { activeLlm: 'none', activeAsr: 'none', installedModels: {} };
      state.aiConfig.activeLlm = target.dataset.id;
      await Storage.saveMeta('aiConfig', state.aiConfig);
      await Storage.logAudit(state, 'select_llm_provider', { activeLlm: target.dataset.id }, 'manual');
      showToast('Active Local LLM updated (single provider)');
      render(); return;
    }
    if (action === 'voice-set-mode') { stopVoiceCapture(); ui.voice.mode = target.dataset.mode; render(); return; }
    if (action === 'voice-toggle-mic') {
      if (ui.voice.status === 'recording') { stopVoiceCapture(); render(); }
      else startVoiceCapture();
      return;
    }
    if (action === 'voice-continuous-pause') {
      if (ui.voice.continuousPaused) startVoiceCapture();
      else { stopVoiceCapture(); ui.voice.continuousPaused = true; render(); }
      return;
    }
    if (action === 'voice-continuous-end') { stopVoiceCapture(); render(); return; }
    if (action === 'voice-discard-transcript') { ui.voice.transcript = ''; ui.voice.pendingAction = null; render(); return; }
    if (action === 'voice-submit-transcript') {
      const trEl = document.getElementById('voice-transcript-input');
      if (trEl) ui.voice.transcript = trEl.value;
      const parsed = AIVoice.parseCommand(ui.voice.transcript);
      const check = AIVoice.validateSchema(parsed);
      if (!check.valid) {
        const np = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.ApexNative;
        if (np && np.generateLlmReply && ui.voice.transcript.trim().length > 2) {
          ui.voice.pendingAction = null;
          ui.voice.lastResponseText = 'Thinking on-device (MediaPipe Offline LLM)...';
          render();
          try {
            const ctxSummary = AIVoice.generateLocalCoachingText(state, todayKey);
            const prompt = `You are APEX, a concise offline personal coach (text-only, direct Hinglish/English). Context:\n${ctxSummary}\nUser: ${ui.voice.transcript.trim()}\nReply in 3 concise sentences:`;
            const res = await np.generateLlmReply({ prompt });
            ui.voice.lastResponseText = (res && res.text) ? `[Offline ${res.model}]\n${res.text}` : ctxSummary;
          } catch (_) {
            ui.voice.lastResponseText = check.reason;
          }
          render(); return;
        }
        ui.voice.pendingAction = null;
        ui.voice.lastResponseText = check.reason;
        render(); return;
      }
      if (!parsed.requiresConfirmation) {
        // Read-only safe queries return text immediately
        if (parsed.intent === 'query_life_score') {
          const sc = LifeScore.computeDaily(state, todayKey);
          ui.voice.lastResponseText = `Today’s Life Score: ${sc.total}/100${sc.isProtectedDay ? ` (Protected: ${sc.exception})` : ''}.\n` + sc.pillars.map((p) => `• ${p.label}: ${p.score}% (${p.raw})`).join('\n');
        } else if (parsed.intent === 'query_greeting') {
          ui.voice.lastResponseText = 'Haan bhai, bilkul sun raha hoon! Bolo kya log ya check karna hai — jaise "Log 60 min JEE Physics", "Add 2 glass water", "What is my Life Score?", ya "Give me coaching advice". (Full open chat ke liye Model Setup tab me Gemma .task file load karo — .gguf nahi.)';
        } else if (parsed.intent === 'query_coach_advice') {
          ui.voice.lastResponseText = AIVoice.generateLocalCoachingText(state, todayKey);
        } else if (parsed.intent === 'query_today_plan') {
          const nxt = LifeScore.getNextBlock(state.schedule);
          ui.voice.lastResponseText = nxt.block ? `Current/Next Block: ${LifeScore.fmtMin(nxt.block.startMin)} – ${nxt.block.label} (${nxt.block.category}).` : 'No schedule blocks set.';
        }
        ui.voice.pendingAction = null;
        render(); return;
      }
      // Consequential mutation -> ALWAYS require explicit confirmation card
      ui.voice.pendingAction = parsed;
      ui.voice.lastResponseText = 'Parsed command ready. Review and tap Approve & Save to write to local database.';
      render(); return;
    }
    if (action === 'voice-reject-action') {
      await Storage.logAudit(state, 'ai_command_rejected', ui.voice.pendingAction, 'ai_suggestion');
      ui.voice.pendingAction = null;
      ui.voice.lastResponseText = 'Action discarded. No records changed.';
      render(); return;
    }
    if (action === 'voice-approve-action') {
      const act = ui.voice.pendingAction;
      if (!act) return;
      const p = act.payload;
      if (act.intent === 'log_study_session') {
        const rec = { id: 'st_' + Date.now(), date: new Date().toISOString(), course: p.course, subject: p.subject, minutes: p.minutes, notes: p.notes, source_type: 'ai_suggestion', user_confirmed: true };
        state.studySessions.unshift(rec); await Storage.putRecord('studySessions', rec);
      } else if (act.intent === 'log_water') {
        state.hydrationByDate[todayKey] = Math.min(20, (state.hydrationByDate[todayKey] || 0) + p.delta);
        await Storage.saveMeta('hydrationByDate', state.hydrationByDate);
      } else if (act.intent === 'log_steps') {
        state.stepsByDate[todayKey] = (state.stepsByDate[todayKey] || 0) + p.delta;
        await Storage.saveMeta('stepsByDate', state.stepsByDate);
      } else if (act.intent === 'log_recovery') {
        const rec = { id: 'rec_' + todayKey, date: new Date().toISOString(), sleepHours: p.sleepHours, napMin: 0, energy: p.energy, soreness: p.soreness, exception: 'none', source_type: 'ai_suggestion', user_confirmed: true };
        state.recoveryLogs = state.recoveryLogs.filter((r) => r.id !== rec.id);
        state.recoveryLogs.unshift(rec); await Storage.putRecord('recoveryLogs', rec);
      } else if (act.intent === 'log_expense' || act.intent === 'log_income') {
        const rec = { id: 'mn_' + Date.now(), date: new Date().toISOString(), type: p.type, amount: p.amount, label: p.label, source_type: 'ai_suggestion', user_confirmed: true };
        state.moneyEntries.unshift(rec); await Storage.putRecord('moneyEntries', rec);
      } else if (act.intent === 'toggle_app_blocker') {
        await syncAppBlocker(!!act.payload.active, act.payload.reason || 'Voice Block', act.payload.durationMinutes || 0);
        showToast(act.payload.active ? 'App Blocker activated!' : 'Apps unlocked!');
      } else if (act.intent === 'start_workout') {
        ui.modal = null; ui.voice.pendingAction = null; ui.voice.transcript = '';
        await Storage.logAudit(state, act.intent, p, 'ai_suggestion');
        startWorkoutSession(p.dayIndex);
        return;
      } else if (act.intent === 'start_focus') {
        ui.modal = null; ui.voice.pendingAction = null; ui.voice.transcript = '';
        ui.tab = 'growth'; ui.growthTab = 'focus';
        ui.focus.category = p.category || 'JEE';
        ui.focus.totalSec = (p.minutes || 25) * 60;
        ui.focus.remainingSec = ui.focus.totalSec;
        await Storage.logAudit(state, act.intent, p, 'ai_suggestion');
        showToast(`Focus timer ready (${p.minutes}m ${ui.focus.category}) — tap Start Focus`);
        render(); return;
      } else if (act.intent === 'open_run') {
        ui.modal = null; ui.voice.pendingAction = null; ui.voice.transcript = '';
        ui.tab = 'train'; ui.trainMode = 'run';
        await Storage.logAudit(state, act.intent, p, 'ai_suggestion');
        render(); return;
      }
      await Storage.logAudit(state, act.intent, p, 'ai_suggestion');
      ui.voice.pendingAction = null;
      ui.voice.transcript = '';
      ui.voice.lastResponseText = `Confirmed & saved: ${act.summary}`;
      showToast('Confirmed & saved offline');
      render(); return;
    }

    // Fitness, Running, Hydration, Steps, Profile & Session Actions (100% preserved)
    if (action === 'steps-delta') {
      state.stepsByDate[todayKey] = Math.max(0, (state.stepsByDate[todayKey] || 0) + (Number(target.dataset.delta) || 0));
      await Storage.saveMeta('stepsByDate', state.stepsByDate);
      render(); return;
    }
    if (action === 'open-run-tracker') { ui.tab = 'train'; ui.trainMode = 'run'; window.scrollTo({ top: 0, behavior: 'instant' }); render(); return; }
    if (action === 'set-train-mode') { ui.trainMode = target.dataset.mode; render(); return; }
    if (action === 'run-set-mode') { if (ui.run.status === 'running') stopRunWatchers(); ui.run.mode = target.dataset.mode; if (ui.run.status === 'running') startRunTicker(); render(); return; }
    if (action === 'run-start') { ui.run.status = 'running'; startRunTicker(); Tracking.playTone('start', state.prefs.sound); render(); return; }
    if (action === 'run-toggle-pause') { if (ui.run.status === 'running') { ui.run.status = 'paused'; stopRunWatchers(); } else { ui.run.status = 'running'; startRunTicker(); } render(); return; }
    if (action === 'run-add-distance') { ui.run.distanceKm = Math.round((ui.run.distanceKm + Number(target.dataset.delta || 0)) * 100) / 100; render(); return; }
    if (action === 'run-finish') {
      stopRunWatchers();
      const wt = Number(state.profile.weightKg) || 65, dist = ui.run.distanceKm, dur = Math.max(1, ui.run.elapsedSec);
      let paceStr = '--:--';
      if (dist >= 0.05) { const ps = dur / dist; paceStr = `${Math.floor(ps / 60)}:${String(Math.floor(ps % 60)).padStart(2, '0')}`; }
      if (dist > 0 || dur >= 15) {
        state.runs = state.runs || [];
        state.runs.unshift({ id: 'run_' + Date.now(), date: new Date().toISOString(), mode: ui.run.mode, distanceKm: dist, durationSec: dur, paceStr, calories: Math.round(dist * wt * 1.036), source_type: ui.run.mode === 'outdoor' ? 'device_sensor' : 'manual' });
        await Storage.saveMeta('runs', state.runs);
        showToast(`Run saved: ${dist.toFixed(2)} km`);
      }
      ui.run = { mode: ui.run.mode, status: 'idle', elapsedSec: 0, distanceKm: 0, points: [], gpsStatus: 'Ready (uses device GPS offline)' };
      render(); return;
    }
    if (action === 'water-delta') {
      state.hydrationByDate[todayKey] = Math.max(0, Math.min(20, (state.hydrationByDate[todayKey] || 0) + (Number(target.dataset.delta) || 0)));
      await Storage.saveMeta('hydrationByDate', state.hydrationByDate); render(); return;
    }
    if (action === 'session-set-joint') {
      if (!ui.session) return;
      ui.session.jointStatus = target.dataset.joint;
      const wk = state.workouts.find((w) => w.id === ui.session.id);
      if (wk) { wk.jointStatus = ui.session.jointStatus; await Storage.saveWorkout(wk); }
      render(); return;
    }
    if (action === 'set-readiness') { state.readinessByDate[todayKey] = target.dataset.value; await Storage.saveMeta('readinessByDate', state.readinessByDate); render(); return; }
    if (action === 'select-day') { ui.selectedDayIndex = Number(target.dataset.day); render(); return; }
    if (action === 'toggle-reduced-volume') { state.prefs.reducedVolume = !state.prefs.reducedVolume; Storage.setPref('reducedVolume', state.prefs.reducedVolume); render(); return; }
    if (action === 'toggle-theme') { state.prefs.theme = state.prefs.theme === 'dark' ? 'light' : 'dark'; Storage.setPref('theme', state.prefs.theme); applyTheme(state.prefs.theme); render(); return; }
    if (action === 'toggle-pref') { const k = target.dataset.key; state.prefs[k] = !state.prefs[k]; Storage.setPref(k, state.prefs[k]); render(); return; }
    if (action === 'open-onboarding') { ui.modal = { type: 'onboarding' }; render(); return; }
    if (action === 'complete-onboarding') { state.prefs.onboardingDone = true; Storage.setPref('onboardingDone', true); ui.modal = null; render(); return; }
    if (action === 'open-exercise-detail') { ui.modal = { type: 'exercise-detail', exerciseId: target.dataset.id }; render(); return; }
    if (action === 'select-library-cat') { ui.libraryCategory = target.dataset.cat; render(); return; }
    if (action === 'select-progress-tab') { ui.progressTab = target.dataset.subtab; render(); return; }
    if (action === 'select-body-metric') { ui.bodyMetric = target.dataset.metric; render(); return; }
    if (action === 'open-body-modal') { ui.modal = { type: 'body-entry' }; render(); return; }
    if (action === 'save-body-entry') {
      const entry = { id: 'bm_' + Date.now(), date: new Date().toISOString(), weightKg: document.getElementById('body-wt').value || '', waistCm: document.getElementById('body-waist').value || '', chestCm: document.getElementById('body-chest').value || '', armCm: document.getElementById('body-arm').value || '', thighCm: document.getElementById('body-thigh').value || '' };
      if (!entry.weightKg && !entry.waistCm && !entry.chestCm && !entry.armCm && !entry.thighCm) { showToast('Enter at least one measurement'); return; }
      state.bodyMeasurements.push(entry); await Storage.saveBodyMeasurement(entry); ui.modal = null; showToast('Body measurement saved'); render(); return;
    }
    if (action === 'edit-plan-exercise') { ui.modal = { type: 'edit-plan-exercise', dayIndex: Number(target.dataset.day), idx: Number(target.dataset.idx) }; render(); return; }
    if (action === 'save-plan-exercise') {
      const day = state.program.find((d) => d.dayIndex === Number(target.dataset.day));
      day.exercises[Number(target.dataset.idx)] = { exerciseId: document.getElementById('plan-swap-select').value, sets: Math.max(1, Math.min(8, Number(document.getElementById('plan-sets-input').value) || 3)), repTarget: document.getElementById('plan-reps-input').value.trim() || '8–12', restSeconds: Math.max(30, Number(document.getElementById('plan-rest-input').value) || 90) };
      await Storage.saveMeta('program', state.program); ui.modal = null; showToast('Plan updated'); render(); return;
    }
    if (action === 'remove-plan-exercise') {
      const day = state.program.find((d) => d.dayIndex === Number(target.dataset.day));
      day.exercises.splice(Number(target.dataset.idx), 1); await Storage.saveMeta('program', state.program); ui.modal = null; render(); return;
    }
    if (action === 'add-plan-exercise') { ui.modal = { type: 'add-plan-exercise', dayIndex: Number(target.dataset.day) }; render(); return; }
    if (action === 'confirm-add-plan-exercise') {
      const day = state.program.find((d) => d.dayIndex === Number(target.dataset.day));
      const exId = document.getElementById('add-ex-select').value, ex = getExerciseById(exId);
      day.exercises.push({ exerciseId: exId, sets: Math.max(1, Number(document.getElementById('add-sets-input').value) || 3), repTarget: document.getElementById('add-reps-input').value.trim() || '8–12', restSeconds: ex.restSeconds || 90 });
      await Storage.saveMeta('program', state.program); ui.modal = null; showToast(`Added ${ex.name}`); render(); return;
    }
    if (action === 'open-wellness') { ui.wellness = { activeRoutineId: null, stepIdx: 0, remainingSec: 0, running: false }; ui.modal = { type: 'wellness' }; render(); return; }
    if (action === 'wellness-start-routine') { const r = window.APEX.WELLNESS_ROUTINES.find((x) => x.id === target.dataset.id); ui.wellness = { activeRoutineId: r.id, stepIdx: 0, remainingSec: r.steps[0].durationSec, running: true }; startWellnessTicker(); render(); return; }
    if (action === 'wellness-back') { clearWellnessTimer(); ui.wellness = { activeRoutineId: null, stepIdx: 0, remainingSec: 0, running: false }; render(); return; }
    if (action === 'wellness-toggle-play') { ui.wellness.running = !ui.wellness.running; if (ui.wellness.running) startWellnessTicker(); else clearWellnessTimer(); render(); return; }
    if (action === 'wellness-next-step') {
      const r = window.APEX.WELLNESS_ROUTINES.find((x) => x.id === ui.wellness.activeRoutineId);
      if (ui.wellness.stepIdx < r.steps.length - 1) { ui.wellness.stepIdx += 1; ui.wellness.remainingSec = r.steps[ui.wellness.stepIdx].durationSec; render(); }
      else { clearWellnessTimer(); ui.wellness.activeRoutineId = null; showToast(`${r.title} complete`); render(); }
      return;
    }
    if (action === 'open-profile-edit') { ui.modal = { type: 'profile-edit' }; render(); return; }
    if (action === 'save-profile-edit') {
      state.profile.name = document.getElementById('prof-name').value.trim() || 'Athlete';
      state.profile.heightCm = Number(document.getElementById('prof-height').value) || 160;
      state.profile.weightKg = Number(document.getElementById('prof-weight').value) || 65;
      state.profile.goal = document.getElementById('prof-goal').value.trim() || 'Lean muscular aesthetic';
      await Storage.saveMeta('profile', state.profile); ui.modal = null; showToast('Profile saved'); render(); return;
    }
    if (action === 'export-json') {
      const json = await Storage.exportAllJSON(state);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `apex-personal-os-backup-${todayKey}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Verified SHA-256 JSON backup downloaded'); return;
    }
    if (action === 'trigger-import-json') { const inp = document.getElementById('import-json-input'); if (inp) inp.click(); return; }
    if (action === 'confirm-reset-plan') { ui.modal = { type: 'confirm-dialog', title: 'Reset Workout Plan?', message: 'Restores default 6-day PPL without deleting history or PRs.', confirmLabel: 'Reset Plan', confirmAction: 'do-reset-plan', danger: false }; render(); return; }
    if (action === 'do-reset-plan') { state.program = JSON.parse(JSON.stringify(DEFAULT_PROGRAM)); await Storage.saveMeta('program', state.program); ui.modal = null; showToast('Default plan restored'); render(); return; }
    if (action === 'confirm-clear-data') { ui.modal = { type: 'confirm-dialog', title: 'Clear All Local Data?', message: 'Permanently erases all workouts, study, earning, recovery, and settings from this device.', confirmLabel: 'Erase Everything', confirmAction: 'do-clear-data', danger: true }; render(); return; }
    if (action === 'do-clear-data') { await Storage.clearAll(); state = await Storage.loadAllState(); ui.modal = null; showToast('All local data cleared'); render(); return; }

    // Session Actions
    if (action === 'start-workout') { startWorkoutSession(Number(target.dataset.day)); return; }
    if (action === 'session-close-prompt') {
      ui.modal = { type: 'confirm-dialog', title: 'End Workout Session?', message: ui.session && ui.session.loggedExercises.length ? 'Save your completed sets and exit?' : 'Exit workout session?', confirmLabel: ui.session && ui.session.loggedExercises.length ? 'Save & Exit' : 'Exit', confirmAction: 'session-confirm-exit', danger: false };
      render(); return;
    }
    if (action === 'session-confirm-exit') { ui.modal = null; if (ui.session && ui.session.loggedExercises.length) await completeWorkoutSession(); else { clearSessionTimers(); ui.session = null; const _ab = ensureAppBlockerState(); if (_ab.active && /workout/i.test(_ab.reason || '')) await syncAppBlocker(false, '', 0); render(); } return; }
    if (action === 'session-weight-delta') { if (!ui.session) return; ui.session.currentWeightKg = Math.max(0, Math.round((ui.session.currentWeightKg + Number(target.dataset.delta)) * 4) / 4); render(); return; }
    if (action === 'session-toggle-motion') { if (!ui.session) return; ui.session.motionEnabled = !ui.session.motionEnabled; render(); return; }
    if (action === 'session-start-set') { startSetPrep(); return; }
    if (action === 'session-skip-exercise') {
      if (!ui.session) return;
      if (ui.session.exerciseIdx < ui.session.planExercises.length - 1) {
        ui.session.exerciseIdx += 1; ui.session.setNumber = 1;
        const nx = getExerciseById(ui.session.planExercises[ui.session.exerciseIdx].exerciseId);
        const sv = state.exerciseSettings[nx.id];
        ui.session.currentWeightKg = sv && sv.lastWeightKg !== undefined ? sv.lastWeightKg : nx.defaultWeightKg;
        render();
      } else await completeWorkoutSession();
      return;
    }
    if (action === 'session-finish-set') { finishCurrentSet(); return; }
    if (action === 'session-select-effort') { if (!ui.session) return; ui.session.selectedEffort = target.dataset.effort; render(); return; }
    if (action === 'session-apply-suggested') { if (!ui.session) return; ui.session.appliedSuggestedWeight = Number(target.dataset.weight); showToast(`Next set: ${ui.session.appliedSuggestedWeight} kg`); render(); return; }
    if (action === 'session-verified-reps') {
      if (!ui.session) return;
      const item = ui.session.planExercises[ui.session.exerciseIdx];
      ui.session.verifiedReps = Math.max(1, (ui.session.verifiedReps || Tracking.parseRepTargetMidpoint(item.repTarget)) + Number(target.dataset.delta));
      render(); return;
    }
    if (action === 'session-confirm-feedback') { await confirmFeedbackAndAdvance(); return; }
    if (action === 'session-rest-add') { if (!ui.session || ui.session.phase !== 'rest') return; ui.session.restEndTime += 15000; ui.session.restTotalSec += 15; render(); return; }
    if (action === 'session-rest-skip') {
      if (!ui.session) return;
      clearSessionTimers();
      const LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
      if (LN) LN.cancel({ notifications: [{ id: 9955 }] }).catch(() => {});
      ui.session.phase = 'ready'; render(); return;
    }
    if (action === 'session-exit-done') { clearSessionTimers(); ui.session = null; ui.tab = 'home'; render(); return; }
  });

  window.addEventListener('online', () => render());
  window.addEventListener('offline', () => render());
  document.addEventListener('visibilitychange', () => { if (document.hidden && ui.voice && ui.voice.status === 'recording') { stopVoiceCapture(); render(); } });

  function registerPWA() {
    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) {
      return; // Native Android APK already bundles all assets & 35 videos locally in assets/public/
    }
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function bindNativeAndroidBridges() {
    if (!window.Capacitor || !window.Capacitor.Plugins) return;
    // 1. Hardware Back Button — NEVER abruptly close the app!
    const CapApp = window.Capacitor.Plugins.App;
    let lastBackPress = 0;
    if (CapApp && CapApp.addListener) {
      CapApp.addListener('backButton', () => {
        if (ui.modal) {
          clearWellnessTimer(); stopVoiceCapture(); ui.modal = null; render(); return;
        }
        if (ui.session) {
          ui.modal = { type: 'confirm-dialog', title: 'End Workout Session?', message: ui.session.loggedExercises.length ? 'Save your completed sets and exit?' : 'Exit workout session?', confirmLabel: ui.session.loggedExercises.length ? 'Save & Exit' : 'Exit', confirmAction: 'session-confirm-exit', danger: false };
          render(); return;
        }
        if (ui.tab !== 'home') {
          ui.tab = 'home'; window.scrollTo({ top: 0, behavior: 'instant' }); render(); return;
        }
        const now = Date.now();
        if (now - lastBackPress < 2200) {
          CapApp.exitApp();
        } else {
          lastBackPress = now;
          showToast('Press Back again to exit APEX');
        }
      });
    }
    // 2. Native Android Offline Speech listeners
    const ApexNative = window.Capacitor.Plugins.ApexNative;
    if (ApexNative && ApexNative.addListener) {
      ApexNative.addListener('stepDelta', async (ev) => {
        const added = Number(ev && ev.added) || 0;
        if (added > 0 && state) {
          const tk = Progress.toDateKey(new Date());
          state.stepsByDate = state.stepsByDate || {};
          state.stepsByDate[tk] = (state.stepsByDate[tk] || 0) + added;
          await Storage.saveMeta('stepsByDate', state.stepsByDate);
          if (ui.tab === 'home' && !ui.modal && !ui.session) render();
        }
      });
      ApexNative.addListener('vadLevel', (ev) => {
        if (!ui.voice || ui.voice.status !== 'recording') return;
        ui.voice.vadLevel = ev.level || 0;
        const bar = document.getElementById('live-vad-bar');
        const txt = document.getElementById('live-vad-pct');
        if (bar) bar.style.width = `${ui.voice.vadLevel}%`;
        if (txt) txt.textContent = `${ui.voice.vadLevel}%`;
      });
      ApexNative.addListener('voiceResult', (ev) => {
        if (!ui.voice) return;
        ui.voice.transcript = ev.transcript || '';
        if (!ev.partial) {
          if (ui.voice.mode === 'tap') {
            ui.voice.status = 'idle';
          } else if (ui.voice.mode === 'continuous' && !ui.voice.continuousPaused) {
            setTimeout(() => { if (ui.modal && ui.modal.type === 'assistant' && ui.voice.mode === 'continuous' && !ui.voice.continuousPaused) startVoiceCapture(); }, 500);
          }
        }
        render();
      });
      ApexNative.addListener('voiceError', (ev) => {
        if (!ui.voice) return;
        ui.voice.status = 'idle';
        ui.voice.lastResponseText = (ev && ev.message) || 'Speech paused or no voice detected. Tap to speak again, or type directly below.';
        render();
      });
    }
  }

  async function init() {
    state = await Storage.loadAllState();
    bindNativeAndroidBridges();
    applyTheme(state.prefs.theme);
    if (!state.prefs.onboardingDone) ui.modal = { type: 'onboarding' };
    registerPWA();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
