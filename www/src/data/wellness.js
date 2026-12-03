/* ==========================================================================
   PROJECT APEX — DAILY RESET Wellness Routines (100% Offline)
   Honest Scope: Supports posture, relaxation, vocal ease, and visual comfort.
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.WELLNESS_DISCLAIMER =
  'Daily Reset routines are designed to support posture awareness, relaxation, vocal comfort, and eye relief. They do not change bone structure, eye shape, or nose shape. Stop immediately if you feel sharp pain or dizziness.';

window.APEX.WELLNESS_ROUTINES = [
  {
    id: 'posture',
    title: 'Posture Alignment',
    durationLabel: '10–12 min',
    icon: 'spine',
    summary: 'Undo desk stiffness and reinforce calm, upright upper-back and hip mechanics.',
    steps: [
      { name: 'Chin Tucks', durationSec: 60, cue: 'Gently glide your chin straight back as if lengthening the back of your neck. Keep jaw relaxed.' },
      { name: 'Wall Angels', durationSec: 90, cue: 'Stand with heels, glutes, and upper back against a wall. Slide forearms up and down without flaring ribs.' },
      { name: 'Thoracic Extensions', durationSec: 90, cue: 'Over a chair back or foam roller, gently open your upper chest while supporting your head with your hands.' },
      { name: 'Doorway Chest Stretch', durationSec: 90, cue: 'Place forearms on a doorway frame and step forward gently until you feel a mild stretch across the front of the chest.' },
      { name: 'Hip Flexor Stretch', durationSec: 90, cue: 'Half-kneeling stance: gently tuck your pelvis and shift forward slightly—45 seconds each side.' },
      { name: 'Glute Bridges', durationSec: 90, cue: 'Lie on your back, knees bent. Drive through heels to lift hips smoothly without arching your lower back.' },
      { name: 'Dead Bugs', durationSec: 90, cue: 'Keep your lower back lightly pressed into the mat as you slowly extend opposite arm and leg.' }
    ]
  },
  {
    id: 'breathing',
    title: 'Calm Breathing',
    durationLabel: '5–10 min',
    icon: 'wind',
    summary: 'Down-regulate your nervous system after training or before sleep with unforced diaphragmatic breathing.',
    isBreathingPacer: true,
    steps: [
      { name: 'Diaphragmatic Setup', durationSec: 90, cue: 'Place one hand on your chest and one on your belly. Let your belly expand softly on each inhale while shoulders stay quiet.' },
      { name: 'Gentle Nasal Breathing', durationSec: 150, cue: 'If comfortable, inhale smoothly through your nose for 4 seconds without forcing airflow.' },
      { name: 'Relaxed Extended Exhale', durationSec: 180, cue: 'Exhale effortlessly for 6 seconds, softening your jaw, neck, and shoulders with every cycle.' }
    ]
  },
  {
    id: 'voice',
    title: 'Voice Resonance',
    durationLabel: '10–12 min',
    icon: 'mic',
    summary: 'Warm up vocal folds gently for clearer, relaxed, effortless projection without strain.',
    steps: [
      { name: 'Gentle Humming', durationSec: 120, cue: 'Hum softly at a comfortable pitch, feeling light vibration around your lips and nose—zero throat tension.' },
      { name: 'Lip Trills', durationSec: 120, cue: 'Blow relaxed air through loosely closed lips to create a steady flutter across an easy pitch range.' },
      { name: 'Vocal Slides', durationSec: 120, cue: 'Glide smoothly on an "oo" or "ng" sound from a comfortable low note to a medium-high note and back down.' },
      { name: 'Pronunciation Practice', durationSec: 150, cue: 'Enunciate clear consonants slowly and crisply at conversational volume without forcing your jaw.' },
      { name: 'Reading Aloud', durationSec: 150, cue: 'Read a paragraph aloud at an unhurried pace, pausing naturally at punctuation to take quiet breaths.' }
    ]
  },
  {
    id: 'eyes',
    title: 'Eye Comfort',
    durationLabel: '3–5 min',
    icon: 'eye',
    summary: 'Ease digital screen fatigue with gentle distance focusing and blinking habits.',
    steps: [
      { name: '20-20-20 Distance Reset', durationSec: 60, cue: 'Every 20 minutes of screen work, look at an object ~20 feet (6 meters) away for at least 20 seconds.' },
      { name: 'Conscious Slow Blinking', durationSec: 60, cue: 'Close your eyes softly for 2 seconds, then open gently. Repeat 10–12 times to refresh tear film.' },
      { name: 'Near-to-Far Focusing', durationSec: 90, cue: 'Focus on your thumb at arm’s length for 5 seconds, then shift softly to a distant window or wall for 10 seconds.' }
    ]
  }
];
