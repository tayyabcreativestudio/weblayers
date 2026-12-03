/* ==========================================================================
   PROJECT APEX PERSONAL OS — Preloaded Schedule, Study, Earning & Recovery Data
   Strictly follows 01_PERSONAL_CONTEXT & 07_DAILY_SCHEDULE (Zero fake exam dates)
   ========================================================================== */
window.APEX = window.APEX || {};

window.APEX.PersonalOSData = {
  // PROPOSED schedule template from 07_DAILY_SCHEDULE_AND_COACHING.md (100% editable)
  PROPOSED_SCHEDULE: [
    { id: 'sch_01', startMin: 255, endMin: 270, label: 'Wake & Hydrate', category: 'Recovery', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_02', startMin: 270, endMin: 330, label: 'Outdoor Run (incl. ~20m travel)', category: 'Fitness', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_03', startMin: 345, endMin: 405, label: 'Martial Arts (verify days)', category: 'Fitness', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_04', startMin: 405, endMin: 465, label: 'Recovery, Shower & Breakfast', category: 'Recovery', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_05', startMin: 465, endMin: 645, label: 'JEE Deep Work Block 1', category: 'JEE', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_06', startMin: 645, endMin: 665, label: 'Short Break & Eye Reset', category: 'Recovery', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_07', startMin: 665, endMin: 845, label: 'JEE Deep Work Block 2', category: 'JEE', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_08', startMin: 845, endMin: 875, label: 'Lunch', category: 'Recovery', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_09', startMin: 875, endMin: 905, label: 'Optional Nap / Rest', category: 'Recovery', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_10', startMin: 905, endMin: 995, label: 'Earning / Freelance / AI Automation', category: 'Earning', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_11', startMin: 995, endMin: 1005, label: 'Gym Prep / Travel (tight buffer)', category: 'Fitness', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_12', startMin: 1005, endMin: 1080, label: 'Gym — APEX 6-Day PPL', category: 'Fitness', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_13', startMin: 1080, endMin: 1140, label: 'DU SOL B.Sc. (Hons.) CS Study', category: 'DU SOL', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_14', startMin: 1140, endMin: 1170, label: 'Dinner', category: 'Recovery', status: 'PROPOSED', doneDates: [] },
    { id: 'sch_15', startMin: 1170, endMin: 1275, label: 'JEE Block 3 (Revision & PYQs)', category: 'JEE', status: 'PROPOSED', doneDates: [] }
  ],

  // Proposed weekly learning rotation from 07_DAILY_SCHEDULE_AND_COACHING.md
  LEARNING_ROTATION: {
    1: 'Communication Practice',
    2: 'Business & Client Systems',
    3: 'Human Physiology',
    4: 'Communication Practice',
    5: 'Business & Client Systems',
    6: 'Human Physiology',
    0: 'Weekly Review & Planning'
  },

  // Clean starter topics — NO fabricated exam dates or unverified official syllabus claims
  STARTER_TOPICS: [
    { id: 'top_jee_phy_1', course: 'JEE', subject: 'Physics', title: 'Mechanics & Kinematics', status: 'in_progress', pyqAttempted: 0, pyqCorrect: 0, weak: false, source_type: 'manual' },
    { id: 'top_jee_chem_1', course: 'JEE', subject: 'Chemistry', title: 'Physical Chemistry Core', status: 'not_started', pyqAttempted: 0, pyqCorrect: 0, weak: false, source_type: 'manual' },
    { id: 'top_jee_math_1', course: 'JEE', subject: 'Mathematics', title: 'Calculus & Algebra', status: 'in_progress', pyqAttempted: 0, pyqCorrect: 0, weak: false, source_type: 'manual' },
    { id: 'top_du_cs_1', course: 'DU SOL', subject: 'CS Core (Sem 1)', title: 'Programming Fundamentals (Verify Official Syllabus)', status: 'in_progress', pyqAttempted: 0, pyqCorrect: 0, weak: false, source_type: 'manual' },
    { id: 'top_du_math_1', course: 'DU SOL', subject: 'Math Minor (Sem 1)', title: 'Mathematics Minor Core (Verify Official Syllabus)', status: 'not_started', pyqAttempted: 0, pyqCorrect: 0, weak: false, source_type: 'manual' }
  ],

  STARTER_PROJECTS: [
    { id: 'prj_1', title: 'AI Automation Portfolio Demo', category: 'AI Automation', status: 'active', leadsContacted: 0, deliverablesDone: 0, deliverablesTotal: 3, notes: 'Build 1 working workflow demo before cold outreach.', source_type: 'manual' },
    { id: 'prj_2', title: 'Freelance Outreach & Lead System', category: 'Lead Gen', status: 'planned', leadsContacted: 0, deliverablesDone: 0, deliverablesTotal: 5, notes: 'Focus on clear value proposition & manual quality checks.', source_type: 'manual' }
  ],

  EXCEPTIONS: [
    { id: 'none', label: 'Normal Day' },
    { id: 'rest', label: 'Approved Rest' },
    { id: 'illness', label: 'Illness' },
    { id: 'injury', label: 'Injury' },
    { id: 'emergency', label: 'Emergency' }
  ]
};
