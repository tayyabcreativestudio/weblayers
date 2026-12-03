/* ==========================================================================
   PROJECT APEX — Complete Exercise Library (11 Categories, 34 Exercises)
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.CATEGORIES = [
  'All', 'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
  'Forearms', 'Quadriceps', 'Hamstrings', 'Glutes', 'Calves', 'Core'
];

window.APEX.EXERCISES = [
  // CHEST
  {
    id: 'barbell-bench-press',
    videoSrc: './videos/barbell-bench-press.mp4',
    name: 'Barbell Bench Press',
    category: 'Chest',
    muscles: { primary: ['Chest'], secondary: ['Shoulders', 'Triceps'] },
    equipment: 'Barbell & Flat Bench',
    difficulty: 'Intermediate',
    restSeconds: 120,
    defaultWeightKg: 35,
    demoType: 'benchPress',
    cadence: { eccentric: 3, pause: 1, concentric: 1.5 },
    startPosition: 'Lie flat with eyes under the bar, feet planted firmly, shoulder blades tucked back and down.',
    instructions: [
      'Unrack the bar with straight wrists and hold it directly over your mid-chest.',
      'Lower the bar with control toward your lower sternum while keeping elbows at ~45°.',
      'Pause briefly on the chest without bouncing, then drive the bar up and slightly back.'
    ],
    breathing: 'Inhale deeply before lowering; exhale steadily as you press past the sticking point.',
    mistakes: ['Flaring elbows straight out to 90°', 'Bouncing the bar off the chest', 'Lifting hips off the bench']
  },
  {
    id: 'incline-dumbbell-press',
    videoSrc: './videos/incline-dumbbell-press.mp4',
    name: 'Incline Dumbbell Press',
    category: 'Chest',
    muscles: { primary: ['Chest'], secondary: ['Shoulders', 'Triceps'] },
    equipment: 'Dumbbells & Incline Bench (30°)',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 14,
    demoType: 'inclinePress',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Set bench to 30°. Rest dumbbells on thighs, kick them up as you lie back, and set shoulder blades.',
    instructions: [
      'Press dumbbells up over your upper chest with palms angled slightly inward.',
      'Lower slowly until you feel a comfortable stretch across your upper pecs.',
      'Press smoothly along a slight arc without clanging the dumbbells together.'
    ],
    breathing: 'Inhale on the descent; exhale smoothly on the press.',
    mistakes: ['Setting the bench angle too steep (>45°)', 'Letting elbows drift behind the shoulders', 'Rushing the lowering phase']
  },
  {
    id: 'incline-smith-press',
    videoSrc: './videos/incline-smith-press.mp4',
    name: 'Incline Smith Machine Press',
    category: 'Chest',
    muscles: { primary: ['Chest'], secondary: ['Shoulders', 'Triceps'] },
    equipment: 'Smith Machine & Incline Bench',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 30,
    demoType: 'inclinePress',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Position an incline bench (30°) so the bar tracks straight down to your upper chest.',
    instructions: [
      'Unlatch the bar and stabilize your upper back into the pad.',
      'Lower slowly for 3 seconds until the bar nears your upper chest.',
      'Drive upward smoothly, keeping constant tension without violently locking elbows.'
    ],
    breathing: 'Inhale as you lower; exhale as you press upward.',
    mistakes: ['Misaligning the bench so the bar lands near the throat', 'Rolling shoulders forward at the top']
  },
  {
    id: 'machine-chest-press',
    videoSrc: './videos/machine-chest-press.mp4',
    name: 'Machine Chest Press',
    category: 'Chest',
    muscles: { primary: ['Chest'], secondary: ['Shoulders', 'Triceps'] },
    equipment: 'Chest Press Machine',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 35,
    demoType: 'benchPress',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Adjust seat height so handles align with your mid-chest. Keep shoulder blades flat against the pad.',
    instructions: [
      'Grip handles firmly and press forward until arms are nearly extended.',
      'Control the return until your chest feels a clean, pain-free stretch.',
      'Keep your shoulders down away from your ears throughout every rep.'
    ],
    breathing: 'Exhale while pressing forward; inhale on the controlled return.',
    mistakes: ['Seat set too low causing shoulder shrugging', 'Letting the weight stack slam between reps']
  },
  {
    id: 'cable-chest-fly',
    videoSrc: './videos/cable-chest-fly.mp4',
    name: 'Cable Chest Fly',
    category: 'Chest',
    muscles: { primary: ['Chest'], secondary: ['Shoulders'] },
    equipment: 'Dual Cable Machine',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 12.5,
    demoType: 'fly',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Set pulleys at chest height, step forward into a staggered stance, and maintain a soft bend in the elbows.',
    instructions: [
      'Sweep your arms forward in a wide hugging arc until hands meet in front of your sternum.',
      'Squeeze your chest gently for one second at the peak contraction.',
      'Open your arms back with control until hands align with your torso.'
    ],
    breathing: 'Exhale as hands come together; inhale as arms open.',
    mistakes: ['Turning the fly into a press by bending elbows excessively', 'Overstretching shoulders far behind the torso']
  },

  // SHOULDERS
  {
    id: 'machine-shoulder-press',
    videoSrc: './videos/machine-shoulder-press.mp4',
    name: 'Machine Shoulder Press',
    category: 'Shoulders',
    muscles: { primary: ['Shoulders'], secondary: ['Triceps'] },
    equipment: 'Shoulder Press Machine',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 25,
    demoType: 'overheadPress',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Adjust seat so handles start near ear level. Brace your core and keep your lower back against the pad.',
    instructions: [
      'Press handles overhead smoothly without arching your lower back.',
      'Stop just shy of a hard elbow lockout to keep delts engaged.',
      'Lower slowly back to ear height with elbows slightly forward of your torso.'
    ],
    breathing: 'Exhale during the upward press; inhale on the way down.',
    mistakes: ['Hyperextending the lower back', 'Dropping elbows too low into shoulder discomfort']
  },
  {
    id: 'dumbbell-lateral-raise',
    videoSrc: './videos/dumbbell-lateral-raise.mp4',
    name: 'Dumbbell Lateral Raise',
    category: 'Shoulders',
    muscles: { primary: ['Shoulders'], secondary: [] },
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 6,
    demoType: 'lateralRaise',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Stand tall with dumbbells at your sides, slight forward lean (~10°), and soft elbows.',
    instructions: [
      'Sweep the dumbbells out and slightly forward (scapular plane) to shoulder height.',
      'Lead with your elbows and keep wrists neutral rather than shrugging traps.',
      'Lower slowly over 2–3 seconds to maximize lateral deltoid tension.'
    ],
    breathing: 'Exhale softly as you raise; inhale smoothly as you lower.',
    mistakes: ['Swinging the torso for momentum', 'Shrugging shoulders up toward the ears', 'Using weights too heavy to control']
  },
  {
    id: 'cable-lateral-raise',
    videoSrc: './videos/cable-lateral-raise.mp4',
    name: 'Cable Lateral Raise',
    category: 'Shoulders',
    muscles: { primary: ['Shoulders'], secondary: [] },
    equipment: 'Single Cable Pulley',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 5,
    demoType: 'lateralRaise',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Set pulley at wrist height. Stand sideways to the stack and hold the handle with the far hand.',
    instructions: [
      'Raise your arm out to the side in a smooth arc until parallel to the floor.',
      'Pause briefly at shoulder height while keeping your torso still.',
      'Control the cable back across your thigh without letting the stack rest.'
    ],
    breathing: 'Exhale on the lift; inhale on the controlled descent.',
    mistakes: ['Leaning excessively away from the cable', 'Jerking the start of the movement']
  },
  {
    id: 'reverse-pec-deck',
    videoSrc: './videos/reverse-pec-deck.mp4',
    name: 'Reverse Pec Deck',
    category: 'Shoulders',
    muscles: { primary: ['Shoulders'], secondary: ['Back'] },
    equipment: 'Pec Deck / Rear Delt Machine',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 20,
    demoType: 'reverseFly',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Sit facing the pad with chest pressed lightly against it. Grip handles at shoulder height.',
    instructions: [
      'Sweep arms outward and back while keeping shoulders relaxed and down.',
      'Pause briefly when arms align with your torso to engage the rear delts.',
      'Return slowly to the starting position without letting the stack drop.'
    ],
    breathing: 'Exhale as arms sweep open; inhale as you return.',
    mistakes: ['Pinching shoulder blades aggressively instead of moving from the shoulder joint', 'Shrugging upper traps']
  },

  // TRICEPS
  {
    id: 'rope-triceps-pushdown',
    videoSrc: './videos/rope-triceps-pushdown.mp4',
    name: 'Rope Triceps Pushdown',
    category: 'Triceps',
    muscles: { primary: ['Triceps'], secondary: [] },
    equipment: 'Cable Machine & Rope',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 17.5,
    demoType: 'pushdown',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.2 },
    startPosition: 'Stand tall with a slight hip hinge. Pin elbows comfortably by your ribs holding the rope ends.',
    instructions: [
      'Extend your forearms downward until arms are straight, gently parting the rope at the bottom.',
      'Keep your upper arms stationary—only the elbow joint should move.',
      'Return smoothly until forearms pass 90° without elbows drifting forward.'
    ],
    breathing: 'Exhale as you press down; inhale on the controlled return.',
    mistakes: ['Swinging elbows forward and back', 'Using body weight to push the rope down']
  },
  {
    id: 'overhead-cable-triceps-ext',
    videoSrc: './videos/overhead-cable-triceps-ext.mp4',
    name: 'Overhead Cable Triceps Extension',
    category: 'Triceps',
    muscles: { primary: ['Triceps'], secondary: [] },
    equipment: 'Cable Machine & Rope',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 15,
    demoType: 'overheadExt',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Face away from the cable stack in a staggered stance, holding the rope behind your head with elbows high.',
    instructions: [
      'Extend your forearms forward and upward until arms are fully straight.',
      'Lower slowly behind your head to feel a deep stretch in the long head of the triceps.',
      'Keep your ribcage down and core braced.'
    ],
    breathing: 'Exhale on full extension; inhale during the stretch.',
    mistakes: ['Flaring elbows excessively wide', 'Over-arching the lower back']
  },

  // BACK
  {
    id: 'lat-pulldown',
    videoSrc: './videos/lat-pulldown.mp4',
    name: 'Lat Pulldown',
    category: 'Back',
    muscles: { primary: ['Back'], secondary: ['Biceps', 'Forearms'] },
    equipment: 'Lat Pulldown Machine',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 35,
    demoType: 'pulldown',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Lock thighs snugly under the pad. Grip the bar slightly wider than shoulder width with chest lifted.',
    instructions: [
      'Initiate by depressing your shoulder blades, then drive elbows down toward your hips.',
      'Pull the bar smoothly to your upper chest with a slight natural torso lean.',
      'Extend arms all the way back up for a full lat stretch.'
    ],
    breathing: 'Exhale as you pull down; inhale as arms extend overhead.',
    mistakes: ['Leaning far back and turning it into a row', 'Pulling behind the neck', 'Using momentum to yank the bar']
  },
  {
    id: 'chest-supported-row',
    videoSrc: './videos/chest-supported-row.mp4',
    name: 'Chest-Supported Row',
    category: 'Back',
    muscles: { primary: ['Back'], secondary: ['Biceps', 'Shoulders'] },
    equipment: 'Chest-Supported Row Machine or Bench',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 30,
    demoType: 'row',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Set chest firmly on the pad so your torso stays completely supported and neutral.',
    instructions: [
      'Pull handles back by driving your elbows toward your waist and squeezing shoulder blades.',
      'Hold the contracted position for one calm second.',
      'Extend arms fully forward to let your upper back protract smoothly.'
    ],
    breathing: 'Exhale on the pull; inhale on the stretch.',
    mistakes: ['Lifting chest off the pad to cheat the weight', 'Shrugging shoulders up']
  },
  {
    id: 'assisted-pull-ups',
    videoSrc: './videos/assisted-pull-ups.mp4',
    name: 'Assisted Pull-Ups',
    category: 'Back',
    muscles: { primary: ['Back'], secondary: ['Biceps', 'Core'] },
    equipment: 'Assisted Pull-Up Machine',
    difficulty: 'Beginner',
    restSeconds: 105,
    defaultWeightKg: 25,
    demoType: 'pulldown',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Select counterweight assistance (higher number = more help). Kneel or stand on the pad with an overhand grip.',
    instructions: [
      'Draw shoulders down away from ears and pull your chest toward the handles.',
      'Pause briefly at the top with chin comfortably above the bar.',
      'Lower steadily over 3 seconds until arms are fully extended.'
    ],
    breathing: 'Exhale as you rise; inhale on the slow descent.',
    mistakes: ['Stopping halfway down instead of full stretch', 'Rolling shoulders forward at the top']
  },
  {
    id: 'seated-cable-row',
    videoSrc: './videos/seated-cable-row.mp4',
    name: 'Seated Cable Row',
    category: 'Back',
    muscles: { primary: ['Back'], secondary: ['Biceps', 'Forearms'] },
    equipment: 'Seated Cable Row',
    difficulty: 'Beginner',
    restSeconds: 90,
    defaultWeightKg: 35,
    demoType: 'row',
    cadence: { eccentric: 2.5, pause: 0.8, concentric: 1.5 },
    startPosition: 'Sit tall with knees slightly bent and feet braced. Hold neutral handle with a proud chest.',
    instructions: [
      'Pull the handle smoothly toward your lower ribs while keeping your torso steady.',
      'Squeeze your mid-back without violently leaning backward.',
      'Return with control until your shoulders glide gently forward.'
    ],
    breathing: 'Exhale as you pull; inhale as you extend forward.',
    mistakes: ['Rocking torso back and forth like a pendulum', 'Rounding the lower back']
  },
  {
    id: 'single-arm-lat-pulldown',
    videoSrc: './videos/single-arm-lat-pulldown.mp4',
    name: 'Single-Arm Lat Pulldown',
    category: 'Back',
    muscles: { primary: ['Back'], secondary: ['Biceps'] },
    equipment: 'Cable Pulldown & Single Handle',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 17.5,
    demoType: 'pulldown',
    cadence: { eccentric: 2.5, pause: 0.8, concentric: 1.5 },
    startPosition: 'Secure thighs under pad or kneel on a mat. Hold a single D-handle overhead with palm facing in.',
    instructions: [
      'Drive your elbow straight down toward your hip pocket.',
      'Keep your torso tall and avoid twisting excessively.',
      'Reach fully overhead on the return to lengthen the lat.'
    ],
    breathing: 'Exhale on the pull; inhale on the reach.',
    mistakes: ['Pulling with the bicep instead of driving the elbow down', 'Cutting the overhead stretch short']
  },
  {
    id: 'back-extension',
    videoSrc: './videos/back-extension.mp4',
    name: 'Back Extension',
    category: 'Back',
    muscles: { primary: ['Back'], secondary: ['Glutes', 'Hamstrings'] },
    equipment: '45° Back Extension Bench',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 0,
    demoType: 'backExt',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Adjust the pad just below your hip creases so you can hinge cleanly from the hips.',
    instructions: [
      'Lower your torso smoothly with a neutral spine until you feel a hamstring/glute stretch.',
      'Squeeze glutes and spinal erectors to rise until your body forms a straight line.',
      'Stop at neutral alignment—do not hyperextend past straight.'
    ],
    breathing: 'Inhale as you hinge down; exhale as you rise to neutral.',
    mistakes: ['Hyperextending the lower back at the top', 'Swinging quickly with momentum']
  },

  // BICEPS
  {
    id: 'dumbbell-biceps-curl',
    videoSrc: './videos/dumbbell-biceps-curl.mp4',
    name: 'Dumbbell Biceps Curl',
    category: 'Biceps',
    muscles: { primary: ['Biceps'], secondary: ['Forearms'] },
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 10,
    demoType: 'curl',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Stand tall holding dumbbells at your sides with palms facing forward and elbows tucked near ribs.',
    instructions: [
      'Curl the dumbbells smoothly upward while keeping elbows pinned at your sides.',
      'Squeeze the biceps gently at the top without swinging your torso.',
      'Lower all the way down to a full, controlled stretch.'
    ],
    breathing: 'Exhale as you curl up; inhale on the slow descent.',
    mistakes: ['Rocking the hips to lift heavier weights', 'Letting elbows drift far forward']
  },
  {
    id: 'hammer-curl',
    videoSrc: './videos/hammer-curl.mp4',
    name: 'Hammer Curl',
    category: 'Biceps',
    muscles: { primary: ['Biceps'], secondary: ['Forearms'] },
    equipment: 'Dumbbells',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 10,
    demoType: 'curl',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Stand tall with dumbbells at your sides, palms facing each other (neutral grip).',
    instructions: [
      'Curl both dumbbells up keeping thumbs pointed upward throughout.',
      'Hold briefly at the top to engage the brachialis and forearms.',
      'Lower smoothly until arms are fully extended.'
    ],
    breathing: 'Exhale on the curl; inhale on the return.',
    mistakes: ['Twisting wrists during the lift', 'Swinging the upper body']
  },
  {
    id: 'preacher-curl',
    videoSrc: './videos/preacher-curl.mp4',
    name: 'Preacher Curl',
    category: 'Biceps',
    muscles: { primary: ['Biceps'], secondary: ['Forearms'] },
    equipment: 'Preacher Bench & EZ Bar / Machine',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 17.5,
    demoType: 'curl',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Adjust seat so armpits rest snugly over the top edge of the pad and backs of arms lie flat.',
    instructions: [
      'Curl the bar smoothly upward until forearms are nearly vertical.',
      'Lower slowly for 3 seconds until elbows are almost straight—never snap into hyperextension.',
      'Keep shoulders relaxed and hips seated.'
    ],
    breathing: 'Exhale on the curl; inhale during the controlled stretch.',
    mistakes: ['Dropping the weight fast into the bottom stretch', 'Lifting elbows off the pad']
  },

  // FOREARMS
  {
    id: 'reverse-wrist-curl',
    videoSrc: './videos/reverse-wrist-curl.mp4',
    name: 'Reverse Wrist Curl',
    category: 'Forearms',
    muscles: { primary: ['Forearms'], secondary: [] },
    equipment: 'Light Barbell or Dumbbells',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 7.5,
    demoType: 'wristCurl',
    cadence: { eccentric: 2, pause: 0.5, concentric: 1.5 },
    startPosition: 'Rest forearms on a bench or thighs with palms facing down and wrists hanging just over the edge.',
    instructions: [
      'Extend your wrists smoothly upward, lifting the back of your hands toward the ceiling.',
      'Pause briefly at the top to feel the forearm extensors work.',
      'Lower gently with full control; keep weight light to protect wrist joints.'
    ],
    breathing: 'Exhale on wrist extension; inhale as you lower.',
    mistakes: ['Using too much weight and straining the wrist', 'Lifting forearms off the support']
  },

  // QUADRICEPS
  {
    id: 'barbell-squat',
    videoSrc: './videos/barbell-squat.mp4',
    name: 'Barbell Squat',
    category: 'Quadriceps',
    muscles: { primary: ['Quadriceps'], secondary: ['Glutes', 'Core'] },
    equipment: 'Barbell & Squat Rack',
    difficulty: 'Intermediate',
    restSeconds: 150,
    defaultWeightKg: 45,
    demoType: 'squat',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Rest bar across upper traps, feet shoulder-width apart, toes angled slightly out. Brace your core.',
    instructions: [
      'Sit down between your hips while knees track in line with your toes.',
      'Descend to a comfortable depth (thighs near parallel) with heels flat on the floor.',
      'Drive evenly through the whole foot to stand tall.'
    ],
    breathing: 'Take a bracing breath before descending; exhale steadily as you stand up.',
    mistakes: ['Heels lifting off the floor', 'Knees caving inward', 'Rounding the lower back at the bottom']
  },
  {
    id: 'leg-press',
    videoSrc: './videos/leg-press.mp4',
    name: 'Leg Press',
    category: 'Quadriceps',
    muscles: { primary: ['Quadriceps'], secondary: ['Glutes'] },
    equipment: '45° Leg Press Machine',
    difficulty: 'Beginner',
    restSeconds: 120,
    defaultWeightKg: 80,
    demoType: 'squat',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Sit deeply into the seat with lower back flat. Place feet shoulder-width on the middle-low sled.',
    instructions: [
      'Unlock safeties and lower the sled slowly until knees reach ~90–100° without hips curling off the pad.',
      'Press smoothly through mid-foot until legs are extended without violently locking knees.',
      'Always re-engage the safety latches when finished.'
    ],
    breathing: 'Inhale on the descent; exhale on the press.',
    mistakes: ['Locking knees hard at the top', 'Letting tailbone curl up off the seat', 'Placing hands on knees to assist']
  },
  {
    id: 'hack-squat',
    videoSrc: './videos/hack-squat.mp4',
    name: 'Hack Squat',
    category: 'Quadriceps',
    muscles: { primary: ['Quadriceps'], secondary: ['Glutes'] },
    equipment: 'Hack Squat Machine',
    difficulty: 'Beginner',
    restSeconds: 120,
    defaultWeightKg: 40,
    demoType: 'squat',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Press shoulders and back firmly into the carriage. Place feet slightly forward on the platform.',
    instructions: [
      'Release safeties and descend smoothly with knees tracking over toes.',
      'Go as deep as ankle mobility allows while keeping heels planted.',
      'Drive upward cleanly through the platform without snapping knees straight.'
    ],
    breathing: 'Inhale going down; exhale driving up.',
    mistakes: ['Heels peeling off the footplate', 'Bouncing out of the bottom']
  },
  {
    id: 'bulgarian-split-squat',
    videoSrc: './videos/bulgarian-split-squat.mp4',
    name: 'Bulgarian Split Squat',
    category: 'Quadriceps',
    muscles: { primary: ['Quadriceps'], secondary: ['Glutes', 'Core'] },
    equipment: 'Dumbbells & Bench',
    difficulty: 'Intermediate',
    restSeconds: 90,
    defaultWeightKg: 10,
    demoType: 'squat',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Stand ~2 feet ahead of a bench and rest your rear laces lightly on it. Hold dumbbells at your sides.',
    instructions: [
      'Lower your back knee straight toward the floor with a slight forward torso lean.',
      'Keep your front heel planted and knee tracking smoothly over your mid-foot.',
      'Drive through your front foot to stand; complete all reps per leg.'
    ],
    breathing: 'Inhale on the descent; exhale driving up.',
    mistakes: ['Standing too close to the bench', 'Pushing heavily off the back foot instead of the front leg']
  },

  // HAMSTRINGS
  {
    id: 'romanian-deadlift',
    videoSrc: './videos/romanian-deadlift.mp4',
    name: 'Romanian Deadlift',
    category: 'Hamstrings',
    muscles: { primary: ['Hamstrings'], secondary: ['Glutes', 'Back'] },
    equipment: 'Barbell or Dumbbells',
    difficulty: 'Intermediate',
    restSeconds: 120,
    defaultWeightKg: 40,
    demoType: 'rdl',
    cadence: { eccentric: 3, pause: 0.5, concentric: 1.5 },
    startPosition: 'Hold weights in front of thighs, feet hip-width, knees softly unlocked, and spine long.',
    instructions: [
      'Push your hips straight backward while keeping the bar close to your thighs and shins.',
      'Stop as soon as your hips stop moving back (usually mid-shin) and you feel a hamstring stretch.',
      'Drive hips forward smoothly to stand tall without leaning back.'
    ],
    breathing: 'Inhale and brace before hinging; exhale as you return to standing.',
    mistakes: ['Rounding the lower back to reach lower', 'Turning the hinge into a squat by bending knees too much']
  },
  {
    id: 'leg-curl',
    videoSrc: './videos/leg-curl.mp4',
    name: 'Lying Leg Curl',
    category: 'Hamstrings',
    muscles: { primary: ['Hamstrings'], secondary: ['Calves'] },
    equipment: 'Lying Leg Curl Machine',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 25,
    demoType: 'legCurl',
    cadence: { eccentric: 2.5, pause: 0.8, concentric: 1.5 },
    startPosition: 'Lie face down with knee joints aligned with the machine pivot and pad resting above your heels.',
    instructions: [
      'Curl the pad smoothly toward your glutes while keeping hips pressed into the bench.',
      'Pause briefly at the top contraction.',
      'Lower steadily until legs are nearly straight.'
    ],
    breathing: 'Exhale as you curl; inhale on the controlled return.',
    mistakes: ['Lifting hips off the pad to heave the weight', 'Dropping the stack rapidly']
  },
  {
    id: 'seated-leg-curl',
    videoSrc: './videos/seated-leg-curl.mp4',
    name: 'Seated Leg Curl',
    category: 'Hamstrings',
    muscles: { primary: ['Hamstrings'], secondary: [] },
    equipment: 'Seated Leg Curl Machine',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 30,
    demoType: 'legCurl',
    cadence: { eccentric: 2.5, pause: 0.8, concentric: 1.5 },
    startPosition: 'Adjust backrest so knees align with the pivot. Lock the thigh pad firmly over your quads.',
    instructions: [
      'Drive your heels down and back under the seat as far as comfortably possible.',
      'Hold the squeeze for a beat.',
      'Control the return all the way to a full hamstring stretch.'
    ],
    breathing: 'Exhale pulling heels back; inhale extending legs.',
    mistakes: ['Loose thigh pad allowing legs to lift', 'Partial range of motion']
  },

  // GLUTES
  {
    id: 'hip-thrust',
    videoSrc: './videos/hip-thrust.mp4',
    name: 'Hip Thrust',
    category: 'Glutes',
    muscles: { primary: ['Glutes'], secondary: ['Hamstrings', 'Core'] },
    equipment: 'Barbell/Machine & Bench',
    difficulty: 'Beginner',
    restSeconds: 105,
    defaultWeightKg: 45,
    demoType: 'hipThrust',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Rest upper back (just below shoulder blades) on a bench, feet flat so shins are vertical at the top.',
    instructions: [
      'Tuck your chin slightly and keep ribs down as you drive through your heels.',
      'Lift hips until thighs and torso form a straight line; squeeze glutes for 1 second.',
      'Lower hips smoothly under control.'
    ],
    breathing: 'Exhale at the top lockout; inhale as hips lower.',
    mistakes: ['Over-arching the lower back instead of tucking pelvis', 'Feet placed too far forward or too close']
  },

  // CALVES
  {
    id: 'standing-calf-raise',
    videoSrc: './videos/standing-calf-raise.mp4',
    name: 'Standing Calf Raise',
    category: 'Calves',
    muscles: { primary: ['Calves'], secondary: [] },
    equipment: 'Standing Calf Raise Machine',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 35,
    demoType: 'calfRaise',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Place balls of your feet firmly on the block with shoulders under the pads and knees straight (not locked).',
    instructions: [
      'Lower heels slowly into a deep, controlled calf stretch and pause 1 second at the bottom.',
      'Press smoothly up onto your big toes as high as possible.',
      'Pause briefly at the top before descending slowly.'
    ],
    breathing: 'Exhale pressing up; inhale lowering into the stretch.',
    mistakes: ['Bouncing rapidly using the Achilles tendon', 'Cutting the bottom stretch short']
  },
  {
    id: 'seated-calf-raise',
    videoSrc: './videos/seated-calf-raise.mp4',
    name: 'Seated Calf Raise',
    category: 'Calves',
    muscles: { primary: ['Calves'], secondary: [] },
    equipment: 'Seated Calf Raise Machine',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 25,
    demoType: 'calfRaise',
    cadence: { eccentric: 2.5, pause: 1, concentric: 1.5 },
    startPosition: 'Sit tall with balls of feet on the platform and thigh pad resting comfortably above your knees.',
    instructions: [
      'Lower heels into a full stretch and pause 1 second to eliminate bounce.',
      'Drive up cleanly through the balls of your feet.',
      'Control every rep smoothly to target the soleus.'
    ],
    breathing: 'Exhale pressing up; inhale lowering down.',
    mistakes: ['Bouncing reps quickly', 'Rolling ankles outward onto the pinky toes']
  },

  // CORE
  {
    id: 'dead-bug',
    videoSrc: './videos/dead-bug.mp4',
    name: 'Dead Bug',
    category: 'Core',
    muscles: { primary: ['Core'], secondary: [] },
    equipment: 'Exercise Mat',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 0,
    demoType: 'coreDynamic',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 2 },
    startPosition: 'Lie on your back, arms reaching straight up, knees bent at 90° above hips. Press lower back gently into the floor.',
    instructions: [
      'Slowly extend your opposite arm overhead and opposite leg straight out toward the floor.',
      'Stop before your lower back lifts off the mat.',
      'Exhale as you return to center and alternate sides.'
    ],
    breathing: 'Exhale steadily as arm and leg extend; inhale returning to center.',
    mistakes: ['Allowing the lower back to arch off the floor', 'Moving too fast without bracing']
  },
  {
    id: 'plank',
    videoSrc: './videos/plank.mp4',
    name: 'Forearm Plank',
    category: 'Core',
    muscles: { primary: ['Core'], secondary: ['Shoulders', 'Glutes'] },
    equipment: 'Exercise Mat',
    difficulty: 'Beginner',
    restSeconds: 60,
    defaultWeightKg: 0,
    demoType: 'coreHold',
    cadence: { eccentric: 3, pause: 0, concentric: 3 },
    isTimed: true,
    startPosition: 'Rest on forearms with elbows directly under shoulders and body in a straight line from head to heels.',
    instructions: [
      'Gently tuck your pelvis, squeeze glutes, and brace your abs as if expecting a light tap.',
      'Keep your neck neutral by looking down between your forearms.',
      'Hold steady for 30–45 seconds with calm, continuous breathing.'
    ],
    breathing: 'Breathe steadily through your nose and mouth—never hold your breath.',
    mistakes: ['Letting hips sag toward the floor', 'Piking hips too high', 'Holding breath']
  },
  {
    id: 'cable-crunch',
    videoSrc: './videos/cable-crunch.mp4',
    name: 'Cable Crunch',
    category: 'Core',
    muscles: { primary: ['Core'], secondary: [] },
    equipment: 'Cable Machine & Rope',
    difficulty: 'Beginner',
    restSeconds: 75,
    defaultWeightKg: 25,
    demoType: 'coreDynamic',
    cadence: { eccentric: 2.5, pause: 0.5, concentric: 1.5 },
    startPosition: 'Kneel facing a high pulley holding the rope ends beside your temples. Keep hips stationary.',
    instructions: [
      'Flex your spine downward by curling your ribs toward your pelvis.',
      'Pause briefly at the bottom contraction without sitting back onto your heels.',
      'Return slowly to a neutral torso.'
    ],
    breathing: 'Exhale completely as you crunch down; inhale on the return.',
    mistakes: ['Hinging at the hips instead of flexing the spine', 'Pulling with the arms']
  },
  {
    id: 'side-plank',
    videoSrc: './videos/side-plank.mp4',
    name: 'Side Plank',
    category: 'Core',
    muscles: { primary: ['Core'], secondary: ['Shoulders', 'Glutes'] },
    equipment: 'Exercise Mat',
    difficulty: 'Beginner',
    restSeconds: 45,
    defaultWeightKg: 0,
    demoType: 'coreHold',
    cadence: { eccentric: 3, pause: 0, concentric: 3 },
    isTimed: true,
    startPosition: 'Lie on your side with elbow directly beneath shoulder and feet stacked (or staggered for stability).',
    instructions: [
      'Lift your hips until your body forms a straight diagonal line from head to ankles.',
      'Keep your chest open and avoid letting the top shoulder roll forward.',
      'Hold 30 seconds calmly, then repeat on the opposite side.'
    ],
    breathing: 'Maintain calm, even nasal or relaxed breaths throughout the hold.',
    mistakes: ['Hips sagging downward', 'Shoulder shrugging up toward the ear']
  }
];

window.APEX.getExerciseById = function (id) {
  return window.APEX.EXERCISES.find((e) => e.id === id) || window.APEX.EXERCISES[0];
};
