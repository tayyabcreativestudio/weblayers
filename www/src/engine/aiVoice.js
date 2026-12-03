/* ==========================================================================
   PROJECT APEX PERSONAL OS — Local AI Advisor & Offline Voice ASR Engine
   - Real Mic AudioCapture + Energy VAD (RMS) for Tap-to-Talk & Continuous Foreground
   - Model Catalog (whisper.cpp, sherpa-onnx, Gemma 2B, Qwen 1.5B, Llama 3.2 1B)
   - Single active ASR + Single active LLM enforcement · SHA-256 verification
   - ZERO TTS · ZERO spoken AI · ZERO hidden mic · ZERO cloud fallback
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.AIVoice = (function () {
  const ALLOWLISTED_COMMANDS = [
    'query_life_score',
    'query_today_plan',
    'query_coach_advice',
    'query_greeting',
    'log_study_session',
    'log_water',
    'log_steps',
    'log_recovery',
    'log_expense',
    'log_income',
    'open_run',
    'start_focus',
    'start_workout',
    'toggle_app_blocker'
  ];

  // Verified Model Registry (sizes, licences & sources shown BEFORE user downloads/imports)
  const ASR_MODELS = [
    {
      id: 'whisper-tiny-multilingual',
      runtime: 'whisper.cpp',
      name: 'Whisper Tiny (Multilingual)',
      languages: 'Hindi, English, Hinglish (turn-based VAD)',
      sizeLabel: '~75 MB (Q5_1 / F16)',
      ramEst: '~260 MB RAM',
      licence: 'MIT License',
      streaming: false,
      sourceUrl: 'https://github.com/ggml-org/whisper.cpp',
      fileExt: '.bin'
    },
    {
      id: 'whisper-base-multilingual',
      runtime: 'whisper.cpp',
      name: 'Whisper Base (Multilingual)',
      languages: 'Hindi, English, Hinglish (higher accuracy, turn-based VAD)',
      sizeLabel: '~142 MB',
      ramEst: '~390 MB RAM',
      licence: 'MIT License',
      streaming: false,
      sourceUrl: 'https://github.com/ggml-org/whisper.cpp',
      fileExt: '.bin'
    },
    {
      id: 'sherpa-onnx-hi-en',
      runtime: 'sherpa-onnx',
      name: 'Sherpa-ONNX Offline Multilingual',
      languages: 'Hindi + English (verify exact model card before install)',
      sizeLabel: '~90–180 MB (int8 ONNX)',
      ramEst: '~280 MB RAM',
      licence: 'Apache 2.0',
      streaming: true,
      sourceUrl: 'https://k2-fsa.github.io/sherpa/onnx/',
      fileExt: '.onnx'
    }
  ];

  const LLM_MODELS = [
    {
      id: 'gemma-2b-litert',
      runtime: 'LiteRT-LM',
      name: 'Gemma 2B-Class (Mobile Quantized)',
      quant: 'INT4 / Q4',
      sizeLabel: '~1.3 GB',
      ramEst: '~2.2 GB peak RAM',
      licence: 'Gemma Terms of Use',
      sourceUrl: 'https://developers.google.com/edge/litert-lm',
      fileExt: '.task'
    },
    {
      id: 'qwen-1.5b-q4',
      runtime: 'llama.cpp',
      name: 'Qwen 2.5 1.5B Instruct (Q4_K_M)',
      quant: 'Q4_K_M GGUF',
      sizeLabel: '~1.0 GB',
      ramEst: '~1.8 GB peak RAM',
      licence: 'Apache 2.0',
      sourceUrl: 'https://qwenlm.github.io/',
      fileExt: '.gguf'
    },
    {
      id: 'llama-3.2-1b-q4',
      runtime: 'llama.cpp',
      name: 'Llama 3.2 1B Instruct (Q4_K_M)',
      quant: 'Q4_K_M GGUF',
      sizeLabel: '~0.8 GB',
      ramEst: '~1.4 GB peak RAM',
      licence: 'Llama 3.2 Community License',
      sourceUrl: 'https://www.llama.com/',
      fileExt: '.gguf'
    }
  ];

  // Offline deterministic Hinglish + English local intent parser (advisor-only, never mutates DB directly)
  function parseCommand(transcript) {
    const raw = (transcript || '').trim();
    const lower = raw.toLowerCase();
    if (!raw) return { ok: false, error: 'Empty input. Speak or type a command.' };

    // Read-only advisor & status queries
    if (/(can you hear|sun rahe|hello|hi\b|hey|namaste|kya haal|kaise ho|who are you|help)/i.test(lower)) {
      return { ok: true, intent: 'query_greeting', requiresConfirmation: false, payload: {}, summary: 'Conversational check-in' };
    }
    if (/(block apps|block distracting|start app blocker|app blocker on|enable app blocker)/i.test(lower)) {
      const bm = lower.match(/(\d+)/);
      const mins = bm ? Math.min(240, Math.max(5, Number(bm[1]))) : 45;
      return {
        ok: true,
        intent: 'toggle_app_blocker',
        requiresConfirmation: true,
        payload: { active: true, durationMinutes: mins, reason: 'Voice Study/Workout Block' },
        summary: `Lock distracting apps for ${mins} min`
      };
    }
    if (/(unblock apps|stop app blocker|app blocker off|disable app blocker|unlock apps)/i.test(lower)) {
      return {
        ok: true,
        intent: 'toggle_app_blocker',
        requiresConfirmation: true,
        payload: { active: false, durationMinutes: 0, reason: '' },
        summary: 'Unlock all blocked apps now'
      };
    }
    if (/(start workout|gym start|begin workout|workout shuru)/i.test(lower)) {
      return { ok: true, intent: 'start_workout', requiresConfirmation: true, payload: { dayIndex: new Date().getDay() }, summary: 'Launch today’s APEX Flow gym workout session' };
    }
    if (/(start focus|focus session|pomodoro|focus shuru)/i.test(lower)) {
      const fm = lower.match(/(\d+)/);
      const mins = fm ? Math.max(5, Math.min(120, Number(fm[1]))) : 25;
      return { ok: true, intent: 'start_focus', requiresConfirmation: true, payload: { minutes: mins, category: /du sol/i.test(lower) ? 'DU SOL' : (/earn/i.test(lower) ? 'Earning' : 'JEE') }, summary: `Start ${mins}-minute Focus session` };
    }
    if (/(start run|running|run tracker|daud)/i.test(lower)) {
      return { ok: true, intent: 'open_run', requiresConfirmation: true, payload: {}, summary: 'Open Offline GPS Running Tracker' };
    }
    if (/(life score|score|kaisa raha|progress summary)/i.test(lower)) {
      return { ok: true, intent: 'query_life_score', requiresConfirmation: false, payload: {}, summary: 'Read today’s transparent Life Score breakdown' };
    }
    if (/(today|aaj ka plan|schedule|next block|kya karna)/i.test(lower)) {
      return { ok: true, intent: 'query_today_plan', requiresConfirmation: false, payload: {}, summary: 'Read today’s schedule & next block' };
    }
    if (/(advise|advice|suggest|coach|batao|weak|fatigue|tired|plan check|review)/i.test(lower)) {
      return { ok: true, intent: 'query_coach_advice', requiresConfirmation: false, payload: { question: raw }, summary: 'Generate grounded offline coaching advice from your local data' };
    }

    const numMatch = lower.match(/(\d+(?:\.\d+)?)/);
    const num = numMatch ? Number(numMatch[1]) : null;

    if (/(jee|physics|chemistry|maths|du sol|dusol|study|padha|padhai)/i.test(lower) && num && num > 0 && num <= 600) {
      const course = /(du sol|dusol|sem 1|college)/i.test(lower) ? 'DU SOL' : 'JEE';
      const isHours = /\b(hr|hrs|hour|hours|ghanta|ghante)\b/i.test(lower);
      const minutes = Math.round(isHours ? num * 60 : num);
      let subject = course === 'JEE' ? 'Physics' : 'CS Core (Sem 1)';
      if (/chem/i.test(lower)) subject = 'Chemistry';
      else if (/math/i.test(lower)) subject = course === 'JEE' ? 'Mathematics' : 'Math Minor (Sem 1)';
      return {
        ok: true,
        intent: 'log_study_session',
        requiresConfirmation: true,
        payload: { course, subject, minutes, notes: raw, source_type: 'ai_suggestion' },
        summary: `Log ${minutes} min ${course} (${subject}) study session`
      };
    }

    if (/(water|paani|pani|glass|hydrat)/i.test(lower)) {
      const glasses = num && num >= 1 && num <= 10 ? Math.round(num) : 1;
      return {
        ok: true,
        intent: 'log_water',
        requiresConfirmation: true,
        payload: { delta: glasses, source_type: 'ai_suggestion' },
        summary: `Add +${glasses} glass${glasses > 1 ? 'es' : ''} of water to today’s hydration`
      };
    }

    if (/(step|kadam|walk)/i.test(lower) && num && num >= 100 && num <= 30000) {
      return {
        ok: true,
        intent: 'log_steps',
        requiresConfirmation: true,
        payload: { delta: Math.round(num), source_type: 'ai_suggestion' },
        summary: `Add +${Math.round(num)} steps to today’s movement log`
      };
    }

    if (/(sleep|slept|neend|soya|recovery)/i.test(lower) && num && num >= 1 && num <= 16) {
      return {
        ok: true,
        intent: 'log_recovery',
        requiresConfirmation: true,
        payload: { sleepHours: num, energy: 3, soreness: 2, fatigue: 2, exception: 'none', source_type: 'ai_suggestion' },
        summary: `Log ${num} hrs sleep in today’s Recovery entry`
      };
    }

    if (/(spent|expense|kharch|kharcha|paid)/i.test(lower) && num && num > 0) {
      return {
        ok: true,
        intent: 'log_expense',
        requiresConfirmation: true,
        payload: { type: 'expense', amount: num, label: raw.slice(0, 48), source_type: 'ai_suggestion' },
        summary: `Log ₹${num} expense entry`
      };
    }
    if (/(earned|income|kamaya|client paid|received)/i.test(lower) && num && num > 0) {
      return {
        ok: true,
        intent: 'log_income',
        requiresConfirmation: true,
        payload: { type: 'income', amount: num, label: raw.slice(0, 48), source_type: 'ai_suggestion' },
        summary: `Log ₹${num} income entry`
      };
    }

    return {
      ok: false,
      error: 'Command ambiguous or outside allowlisted actions. Try: "Log 60 min JEE Physics", "Add 2 glass water", "Slept 7.5 hours", "Spent 200 lunch", "Give me coaching advice", or "What is my Life Score?"'
    };
  }

  // Grounded offline local advisor response (reads ONLY real IndexedDB state — never invents data)
  function generateLocalCoachingText(state, todayKey) {
    const { LifeScore, Progress } = window.APEX;
    const score = LifeScore.computeDaily(state, todayKey);
    const sched = LifeScore.analyzeSchedule(state.schedule);
    const weakTopics = (state.studyTopics || []).filter((t) => t.weak);
    const todayRec = (state.recoveryLogs || []).find((r) => Progress.toDateKey(r.date) === todayKey);

    const lines = [];
    lines.push(`Life Score: ${score.total}/100${score.isProtectedDay ? ` (Protected: ${score.exception})` : ''}.`);

    const lowest = [...score.pillars].sort((a, b) => a.score - b.score)[0];
    if (!score.isProtectedDay && lowest) {
      lines.push(`Lowest pillar right now: ${lowest.label} (${lowest.score}% — ${lowest.raw}). Focus your next 45-min block here.`);
    }
    if (weakTopics.length) {
      lines.push(`Flagged weak topics (${weakTopics.length}): ${weakTopics.slice(0, 3).map((t) => `${t.course} ${t.title}`).join(', ')}.`);
    }
    if (todayRec && Number(todayRec.sleepHours) < 7) {
      lines.push(`Sleep logged at ${todayRec.sleepHours}h — keep gym intensity controlled and prioritize 9:15 PM sleep target.`);
    }
    if (sched.warnings.length) {
      lines.push(`Schedule note: ${sched.warnings[0]}`);
    }
    lines.push('Reminder: Advisor is text-only and cannot modify your schedule or records without your approval.');
    return lines.join('\n');
  }

  function validateSchema(parsed) {
    if (!parsed || !parsed.ok) return { valid: false, reason: (parsed && parsed.error) || 'Invalid command' };
    if (!ALLOWLISTED_COMMANDS.includes(parsed.intent)) {
      return { valid: false, reason: `Blocked: "${parsed.intent}" is not an allowlisted use case.` };
    }
    return { valid: true };
  }

  function getNativeCapabilities() {
    const cap = window.Capacitor && window.Capacitor.Plugins && (window.Capacitor.Plugins.ApexNative || window.Capacitor.Plugins.NativeIntelligence);
    return {
      hasNativeBridge: !!cap,
      nativePlugin: cap || null,
      hasBrowserSpeech: typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition),
      hasMicApi: typeof navigator !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)
    };
  }

  // Real Live Microphone Energy VAD (RMS amplitude meter — never faked!)
  async function startLiveMicVAD(onLevel, onSilenceEndpoint, silenceMs = 1400) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return null;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const src = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);

    let spoke = false;
    let lastSpeechTs = Date.now();
    let stopped = false;

    const timer = setInterval(() => {
      if (stopped) return;
      analyser.getByteTimeDomainData(buf);
      let sumSq = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / buf.length);
      const pct = Math.min(100, Math.round(rms * 360));
      if (onLevel) onLevel(pct);
      if (rms > 0.045) {
        spoke = true;
        lastSpeechTs = Date.now();
      } else if (spoke && Date.now() - lastSpeechTs >= silenceMs) {
        spoke = false;
        if (onSilenceEndpoint) onSilenceEndpoint();
      }
    }, 100);

    return {
      stop() {
        stopped = true;
        clearInterval(timer);
        stream.getTracks().forEach((t) => t.stop());
        try { ctx.close(); } catch (_) {}
      }
    };
  }

  return {
    ALLOWLISTED_COMMANDS,
    ASR_MODELS,
    LLM_MODELS,
    parseCommand,
    generateLocalCoachingText,
    validateSchema,
    getNativeCapabilities,
    startLiveMicVAD
  };
})();
