/* ==========================================================================
   PROJECT APEX PERSONAL OS v4.0 GOLD — Offline Voice, Local AI & Model Setup
   100% Honest Working Controls Only (Zero Dead Buttons · Zero TTS)
   ========================================================================== */
window.APEX = window.APEX || {};
window.APEX.Screens = window.APEX.Screens || {};

window.APEX.Screens.AssistantModal = function (state, ui) {
  const { Icons, AIVoice } = window.APEX;
  const v = ui.voice || {
    tab: 'voice',
    mode: 'tap',
    status: 'idle',
    transcript: '',
    pendingAction: null,
    lastResponseText: '',
    sessionElapsedSec: 0,
    continuousPaused: false,
    vadLevel: 0
  };
  const activeTab = v.tab || 'voice';
  const caps = AIVoice.getNativeCapabilities();
  const isRec = v.status === 'recording';
  const cfg = state.aiConfig || { activeLlm: 'none', activeAsr: 'none', installedModels: {} };
  const installedLlm = cfg.installedModels && cfg.installedModels['gemma-2b-litert'];

  return `
    <div class="stack">
      <div class="row-between">
        <div>
          <div class="t-eyebrow">Local AI & Offline Voice · Text-Only (Zero TTS)</div>
          <h2 class="t-h2" style="margin-top:2px;">Voice & Advisor</h2>
        </div>
        <button class="btn-icon" data-action="close-modal" aria-label="Close assistant">${Icons.svg('x', 18)}</button>
      </div>

      <!-- Modal Sub-Tabs -->
      <div class="grid-3" role="tablist">
        <button class="chip ${activeTab === 'voice' ? 'active' : ''}" style="text-align:center;" data-action="voice-set-tab" data-vtab="voice">Voice / Chat</button>
        <button class="chip ${activeTab === 'models' ? 'active' : ''}" style="text-align:center;" data-action="voice-set-tab" data-vtab="models">AI Setup</button>
        <button class="chip ${activeTab === 'audit' ? 'active' : ''}" style="text-align:center;" data-action="voice-set-tab" data-vtab="audit">Audit (${(state.auditLog || []).length})</button>
      </div>

      ${activeTab === 'voice' ? `
        <!-- Honest Active Engine Status -->
        <div class="row-wrap">
          <span class="pill">Voice: ${caps.hasNativeBridge ? 'Android On-Device Speech' : 'Browser / Text'}</span>
          <span class="pill ${installedLlm && installedLlm.nativeLoaded ? 'pill-success' : ''}">AI: ${installedLlm && installedLlm.nativeLoaded ? `MediaPipe (${installedLlm.fileName})` : 'Built-In Offline Coach'}</span>
        </div>

        <!-- Mode Switcher: Tap-to-Talk vs Continuous Foreground -->
        <div class="grid-2" role="tablist">
          <button class="chip ${v.mode === 'tap' ? 'active' : ''}" style="text-align:center;" data-action="voice-set-mode" data-mode="tap">Tap-to-Talk</button>
          <button class="chip ${v.mode === 'continuous' ? 'active' : ''}" style="text-align:center;" data-action="voice-set-mode" data-mode="continuous">Continuous (Foreground)</button>
        </div>

        <!-- Recording State & Live Mic VAD -->
        <div class="card stack-sm" style="background:${isRec ? 'var(--danger-dim)' : 'var(--bg-secondary)'};border-color:${isRec ? 'var(--danger)' : 'var(--border-subtle)'};">
          <div class="row-between">
            <div class="row" style="gap:8px;">
              <span class="status-dot" style="background:${isRec ? 'var(--danger)' : 'var(--text-muted)'};"></span>
              <strong style="font-size:13px;">${isRec ? (v.mode === 'continuous' ? `LISTENING (${v.sessionElapsedSec}s)` : 'LISTENING · SPEAK NOW') : 'Mic Idle · No hidden wake word'}</strong>
            </div>
            <span class="t-small">${caps.hasNativeBridge ? 'Moto G84 Native' : 'Offline Ready'}</span>
          </div>

          ${isRec ? `
            <div class="stack-sm" style="margin-top:2px;">
              <div class="row-between"><span class="t-small">Live Mic Level</span><span class="t-small tabular" id="live-vad-pct">${v.vadLevel || 0}%</span></div>
              <div class="cadence-bar"><div class="cadence-fill" id="live-vad-bar" style="width:${v.vadLevel || 0}%;background:var(--danger);"></div></div>
            </div>
          ` : ''}

          <div class="row" style="gap:8px;margin-top:4px;">
            ${v.mode === 'tap' ? `
              <button class="btn ${isRec ? 'btn-danger' : 'btn-primary'} btn-sm btn-full" data-action="voice-toggle-mic">
                ${Icons.svg('mic', 15)} ${isRec ? 'Stop & Review Transcript' : 'Tap to Speak'}
              </button>
            ` : `
              ${!isRec && !v.continuousPaused ? `
                <button class="btn btn-primary btn-sm btn-full" data-action="voice-toggle-mic">${Icons.svg('mic', 15)} Start Continuous Session</button>
              ` : `
                <button class="btn btn-secondary btn-sm" style="flex:1;" data-action="voice-continuous-pause">${v.continuousPaused ? 'Resume' : 'Pause'}</button>
                <button class="btn btn-danger btn-sm" style="flex:1;" data-action="voice-continuous-end">End Session</button>
              `}
            `}
          </div>
          <div class="t-small">Raw audio stays temporary and is never saved. Zero TTS, zero cloud fallback.</div>
        </div>

        <!-- Quick Hinglish / English Commands -->
        <div class="chip-strip">
          ${[
            'What is my Life Score?',
            'Give me coaching advice',
            'Log 60 min JEE Physics',
            'Add 2 glass water',
            'Start focus 45',
            'Start workout'
          ].map((cmd) => `
            <button class="chip" style="font-size:11.5px;padding:5px 10px;min-height:28px;" data-action="voice-quick-fill" data-cmd="${cmd}">${cmd}</button>
          `).join('')}
        </div>

        <!-- Transcript Review / Direct Command -->
        <div class="stack-sm">
          <label class="t-eyebrow" for="voice-transcript-input">Transcript Review (Edit before submitting)</label>
          <textarea id="voice-transcript-input" class="input" rows="2" placeholder='Speak or type: "Log 60 min JEE Physics", "Add 2 glass water", "Start focus 45", or ask anything...'>${(v.transcript || '').replace(/</g, '&lt;')}</textarea>
          <div class="row" style="gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" data-action="voice-submit-transcript">Submit Command</button>
            <button class="btn btn-secondary btn-sm" data-action="voice-discard-transcript">Discard</button>
          </div>
        </div>

        <!-- Mandatory Confirmation Card -->
        ${v.pendingAction ? `
          <div class="card stack-sm" style="border:1.5px solid var(--accent);">
            <div class="row-between">
              <span class="pill pill-warning">CONFIRMATION REQUIRED</span>
              <span class="t-small">ai_suggestion</span>
            </div>
            <div style="font-weight:700;font-size:14.5px;">${v.pendingAction.summary}</div>
            <pre style="margin:0;padding:8px 10px;border-radius:10px;background:var(--bg-secondary);font-size:11.5px;overflow-x:auto;">${JSON.stringify({ intent: v.pendingAction.intent, payload: v.pendingAction.payload }, null, 2)}</pre>
            <div class="row" style="gap:8px;margin-top:4px;">
              <button class="btn btn-primary btn-sm" style="flex:1;" data-action="voice-approve-action">Approve & Execute</button>
              <button class="btn btn-secondary btn-sm" data-action="voice-reject-action">Reject</button>
            </div>
          </div>
        ` : ''}

        ${v.lastResponseText ? `
          <div class="coach-strip">
            <div class="t-eyebrow" style="color:var(--text-primary);">Text-Only Advisor Reply</div>
            <div style="font-size:13.5px;margin-top:4px;white-space:pre-line;">${v.lastResponseText}</div>
          </div>
        ` : ''}
      ` : ''}

      ${activeTab === 'models' ? `
        <!-- 1. Offline Voice Status -->
        <div class="card stack-sm" style="padding:14px;background:var(--bg-secondary);box-shadow:none;">
          <div class="row-between">
            <div style="font-weight:700;font-size:14px;">1. Offline Voice (Android On-Device Speech)</div>
            <span class="pill pill-success">Built-In</span>
          </div>
          <div class="t-small">Uses Moto G84’s native offline SpeechRecognizer (zero extra APK bloat, zero TTS). For 100% airplane-mode Hindi/English voice, enable offline packs once in: <strong>Android Settings → System → Languages → On-device speech recognition</strong>.</div>
          <button class="btn btn-secondary btn-sm" data-action="setup-request-mic">Verify Mic Permission</button>
        </div>

        <!-- 2. Real MediaPipe Offline Neural AI (.task ONLY — zero confusing fake .gguf buttons!) -->
        <div class="card stack-sm" style="padding:14px;border:1.5px solid var(--accent);">
          <div class="row-between">
            <div style="font-weight:700;font-size:14px;">2. Offline Neural AI (Google MediaPipe GenAI)</div>
            <span class="pill ${installedLlm && installedLlm.nativeLoaded ? 'pill-success' : 'pill-accent'}">${installedLlm && installedLlm.nativeLoaded ? 'Loaded' : 'Ready'}</span>
          </div>
          <div class="t-small">Compiled natively inside your APK (<code>tasks-genai:0.10.27</code>). Supports <strong>MediaPipe <code>.task</code> models only</strong> (NOT <code>.gguf</code>).</div>
          <div class="t-small">Recommended for Moto G84 (12 GB RAM): <strong>Gemma 3 1B IT INT4 (<code>gemma3-1b-it-int4.task</code>, ~528 MB)</strong> from HuggingFace <code>litert-community/Gemma3-1B-IT</code> (Gemma Terms of Use).</div>
          ${installedLlm ? `
            <div style="padding:8px 10px;border-radius:10px;background:var(--success-dim);color:var(--success);font-size:12px;font-weight:600;">
              Verified & Loaded: ${installedLlm.fileName} (${installedLlm.sizeMB} MB · SHA-256: ${installedLlm.sha256.slice(0, 12)}…)
            </div>
          ` : ''}
          <button class="btn btn-primary btn-sm" data-action="native-load-llm">Load Gemma .task Model from Phone</button>
        </div>

        <div class="t-small">Note: Even without downloading a <code>.task</code> model, APEX’s built-in offline coach handles all study, gym, water, steps, recovery, focus, and money commands 100% offline.</div>
      ` : ''}

      ${activeTab === 'audit' ? `
        <div class="stack-sm">
          <div class="t-eyebrow">Typed Command Audit Trail (${(state.auditLog || []).length})</div>
          <div class="t-small">Every approved or rejected AI/Voice command is logged locally with provenance.</div>
          ${(state.auditLog || []).length ? state.auditLog.slice(0, 15).map((a) => `
            <div style="padding:9px 11px;border-radius:10px;background:var(--bg-secondary);">
              <div class="row-between">
                <strong style="font-size:13px;">${a.action}</strong>
                <span class="pill" style="padding:2px 8px;font-size:10.5px;">${a.source_type}</span>
              </div>
              <div class="t-small">${new Date(a.timestamp).toLocaleString()}</div>
            </div>
          `).join('') : '<div class="t-small">No audit events recorded yet.</div>'}
        </div>
      ` : ''}
    </div>
  `;
};
