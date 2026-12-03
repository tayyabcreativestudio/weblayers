/* ==========================================================================
   PROJECT APEX PERSONAL OS — Earning/Projects, Focus Timer, Recovery & Habits
   Non-shaming recovery & optional local PIN-locked sensitive habit log
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.Growth = function (state, ui) {
  const { Icons, Progress, PersonalOSData } = window.APEX;
  const sub = ui.growthTab || 'earning'; // earning | recovery | focus
  const todayKey = Progress.toDateKey(new Date());

  // Earning calculations
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const monthEntries = (state.moneyEntries || []).filter((e) => (e.date || '').startsWith(thisMonth));
  const incomeMonth = monthEntries.filter((e) => e.type === 'income').reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const expenseMonth = monthEntries.filter((e) => e.type === 'expense').reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const target = Number(state.monthlyIncomeTarget) || 25000;
  const targetPct = Math.min(100, Math.round((incomeMonth / target) * 100));

  // Focus timer state
  const focus = ui.focus || { running: false, remainingSec: 25 * 60, totalSec: 25 * 60, category: 'JEE' };
  const fm = Math.floor(focus.remainingSec / 60);
  const fs = focus.remainingSec % 60;

  // Recovery state
  const todayRec = (state.recoveryLogs || []).find((r) => Progress.toDateKey(r.date) === todayKey);
  const pinLocked = !!state.privatePinHash && !ui.privateUnlocked;

  return `
    <div class="screen stack-lg">
      <header class="row-between">
        <div>
          <div class="t-eyebrow">Personal OS</div>
          <h1 class="t-display" style="margin-top:2px;">Growth & Recovery</h1>
        </div>
        <button class="btn btn-secondary btn-sm" data-action="open-assistant">
          ${Icons.svg('mic', 15)} Advisor
        </button>
      </header>

      <div class="grid-3" role="tablist">
        <button class="chip ${sub === 'earning' ? 'active' : ''}" style="text-align:center;" data-action="set-growth-tab" data-sub="earning">Earning</button>
        <button class="chip ${sub === 'recovery' ? 'active' : ''}" style="text-align:center;" data-action="set-growth-tab" data-sub="recovery">Recovery</button>
        <button class="chip ${sub === 'focus' ? 'active' : ''}" style="text-align:center;" data-action="set-growth-tab" data-sub="focus">Focus</button>
      </div>

      ${sub === 'earning' ? `
        <!-- Monthly Income & Expense Summary -->
        <section class="card stack">
          <div class="row-between">
            <div>
              <div class="t-eyebrow">Monthly Target (₹${target.toLocaleString()})</div>
              <h2 class="t-h2 tabular" style="margin-top:4px;">₹${incomeMonth.toLocaleString()} earned</h2>
            </div>
            <span class="pill pill-accent tabular">${targetPct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${targetPct}%;"></div></div>
          <div class="grid-2">
            <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
              <div class="t-small">Expenses (Month)</div>
              <div class="t-h3 tabular" style="margin-top:2px;">₹${expenseMonth.toLocaleString()}</div>
            </div>
            <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
              <div class="t-small">Net Cashflow</div>
              <div class="t-h3 tabular" style="margin-top:2px;">₹${(incomeMonth - expenseMonth).toLocaleString()}</div>
            </div>
          </div>
          <div class="row" style="gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" data-action="open-money-modal" data-type="income">+ Income</button>
            <button class="btn btn-secondary btn-sm" style="flex:1;" data-action="open-money-modal" data-type="expense">+ Expense</button>
          </div>
        </section>

        <!-- Freelance / AI Automation Projects & Lead Activity -->
        <section class="card stack">
          <div class="row-between">
            <div class="t-eyebrow">Projects, Skills & Lead-Gen</div>
            <button class="btn btn-secondary btn-sm" data-action="open-project-modal">${Icons.svg('plus', 14)} New Project</button>
          </div>
          <div class="stack-sm">
            ${(state.earningProjects || []).map((p) => `
              <div class="card" style="padding:13px;background:var(--bg-secondary);box-shadow:none;">
                <div class="row-between">
                  <div>
                    <div style="font-weight:700;font-size:14px;">${p.title}</div>
                    <div class="t-small">${p.category} · ${p.status}</div>
                  </div>
                  <span class="pill tabular">${p.deliverablesDone}/${p.deliverablesTotal} tasks</span>
                </div>
                <div class="row-between" style="margin-top:10px;">
                  <span class="t-small tabular">Leads contacted: <strong>${p.leadsContacted || 0}</strong></span>
                  <div class="row" style="gap:6px;">
                    <button class="chip" style="padding:4px 9px;min-height:28px;font-size:11.5px;" data-action="project-add-lead" data-id="${p.id}">+1 Lead</button>
                    <button class="chip active" style="padding:4px 9px;min-height:28px;font-size:11.5px;" data-action="project-add-deliv" data-id="${p.id}">+1 Deliverable</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Recent Money Ledger -->
        ${(state.moneyEntries || []).length ? `
          <section class="card stack-sm">
            <div class="t-eyebrow">Recent Entries</div>
            ${state.moneyEntries.slice(0, 6).map((m) => `
              <div class="row-between" style="padding:9px 11px;border-radius:10px;background:var(--bg-secondary);">
                <div>
                  <div style="font-weight:650;font-size:13.5px;">${m.label}</div>
                  <div class="t-small">${new Date(m.date).toLocaleDateString()} · ${m.source_type || 'manual'}</div>
                </div>
                <span class="pill ${m.type === 'income' ? 'pill-success' : 'pill-danger'} tabular">
                  ${m.type === 'income' ? '+' : '-'}₹${Number(m.amount).toLocaleString()}
                </span>
              </div>
            `).join('')}
          </section>
        ` : ''}
      ` : ''}

      ${sub === 'recovery' ? `
        <!-- Recovery & Approved Exceptions -->
        <section class="card stack">
          <div class="row-between">
            <div>
              <div class="t-eyebrow">Recovery & Sustainable Discipline</div>
              <h3 class="t-h3" style="margin-top:2px;">${todayRec ? `Logged: ${todayRec.sleepHours}h sleep` : 'Log Today’s Recovery'}</h3>
            </div>
            <button class="btn btn-primary btn-sm" data-action="open-recovery-modal">${todayRec ? 'Update' : 'Log Today'}</button>
          </div>
          ${todayRec ? `
            <div class="grid-3">
              <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
                <div class="t-small">Sleep</div>
                <div class="t-h3 tabular">${todayRec.sleepHours}h</div>
              </div>
              <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
                <div class="t-small">Energy</div>
                <div class="t-h3 tabular">${todayRec.energy}/5</div>
              </div>
              <div style="padding:10px;border-radius:12px;background:var(--bg-secondary);">
                <div class="t-small">Status</div>
                <div class="t-h3" style="font-size:13px;">${(PersonalOSData.EXCEPTIONS.find((x) => x.id === todayRec.exception) || { label: 'Normal' }).label}</div>
              </div>
            </div>
          ` : '<div class="t-small">Sleep, soreness, energy, and approved exceptions (Rest, Illness, Injury, Emergency). Protected days never count as failure in your Life Score.</div>'}
        </section>

        <!-- Optional Local-Only Private Habits (Non-Shaming + Optional PIN Lock) -->
        <section class="card stack">
          <div class="row-between">
            <div>
              <div class="t-eyebrow">Private Habit Reflections (Local-Only)</div>
              <h3 class="t-h3" style="margin-top:2px;">Calm Context & Adjustment</h3>
            </div>
            ${state.privatePinHash ? `<span class="pill">${Icons.svg('shield', 12)} PIN Protected</span>` : '<span class="pill">Local Only</span>'}
          </div>
          <div class="t-small">Zero shame, zero cloud upload. For any lapse or distraction, note the trigger context, pick one small adjustment, and resume cleanly.</div>

          ${pinLocked ? `
            <div class="stack-sm" style="padding:12px;border-radius:14px;background:var(--bg-secondary);text-align:center;">
              <div style="font-weight:650;font-size:13.5px;">Locked with your 4-digit PIN</div>
              <div class="row" style="justify-content:center;gap:8px;margin-top:4px;">
                <input id="private-pin-unlock-input" class="input" type="password" inputmode="numeric" maxlength="4" placeholder="Enter 4-digit PIN" style="max-width:160px;text-align:center;">
                <button class="btn btn-primary btn-sm" data-action="unlock-private-habits">Unlock</button>
              </div>
            </div>
          ` : `
            <div class="row" style="gap:8px;">
              <button class="btn btn-secondary btn-sm" style="flex:1;" data-action="open-private-habit-modal">+ Log Context & Adjustment</button>
              ${state.privatePinHash ? '<button class="btn btn-ghost btn-sm" data-action="lock-private-habits">Lock</button>' : ''}
            </div>
            ${(state.privateHabits || []).length ? `
              <div class="stack-sm">
                ${state.privateHabits.slice(0, 5).map((h) => `
                  <div style="padding:10px 12px;border-radius:12px;background:var(--bg-secondary);">
                    <div class="row-between">
                      <strong style="font-size:13px;">${h.habit}</strong>
                      <span class="t-small">${new Date(h.date).toLocaleDateString()}</span>
                    </div>
                    <div class="t-small" style="margin-top:3px;">Trigger: ${h.context}</div>
                    <div class="t-small" style="color:var(--text-primary);margin-top:2px;">Adjustment: ${h.adjustment}</div>
                  </div>
                `).join('')}
              </div>
            ` : '<div class="t-small">No private entries logged.</div>'}
          `}
        </section>
      ` : ''}

      ${sub === 'focus' ? `
        <!-- Transparent Focus Session Timer (No Abusive Lockout, Emergency Override Always Clear) -->
        <section class="card stack" style="text-align:center;">
          <div class="row-between">
            <span class="pill pill-accent">TRANSPARENT FOCUS</span>
            <span class="t-small">${focus.category}</span>
          </div>

          <div class="rest-ring-wrap" style="width:190px;height:190px;">
            <div class="rest-breath"></div>
            <div class="rest-time-text">
              <div class="rest-digits tabular" id="live-focus-timer" style="font-size:44px;">${String(fm).padStart(2, '0')}:${String(fs).padStart(2, '0')}</div>
              <div class="t-small" style="margin-top:4px;">${focus.running ? 'Deep Focus Active' : 'Ready'}</div>
            </div>
          </div>

          <div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap;">
            ${['JEE', 'DU SOL', 'Earning'].map((cat) => `
              <button class="chip ${focus.category === cat ? 'active' : ''}" data-action="focus-set-cat" data-cat="${cat}">${cat}</button>
            `).join('')}
          </div>
          <div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap;">
            ${[25, 45, 60].map((m) => `
              <button class="chip tabular" data-action="focus-set-mins" data-mins="${m}">${m} min</button>
            `).join('')}
          </div>

          <div class="row" style="gap:10px;">
            <button class="btn btn-primary" style="flex:1;" data-action="focus-toggle">
              ${focus.running ? `${Icons.svg('pause', 16)} Pause` : `${Icons.svg('play', 16)} Start Focus`}
            </button>
            <button class="btn btn-secondary" data-action="focus-end">End / Override</button>
          </div>
          <div class="t-small">Transparent focus mode: you are always in control with instant override.</div>
        </section>

        ${(() => {
          const ab = (state.appBlocker) || { autoDuringStudy: true, autoDuringWorkout: true, blockedPackages: ['com.instagram.android','com.google.android.youtube','com.snapchat.android','com.twitter.android','com.reddit.frontpage','com.facebook.katana','com.pubg.imobile','com.dts.freefiremax'], active: false, reason: '', endTimeMs: 0, nativeEnabled: false };
          const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
          const remMin = ab.active && ab.endTimeMs > Date.now() ? Math.max(1, Math.ceil((ab.endTimeMs - Date.now()) / 60000)) : 0;
          const presets = [
            { pkg: 'com.instagram.android', label: 'Instagram' },
            { pkg: 'com.google.android.youtube', label: 'YouTube' },
            { pkg: 'com.snapchat.android', label: 'Snapchat' },
            { pkg: 'com.twitter.android', label: 'X / Twitter' },
            { pkg: 'com.reddit.frontpage', label: 'Reddit' },
            { pkg: 'com.facebook.katana', label: 'Facebook' },
            { pkg: 'com.pubg.imobile', label: 'BGMI' },
            { pkg: 'com.dts.freefiremax', label: 'Free Fire' },
            { pkg: 'com.whatsapp', label: 'WhatsApp' },
            { pkg: 'org.telegram.messenger', label: 'Telegram' },
            { pkg: 'com.android.chrome', label: 'Chrome' }
          ];
          const pkgs = Array.isArray(ab.blockedPackages) ? ab.blockedPackages : [];
          return `
          <section class="card stack-sm" aria-label="App Blocker for Study and Workout">
            <div class="row-between">
              <div>
                <div class="t-label">STUDY & WORKOUT SHIELD</div>
                <div class="t-h3">App Blocker (Android Native)</div>
              </div>
              <span class="chip ${ab.active ? 'active' : ''}">${ab.active ? ('LOCKED ' + (remMin ? remMin + 'm' : 'ON')) : (ab.nativeEnabled ? 'READY' : (isNative ? 'SETUP NEEDED' : 'APK ONLY'))}</span>
            </div>

            ${isNative && !ab.nativeEnabled ? `
              <div class="card-inset stack-xs">
                <div class="t-small" style="color:var(--text-primary);font-weight:600;">1-Time Android Setup Required</div>
                <div class="t-small">Android Accessibility me <strong>APEX App Blocker</strong> ko ON karo, phir Study ya Workout shuru hote hi distracting apps automatic block ho jayenge.</div>
                <div class="row" style="gap:8px;margin-top:4px;">
                  <button class="btn btn-primary btn-sm" style="flex:1;" data-action="blocker-open-settings">Enable in Accessibility</button>
                  <button class="btn btn-secondary btn-sm" data-action="blocker-refresh">Check Status</button>
                </div>
              </div>
            ` : `
              <div class="t-small">${ab.active ? ('Blocking ' + pkgs.length + ' apps during <strong>' + (ab.reason || 'Focus Block') + '</strong>. Phone calls & APEX always stay unlocked.') : 'Auto-blocks distracting apps the moment you start a Study Focus Timer or Gym Workout session.'}</div>
            `}

            <div class="row" style="gap:8px;flex-wrap:wrap;">
              <button class="chip ${ab.autoDuringStudy ? 'active' : ''}" data-action="blocker-toggle-auto" data-field="autoDuringStudy">${ab.autoDuringStudy ? '✓ ' : ''}Auto-Block on Study</button>
              <button class="chip ${ab.autoDuringWorkout ? 'active' : ''}" data-action="blocker-toggle-auto" data-field="autoDuringWorkout">${ab.autoDuringWorkout ? '✓ ' : ''}Auto-Block on Workout</button>
            </div>

            <div class="stack-xs">
              <div class="t-label">APPS TO BLOCK (${pkgs.length} SELECTED)</div>
              <div class="row" style="gap:6px;flex-wrap:wrap;">
                ${presets.map((p) => `
                  <button class="chip ${pkgs.includes(p.pkg) ? 'active' : ''}" data-action="blocker-toggle-pkg" data-pkg="${p.pkg}">${p.label}</button>
                `).join('')}
              </div>
            </div>

            <div class="row" style="gap:8px;">
              <input id="custom-block-pkg" class="input" style="flex:1;" placeholder="Custom package (e.g. com.netflix.mediaclient)" />
              <button class="btn btn-secondary btn-sm" data-action="blocker-add-custom">Add</button>
            </div>

            <div class="row" style="gap:8px;">
              <button class="btn ${ab.active ? 'btn-secondary' : 'btn-primary'}" style="flex:1;" data-action="blocker-toggle-manual">
                ${ab.active ? 'Unlock All Apps Now' : 'Lock Selected Apps (45 min)'}
              </button>
              ${isNative && ab.nativeEnabled ? `<button class="btn btn-secondary btn-sm" data-action="blocker-open-settings">Settings</button>` : ''}
            </div>
          </section>`;
        })()}
      ` : ''}
    </div>
  `;
};
