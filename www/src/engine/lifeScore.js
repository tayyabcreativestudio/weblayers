/* ==========================================================================
   PROJECT APEX PERSONAL OS — Transparent 6-Pillar Life Score & Schedule Engine
   Formula is 100% inspectable · Raw inputs shown · Exceptions never penalized
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.LifeScore = (function () {
  function fmtMin(totalMin) {
    const h24 = Math.floor(totalMin / 60) % 24;
    const m = totalMin % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  // Detect overlaps or tight commute/prep buffers (<15 min) in daily schedule
  function analyzeSchedule(schedule) {
    const sorted = [...(schedule || [])].sort((a, b) => a.startMin - b.startMin);
    const warnings = [];
    for (let i = 0; i < sorted.length; i++) {
      const cur = sorted[i];
      if (cur.endMin <= cur.startMin) {
        warnings.push(`"${cur.label}" has an invalid time range.`);
      }
      if (i > 0) {
        const prev = sorted[i - 1];
        if (cur.startMin < prev.endMin) {
          warnings.push(`Overlap: "${prev.label}" & "${cur.label}".`);
        }
      }
      if (/prep|travel/i.test(cur.label) && (cur.endMin - cur.startMin) < 15) {
        warnings.push(`Tight buffer (${cur.endMin - cur.startMin} min) on "${cur.label}" — consider expanding if commute takes longer.`);
      }
    }
    const totalScheduledMins = sorted.reduce((s, b) => s + Math.max(0, b.endMin - b.startMin), 0);
    if (totalScheduledMins > 900) {
      warnings.push('Demanding load (>15 hrs scheduled). Sleep & recovery always outrank forcing every block.');
    }
    return { sorted, warnings };
  }

  function getNextBlock(schedule, nowDate) {
    const now = nowDate || new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    const sorted = [...(schedule || [])].sort((a, b) => a.startMin - b.startMin);
    const active = sorted.find((b) => curMin >= b.startMin && curMin < b.endMin);
    if (active) return { state: 'now', block: active };
    const upcoming = sorted.find((b) => b.startMin > curMin);
    if (upcoming) return { state: 'next', block: upcoming };
    return { state: 'quiet', block: sorted[0] || null };
  }

  // Transparent 6-Pillar Life Score for a given dateKey (YYYY-MM-DD)
  function computeDaily(state, dateKey) {
    const { Progress } = window.APEX;
    const todayRec = (state.recoveryLogs || []).find((r) => Progress.toDateKey(r.date) === dateKey);
    const exception = (todayRec && todayRec.exception) || 'none';
    const isProtectedDay = exception !== 'none';

    // 1. JEE (target: 180+ min study today = 100%)
    const jeeMins = (state.studySessions || [])
      .filter((s) => s.course === 'JEE' && Progress.toDateKey(s.date) === dateKey)
      .reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
    const jeeScore = isProtectedDay ? 100 : Math.min(100, Math.round((jeeMins / 180) * 100));

    // 2. DU SOL (target: 45+ min study today = 100%)
    const duMins = (state.studySessions || [])
      .filter((s) => s.course === 'DU SOL' && Progress.toDateKey(s.date) === dateKey)
      .reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);
    const duScore = isProtectedDay ? 100 : Math.min(100, Math.round((duMins / 45) * 100));

    // 3. Fitness (workout OR run OR 6000+ steps = 100%; partial credit)
    const gymToday = (state.workouts || []).some((w) => Progress.toDateKey(w.date) === dateKey);
    const runKmToday = (state.runs || [])
      .filter((r) => Progress.toDateKey(r.date) === dateKey)
      .reduce((s, r) => s + (Number(r.distanceKm) || 0), 0);
    const stepsToday = (state.stepsByDate && state.stepsByDate[dateKey]) || 0;
    const isSunday = new Date(dateKey + 'T12:00:00').getDay() === 0;
    let fitnessScore = 0;
    if (isProtectedDay || isSunday || gymToday || runKmToday >= 2) fitnessScore = 100;
    else fitnessScore = Math.min(100, Math.round((stepsToday / 6000) * 70 + (runKmToday / 2) * 30));

    // 4. Earning / Projects (schedule block done OR focus session OR money/lead entry)
    const earningBlocksDone = (state.schedule || [])
      .filter((b) => b.category === 'Earning' && (b.doneDates || []).includes(dateKey)).length;
    const earningFocus = (state.focusSessions || [])
      .filter((f) => f.category === 'Earning' && Progress.toDateKey(f.date) === dateKey).length;
    const earningScore = isProtectedDay ? 100 : Math.min(100, (earningBlocksDone + earningFocus) > 0 ? 100 : 0);

    // 5. Discipline (schedule blocks completed + focus sessions)
    const totalBlocks = Math.max(1, (state.schedule || []).length);
    const doneBlocks = (state.schedule || []).filter((b) => (b.doneDates || []).includes(dateKey)).length;
    const focusMins = (state.focusSessions || [])
      .filter((f) => Progress.toDateKey(f.date) === dateKey)
      .reduce((s, f) => s + (Number(f.minutes) || 0), 0);
    const disciplineScore = isProtectedDay
      ? 100
      : Math.min(100, Math.round((doneBlocks / Math.min(8, totalBlocks)) * 75 + Math.min(25, (focusMins / 45) * 25)));

    // 6. Recovery (sleep >= 7h + hydration >= 8 glasses + recovery check-in)
    const sleepHrs = todayRec ? Number(todayRec.sleepHours) || 0 : 0;
    const water = (state.hydrationByDate && state.hydrationByDate[dateKey]) || 0;
    const recoveryScore = isProtectedDay
      ? 100
      : Math.min(100, Math.round(Math.min(60, (sleepHrs / 7.5) * 60) + Math.min(40, (water / 8) * 40)));

    const pillars = [
      { id: 'jee', label: 'JEE', weight: 0.25, score: jeeScore, raw: `${jeeMins} min / 180 min target` },
      { id: 'dusol', label: 'DU SOL', weight: 0.15, score: duScore, raw: `${duMins} min / 45 min target` },
      { id: 'fitness', label: 'Fitness', weight: 0.20, score: fitnessScore, raw: gymToday ? 'Gym completed' : `${runKmToday.toFixed(1)} km run · ${stepsToday} steps` },
      { id: 'earning', label: 'Earning', weight: 0.15, score: earningScore, raw: `${earningBlocksDone} blocks · ${earningFocus} focus` },
      { id: 'discipline', label: 'Discipline', weight: 0.15, score: disciplineScore, raw: `${doneBlocks} schedule blocks · ${focusMins}m focus` },
      { id: 'recovery', label: 'Recovery', weight: 0.10, score: recoveryScore, raw: `${sleepHrs || '—'}h sleep · ${water}/10 water` }
    ];

    const total = Math.round(pillars.reduce((sum, p) => sum + p.score * p.weight, 0));

    return {
      total,
      exception,
      isProtectedDay,
      pillars,
      formulaText: '0.25·JEE + 0.15·DU SOL + 0.20·Fitness + 0.15·Earning + 0.15·Discipline + 0.10·Recovery (Approved Rest/Illness/Injury/Emergency = Protected)'
    };
  }

  return { fmtMin, analyzeSchedule, getNextBlock, computeDaily };
})();
