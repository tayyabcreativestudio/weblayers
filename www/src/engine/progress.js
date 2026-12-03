/* ==========================================================================
   PROJECT APEX — Progress, PR Detection & Analytics Engine
   Strictly computes from actual stored IndexedDB sessions (zero fake history)
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.Progress = (function () {
  function toDateKey(d) {
    const dt = new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function estimate1RM(weightKg, reps) {
    if (!weightKg || weightKg <= 0) return 0;
    const r = Math.max(1, Math.min(30, reps || 1));
    if (r === 1) return weightKg;
    return Math.round(weightKg * (1 + r / 30) * 10) / 10;
  }

  function getWeeklyStats(workouts) {
    const now = new Date();
    // Monday-anchored current week
    const dayOfWeek = (now.getDay() + 6) % 7; // 0 = Mon ... 6 = Sun
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() - dayOfWeek);

    const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const days = dayLabels.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return {
        label,
        dateKey: toDateKey(d),
        isToday: toDateKey(d) === toDateKey(now),
        sessions: 0,
        minutes: 0
      };
    });

    const weekStartMs = monday.getTime();
    let totalSessions = 0;
    let totalMinutes = 0;
    const muscleCounts = {};

    (workouts || []).forEach((w) => {
      const wDate = new Date(w.date);
      if (wDate.getTime() >= weekStartMs) {
        totalSessions += 1;
        const mins = Math.max(1, Math.round((w.durationSec || 0) / 60));
        totalMinutes += mins;
        const dk = toDateKey(wDate);
        const slot = days.find((d) => d.dateKey === dk);
        if (slot) {
          slot.sessions += 1;
          slot.minutes += mins;
        }
        (w.exercises || []).forEach((exEntry) => {
          const ex = window.APEX.getExerciseById(exEntry.exerciseId);
          if (ex && ex.muscles && ex.muscles.primary) {
            ex.muscles.primary.forEach((m) => {
              muscleCounts[m] = (muscleCounts[m] || 0) + (exEntry.sets ? exEntry.sets.length : 0);
            });
          }
        });
      }
    });

    return {
      days,
      totalSessions,
      targetSessions: 6,
      totalMinutes,
      consistencyPct: Math.min(100, Math.round((totalSessions / 6) * 100)),
      muscleCounts
    };
  }

  function getStreak(workouts) {
    if (!workouts || !workouts.length) return 0;
    const trainedDates = new Set(workouts.map((w) => toDateKey(w.date)));
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);

    // Allow today or yesterday as start of active streak, and don't break streak on Sunday rest day
    for (let i = 0; i < 60; i++) {
      const key = toDateKey(cursor);
      const isSunday = cursor.getDay() === 0;
      if (trainedDates.has(key)) {
        streak += 1;
      } else if (i === 0 || isSunday) {
        // today not yet trained or Sunday scheduled rest
      } else {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function getExerciseHistory(workouts, exerciseId) {
    const points = [];
    const sorted = [...(workouts || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
    sorted.forEach((w) => {
      const exEntry = (w.exercises || []).find((e) => e.exerciseId === exerciseId);
      if (!exEntry || !exEntry.sets || !exEntry.sets.length) return;
      let topWeight = 0;
      let bestEst1RM = 0;
      exEntry.sets.forEach((s) => {
        const wt = Number(s.weightKg) || 0;
        const reps = s.verifiedReps || window.APEX.Tracking.parseRepTargetMidpoint(s.plannedRepTarget);
        if (wt > topWeight) topWeight = wt;
        const e1 = estimate1RM(wt, reps);
        if (e1 > bestEst1RM) bestEst1RM = e1;
      });
      points.push({
        date: w.date,
        label: new Date(w.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        topWeight,
        bestEst1RM,
        setsCount: exEntry.sets.length
      });
    });
    return points;
  }

  function detectNewPRs(workout, existingPRs) {
    const newPRs = [];
    const updatedPRs = Object.assign({}, existingPRs || {});

    (workout.exercises || []).forEach((exEntry) => {
      if (!exEntry.sets || !exEntry.sets.length) return;
      let sessionTopWeight = 0;
      let sessionBest1RM = 0;
      let bestSetReps = '';

      exEntry.sets.forEach((s) => {
        const wt = Number(s.weightKg) || 0;
        const repsNum = s.verifiedReps || window.APEX.Tracking.parseRepTargetMidpoint(s.plannedRepTarget);
        const e1 = estimate1RM(wt, repsNum);
        if (wt > sessionTopWeight) {
          sessionTopWeight = wt;
          bestSetReps = s.verifiedReps ? `${s.verifiedReps} verified` : `${s.plannedRepTarget} target`;
        }
        if (e1 > sessionBest1RM) sessionBest1RM = e1;
      });

      if (sessionTopWeight <= 0) return;

      const prev = updatedPRs[exEntry.exerciseId];
      if (!prev || sessionTopWeight > prev.weightKg || sessionBest1RM > prev.est1RM) {
        const record = {
          exerciseId: exEntry.exerciseId,
          weightKg: Math.max(sessionTopWeight, prev ? prev.weightKg : 0),
          est1RM: Math.max(sessionBest1RM, prev ? prev.est1RM : 0),
          repsLabel: bestSetReps,
          date: workout.date
        };
        updatedPRs[exEntry.exerciseId] = record;
        newPRs.push(record);
      }
    });

    return { newPRs, updatedPRs };
  }

  function getMonthlyCalendar(workouts) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const trained = new Set((workouts || []).map((w) => toDateKey(w.date)));
    const cells = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      const key = toDateKey(dt);
      cells.push({
        day: d,
        key,
        trained: trained.has(key),
        isRestDay: dt.getDay() === 0,
        isToday: key === toDateKey(now)
      });
    }
    return {
      monthLabel: now.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
      cells
    };
  }

  return {
    toDateKey,
    estimate1RM,
    getWeeklyStats,
    getStreak,
    getExerciseHistory,
    detectNewPRs,
    getMonthlyCalendar
  };
})();
