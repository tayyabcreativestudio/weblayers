/* ==========================================================================
   PROJECT APEX PERSONAL OS — Separated Study Workspaces (JEE & DU SOL)
   Zero fabricated exam dates or official syllabus claims.
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Study = function (state, ui) {
  const { Icons, Progress } = window.APEX;
  const course = ui.studyCourse || 'JEE'; // 'JEE' | 'DU SOL'
  const todayKey = Progress.toDateKey(new Date());

  const topics = (state.studyTopics || []).filter((t) => t.course === course);
  const sessions = (state.studySessions || []).filter((s) => s.course === course);
  const mocks = (state.mockTests || []).filter((m) => m.course === course);
  const notices = (state.officialNotices || []).filter((n) => n.course === course);

  const todayMins = sessions
    .filter((s) => Progress.toDateKey(s.date) === todayKey)
    .reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
  const totalMins = sessions.reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
  const weakTopics = topics.filter((t) => t.weak);

  const timer = ui.studyTimer || { running: false, elapsedSec: 0 };
  const tm = Math.floor(timer.elapsedSec / 60);
  const ts = timer.elapsedSec % 60;

  return `
    <div class="screen stack-lg">
      <header class="row-between">
        <div>
          <div class="t-eyebrow">Academic Execution</div>
          <h1 class="t-display" style="margin-top:2px;">Study</h1>
        </div>
        <button class="btn btn-secondary btn-sm" data-action="open-assistant">
          ${Icons.svg('mic', 15)} Voice Log
        </button>
      </header>

      <!-- Strict Course Separation: JEE vs DU SOL -->
      <div class="grid-2" role="tablist" aria-label="Study workspace">
        <button class="btn btn-sm ${course === 'JEE' ? 'btn-primary' : 'btn-secondary'}" data-action="set-study-course" data-course="JEE" role="tab" aria-selected="${course === 'JEE'}">
          JEE Preparation
        </button>
        <button class="btn btn-sm ${course === 'DU SOL' ? 'btn-primary' : 'btn-secondary'}" data-action="set-study-course" data-course="DU SOL" role="tab" aria-selected="${course === 'DU SOL'}">
          DU SOL (CS · Sem 1)
        </button>
      </div>

      <!-- Course Overview & Live Study Timer -->
      <section class="card stack">
        <div class="row-between">
          <div>
            <span class="pill pill-accent">${course === 'JEE' ? 'JEE · Immediate Priority' : 'B.Sc. (Hons.) CS · Math Minor · Sem 1'}</span>
            <h2 class="t-h2 tabular" style="margin-top:8px;">${todayMins} min today · ${(totalMins / 60).toFixed(1)} hrs total</h2>
          </div>
        </div>

        <div class="row-between" style="padding:12px 14px;border-radius:14px;background:var(--bg-secondary);">
          <div>
            <div class="t-eyebrow">Live Study Timer</div>
            <div class="t-h2 tabular" id="live-study-timer" style="margin-top:2px;">${String(tm).padStart(2, '0')}:${String(ts).padStart(2, '0')}</div>
          </div>
          <div class="row" style="gap:8px;">
            <button class="btn btn-sm ${timer.running ? 'btn-secondary' : 'btn-primary'}" data-action="study-timer-toggle">
              ${timer.running ? `${Icons.svg('pause', 14)} Pause` : `${Icons.svg('play', 14)} Start`}
            </button>
            ${timer.elapsedSec >= 30 ? `
              <button class="btn btn-sm btn-primary" data-action="study-timer-save">Save</button>
            ` : ''}
          </div>
        </div>

        <div class="row-wrap">
          <button class="btn btn-secondary btn-sm" data-action="open-study-session-modal">${Icons.svg('plus', 14)} Manual Session</button>
          <button class="btn btn-secondary btn-sm" data-action="open-mock-modal">${Icons.svg('chart', 14)} Log Mock Test</button>
          <button class="btn btn-secondary btn-sm" data-action="open-notice-modal">${Icons.svg('info', 14)} Official Date/Source</button>
        </div>
      </section>

      <!-- Official Exam Dates & Syllabus Notices (Strictly Source-Cited, Never Invented) -->
      <section class="card stack-sm">
        <div class="row-between">
          <div class="t-eyebrow">Verified Official Dates & Syllabus</div>
          <button class="btn btn-ghost btn-sm" data-action="open-notice-modal">+ Add Verified</button>
        </div>
        ${notices.length ? notices.map((n) => `
          <div style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
            <div class="row-between">
              <strong style="font-size:13.5px;">${n.title}</strong>
              <span class="pill tabular">${n.examDate || 'Date TBD'}</span>
            </div>
            <div class="t-small" style="margin-top:3px;">Source: ${n.sourceRef} · Pub: ${n.pubDate} · v${n.version || '1'}</div>
          </div>
        `).join('') : `
          <div class="t-small">No official exam dates added yet. APEX never invents JEE or DU SOL exam dates — add dates directly from NTA / DU SOL official notices with source & publication date.</div>
        `}
      </section>

      <!-- Topics, PYQ Accuracy & Weak Areas -->
      <section class="card stack">
        <div class="row-between">
          <div>
            <div class="t-eyebrow">${course} Topics & Revision</div>
            <h3 class="t-h3" style="margin-top:2px;">${topics.length} Topics · ${weakTopics.length} Weak Flagged</h3>
          </div>
          <button class="btn btn-secondary btn-sm" data-action="open-topic-modal">${Icons.svg('plus', 14)} Add Topic</button>
        </div>

        <div class="stack-sm">
          ${topics.map((t) => {
            const acc = t.pyqAttempted > 0 ? Math.round((t.pyqCorrect / t.pyqAttempted) * 100) : null;
            return `
              <div class="exercise-row" style="align-items:flex-start;">
                <div style="flex:1;min-width:0;">
                  <div class="row-wrap" style="gap:6px;">
                    <span style="font-weight:650;font-size:14px;">${t.title}</span>
                    ${t.weak ? '<span class="pill pill-warning" style="padding:2px 8px;font-size:10.5px;">Weak</span>' : ''}
                  </div>
                  <div class="t-small" style="margin-top:2px;">${t.subject} · ${t.status.replace('_', ' ')} ${acc !== null ? `· PYQ Acc: ${acc}% (${t.pyqCorrect}/${t.pyqAttempted})` : '· No PYQs logged yet'}</div>
                </div>
                <div class="row" style="gap:4px;">
                  <button class="chip" style="padding:4px 9px;min-height:30px;font-size:11.5px;" data-action="toggle-topic-weak" data-id="${t.id}">${t.weak ? 'Unflag' : 'Weak'}</button>
                  <button class="chip" style="padding:4px 9px;min-height:30px;font-size:11.5px;" data-action="open-pyq-modal" data-id="${t.id}">+PYQ</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Mock Tests -->
      <section class="card stack-sm">
        <div class="t-eyebrow">${course} Mock Tests (${mocks.length})</div>
        ${mocks.length ? mocks.slice(0, 5).map((m) => `
          <div class="row-between" style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
            <div>
              <div style="font-weight:650;font-size:13.5px;">${m.title}</div>
              <div class="t-small">${new Date(m.date).toLocaleDateString()} · Accuracy ${m.accuracyPct}%</div>
            </div>
            <span class="pill pill-accent tabular">${m.score}/${m.maxScore}</span>
          </div>
        `).join('') : '<div class="t-small">No mock tests recorded yet.</div>'}
      </section>
    </div>
  `;
};
