/* ==========================================================================
   PROJECT APEX — Preloaded 6-Day Modified Push / Pull / Legs Program
   Beginner Profile: Age 18–21 · 160 cm · 65 kg · Lean Muscular Aesthetic
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.DEFAULT_PROFILE = {
  name: 'Athlete',
  ageRange: '18–21',
  heightCm: 160,
  weightKg: 65,
  goal: 'Lean muscular aesthetic',
  equipment: 'Full gym',
  experience: 'Beginner',
  frequency: 6
};

window.APEX.DEFAULT_PROGRAM = [
  {
    dayIndex: 1, // Monday
    dayName: 'Monday',
    shortDay: 'Mon',
    title: 'PUSH A',
    subtitle: 'Strength Focus',
    category: 'Push',
    isRestDay: false,
    estimatedMinutes: 45,
    exercises: [
      { exerciseId: 'barbell-bench-press', sets: 3, repTarget: '5–8', restSeconds: 120 },
      { exerciseId: 'incline-dumbbell-press', sets: 2, repTarget: '8–12', restSeconds: 90 },
      { exerciseId: 'machine-shoulder-press', sets: 2, repTarget: '8–10', restSeconds: 90 },
      { exerciseId: 'dumbbell-lateral-raise', sets: 2, repTarget: '12–20', restSeconds: 60 },
      { exerciseId: 'rope-triceps-pushdown', sets: 2, repTarget: '10–15', restSeconds: 75 }
    ]
  },
  {
    dayIndex: 2, // Tuesday
    dayName: 'Tuesday',
    shortDay: 'Tue',
    title: 'PULL A',
    subtitle: 'Strength Focus',
    category: 'Pull',
    isRestDay: false,
    estimatedMinutes: 45,
    exercises: [
      { exerciseId: 'lat-pulldown', sets: 3, repTarget: '8–12', restSeconds: 90 },
      { exerciseId: 'chest-supported-row', sets: 3, repTarget: '8–12', restSeconds: 90 },
      { exerciseId: 'reverse-pec-deck', sets: 2, repTarget: '12–20', restSeconds: 75 },
      { exerciseId: 'dumbbell-biceps-curl', sets: 2, repTarget: '8–12', restSeconds: 75 },
      { exerciseId: 'hammer-curl', sets: 2, repTarget: '10–15', restSeconds: 75 }
    ]
  },
  {
    dayIndex: 3, // Wednesday
    dayName: 'Wednesday',
    shortDay: 'Wed',
    title: 'LEGS A',
    subtitle: 'Strength Focus',
    category: 'Legs',
    isRestDay: false,
    estimatedMinutes: 50,
    exercises: [
      { exerciseId: 'barbell-squat', sets: 3, repTarget: '6–10', restSeconds: 150, altId: 'leg-press' },
      { exerciseId: 'romanian-deadlift', sets: 3, repTarget: '8–10', restSeconds: 120 },
      { exerciseId: 'leg-curl', sets: 2, repTarget: '10–15', restSeconds: 75 },
      { exerciseId: 'standing-calf-raise', sets: 3, repTarget: '10–15', restSeconds: 60 },
      { exerciseId: 'dead-bug', sets: 2, repTarget: '10 each side', restSeconds: 60 },
      { exerciseId: 'plank', sets: 2, repTarget: '30–45 sec', restSeconds: 60 }
    ]
  },
  {
    dayIndex: 4, // Thursday
    dayName: 'Thursday',
    shortDay: 'Thu',
    title: 'PUSH B',
    subtitle: 'Hypertrophy Focus',
    category: 'Push',
    isRestDay: false,
    estimatedMinutes: 45,
    exercises: [
      { exerciseId: 'incline-smith-press', sets: 3, repTarget: '8–12', restSeconds: 90 },
      { exerciseId: 'machine-chest-press', sets: 2, repTarget: '10–12', restSeconds: 90 },
      { exerciseId: 'cable-chest-fly', sets: 2, repTarget: '12–15', restSeconds: 75 },
      { exerciseId: 'cable-lateral-raise', sets: 3, repTarget: '12–20', restSeconds: 60 },
      { exerciseId: 'overhead-cable-triceps-ext', sets: 2, repTarget: '10–15', restSeconds: 75 }
    ]
  },
  {
    dayIndex: 5, // Friday
    dayName: 'Friday',
    shortDay: 'Fri',
    title: 'PULL B',
    subtitle: 'Hypertrophy Focus',
    category: 'Pull',
    isRestDay: false,
    estimatedMinutes: 50,
    exercises: [
      { exerciseId: 'assisted-pull-ups', sets: 3, repTarget: '6–10', restSeconds: 105 },
      { exerciseId: 'seated-cable-row', sets: 3, repTarget: '8–12', restSeconds: 90 },
      { exerciseId: 'single-arm-lat-pulldown', sets: 2, repTarget: '10–12', restSeconds: 75 },
      { exerciseId: 'reverse-pec-deck', sets: 2, repTarget: '12–20', restSeconds: 75 },
      { exerciseId: 'preacher-curl', sets: 2, repTarget: '10–12', restSeconds: 75 },
      { exerciseId: 'reverse-wrist-curl', sets: 2, repTarget: '12–15', restSeconds: 60 }
    ]
  },
  {
    dayIndex: 6, // Saturday
    dayName: 'Saturday',
    shortDay: 'Sat',
    title: 'LEGS B',
    subtitle: 'Hypertrophy Focus',
    category: 'Legs',
    isRestDay: false,
    estimatedMinutes: 55,
    exercises: [
      { exerciseId: 'hack-squat', sets: 3, repTarget: '8–12', restSeconds: 120, altId: 'leg-press' },
      { exerciseId: 'bulgarian-split-squat', sets: 2, repTarget: '8–10 each leg', restSeconds: 90 },
      { exerciseId: 'seated-leg-curl', sets: 3, repTarget: '10–15', restSeconds: 75 },
      { exerciseId: 'hip-thrust', sets: 2, repTarget: '8–12', restSeconds: 105 },
      { exerciseId: 'seated-calf-raise', sets: 3, repTarget: '12–20', restSeconds: 60 },
      { exerciseId: 'back-extension', sets: 2, repTarget: '10–15', restSeconds: 75 },
      { exerciseId: 'cable-crunch', sets: 2, repTarget: '10–15', restSeconds: 75 },
      { exerciseId: 'side-plank', sets: 2, repTarget: '30 sec each side', restSeconds: 45 }
    ]
  },
  {
    dayIndex: 0, // Sunday
    dayName: 'Sunday',
    shortDay: 'Sun',
    title: 'REST & RECOVERY',
    subtitle: 'Active Mobility & Daily Reset',
    category: 'Recovery',
    isRestDay: true,
    estimatedMinutes: 15,
    exercises: []
  }
];

window.APEX.getEffectiveSets = function (sets, reducedVolume) {
  if (!reducedVolume) return sets;
  return Math.max(1, sets >= 3 ? sets - 1 : sets);
};
