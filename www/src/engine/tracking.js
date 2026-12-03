/* ==========================================================================
   PROJECT APEX — APEX Flow Tracking Engine, Audio/Haptics & Motion Sensor
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.Tracking = (function () {
  let audioCtx = null;

  function ensureAudio() {
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
    } catch (_) {}
  }

  function playTone(type, enabled) {
    if (!enabled) return;
    ensureAudio();
    if (!audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      if (type === 'tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'start') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.09);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'complete') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        osc.frequency.setValueAtTime(783.99, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.45);
      } else if (type === 'restDone') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.start(now);
        osc.stop(now + 0.4);
      }
    } catch (_) {}
  }

  function vibrate(pattern, enabled) {
    if (!enabled) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  // Smart effort-based load recommendation (never auto-changes weight without user confirmation)
  function getLoadRecommendation(effort, currentWeightKg, equipment) {
    const isBodyweight = currentWeightKg === 0 && /mat|body/i.test(equipment || '');
    const step = currentWeightKg >= 40 ? 2.5 : (currentWeightKg >= 15 ? 2.5 : 1.25);

    if (effort === 'comfortable') {
      if (isBodyweight) {
        return {
          action: 'maintain',
          label: 'Smooth control',
          suggestion: 'Felt controlled. Add 2–3 seconds of tempo or 1–2 reps on the next set.',
          suggestedWeight: currentWeightKg
        };
      }
      const next = Math.round((currentWeightKg + step) * 4) / 4;
      return {
        action: 'increase',
        label: `Suggest +${step} kg`,
        suggestion: `Set felt comfortable. Consider nudging up to ${next} kg if your form stayed crisp.`,
        suggestedWeight: next
      };
    }

    if (effort === 'challenging') {
      return {
        action: 'keep',
        label: 'Hold current load',
        suggestion: 'Right in the productive growth zone. Keep the same load and focus on clean range of motion.',
        suggestedWeight: currentWeightKg
      };
    }

    // maximum
    if (isBodyweight || currentWeightKg <= 2.5) {
      return {
        action: 'reduce',
        label: 'Take full rest',
        suggestion: 'Maximum effort reached. Use the full rest window and prioritize clean form—never push through pain.',
        suggestedWeight: currentWeightKg
      };
    }
    const reduced = Math.max(0, Math.round((currentWeightKg - step) * 4) / 4);
    return {
      action: 'reduce',
      label: `Suggest -${step} kg`,
      suggestion: `Near max effort. Consider trimming to ${reduced} kg on the next set to protect form quality.`,
      suggestedWeight: reduced
    };
  }

  // Readiness conservative guidance
  function getReadinessAdvice(state) {
    if (state === 'fresh') {
      return {
        title: 'Ready to progress',
        text: 'Energy feels high today. Focus on crisp technique and consider a small load increase where last session felt comfortable.'
      };
    }
    if (state === 'tired') {
      return {
        title: 'Conservative session suggested',
        text: 'Feeling fatigued. Keep weights 5–10% lighter or drop 1 set per exercise, prioritize smooth form, and never train through pain.'
      };
    }
    return {
      title: 'Steady execution',
      text: 'Follow your planned sets and target rep ranges with controlled tempo and full rest intervals.'
    };
  }

  // Parse representative rep number for estimated 1RM (strictly labeled as planned target unless user verifies)
  function parseRepTargetMidpoint(repTarget) {
    if (!repTarget) return 10;
    const nums = String(repTarget).match(/\d+/g);
    if (!nums || !nums.length) return 10;
    if (nums.length >= 2) return Math.round((Number(nums[0]) + Number(nums[1])) / 2);
    return Number(nums[0]);
  }

  // Optional DeviceMotion rhythm monitor (honest, offline, never claims exact rep counting)
  function createMotionMonitor(onPulse) {
    let active = false;
    let lastPeak = 0;
    let cycles = 0;

    function handler(ev) {
      const acc = ev.accelerationIncludingGravity || ev.acceleration;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = Date.now();
      if (Math.abs(mag - 9.81) > 2.4 && now - lastPeak > 1100) {
        lastPeak = now;
        cycles += 1;
        if (onPulse) onPulse(cycles);
      }
    }

    return {
      isSupported: typeof window !== 'undefined' && 'DeviceMotionEvent' in window,
      async start() {
        if (!this.isSupported || active) return false;
        try {
          if (typeof DeviceMotionEvent.requestPermission === 'function') {
            const res = await DeviceMotionEvent.requestPermission();
            if (res !== 'granted') return false;
          }
          cycles = 0;
          window.addEventListener('devicemotion', handler);
          active = true;
          return true;
        } catch (_) {
          return false;
        }
      },
      stop() {
        if (!active) return;
        window.removeEventListener('devicemotion', handler);
        active = false;
      },
      getCycles() { return cycles; }
    };
  }

  return {
    playTone,
    vibrate,
    getLoadRecommendation,
    getReadinessAdvice,
    parseRepTargetMidpoint,
    createMotionMonitor
  };
})();
