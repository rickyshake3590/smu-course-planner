// ============================================================
// SMU BSc (Information Systems) curriculum data
//
// Sources:
//   - IS major curriculum screenshots (degree structure, IS Core, track rules)
//   - SMU undergraduate course catalogue export (data/smu-ug-course-index.csv)
//     Titles and grading come from the catalogue via ./catalogue.js.
//
// Total: 36 CU = SMU Core 12 + IS Major Core 12 + Track Electives 4
//                + IS Major Electives 2 + Free Electives 6
//
// Known gaps (see README): IS Project Experience block contents were cut off; attribute-based
// SMU Core slots (Cultures of the Modern World, Community Service, Internship,
// Global Exposure) are open picks. Verify against OASIS before planning enrolment.
// ============================================================

import { CATALOGUE_BY_ID } from './catalogue';

export { CATALOGUE } from './catalogue';

// --------------- GRADES (SMU 4.3 scale) ---------------
// P / NP are for Pass/Fail (PNP) courses. They carry no GPA points.
export const GRADES = [
  { value: 'A+', label: 'A+', gpa: 4.3 },
  { value: 'A',  label: 'A',  gpa: 4.0 },
  { value: 'A-', label: 'A-', gpa: 3.7 },
  { value: 'B+', label: 'B+', gpa: 3.3 },
  { value: 'B',  label: 'B',  gpa: 3.0 },
  { value: 'B-', label: 'B-', gpa: 2.7 },
  { value: 'C+', label: 'C+', gpa: 2.3 },
  { value: 'C',  label: 'C',  gpa: 2.0 },
  { value: 'C-', label: 'C-', gpa: 1.7 },
  { value: 'D+', label: 'D+', gpa: 1.3 },
  { value: 'D',  label: 'D',  gpa: 1.0 },
  { value: 'F',  label: 'F',  gpa: 0.0 },
  { value: 'P',  label: 'P',  gpa: null },
  { value: 'NP', label: 'NP', gpa: null },
];

export function gradeGPA(value) {
  const g = GRADES.find((g) => g.value === value);
  return g ? g.gpa : null;
}

// --------------- SEMESTERS ---------------
// Winter and Summer are the internship periods (they replace the old Special Term).
// Order follows the academic calendar: Sem 1, Winter, Sem 2, Summer.
export const SEMS = [
  { id: 'Y1S1', label: 'Y1 Sem 1', year: 1, sem: 1 },
  { id: 'Y1WI', label: 'Y1 Winter', year: 1, sem: 3 },
  { id: 'Y1S2', label: 'Y1 Sem 2', year: 1, sem: 2 },
  { id: 'Y1SU', label: 'Y1 Summer', year: 1, sem: 3 },
  { id: 'Y2S1', label: 'Y2 Sem 1', year: 2, sem: 1 },
  { id: 'Y2WI', label: 'Y2 Winter', year: 2, sem: 3 },
  { id: 'Y2S2', label: 'Y2 Sem 2', year: 2, sem: 2 },
  { id: 'Y2SU', label: 'Y2 Summer', year: 2, sem: 3 },
  { id: 'Y3S1', label: 'Y3 Sem 1', year: 3, sem: 1 },
  { id: 'Y3WI', label: 'Y3 Winter', year: 3, sem: 3 },
  { id: 'Y3S2', label: 'Y3 Sem 2', year: 3, sem: 2 },
  { id: 'Y3SU', label: 'Y3 Summer', year: 3, sem: 3 },
  { id: 'Y4S1', label: 'Y4 Sem 1', year: 4, sem: 1 },
  { id: 'Y4S2', label: 'Y4 Sem 2', year: 4, sem: 2 },
];

// Regular semesters (for grid view — excludes Winter and Summer terms)
export const REGULAR_SEMS = SEMS.filter((s) => s.sem !== 3);

// --------------- BASKETS ---------------
// openPicker: which catalogue courses may be added as open entries in this basket.
//   'is'  = IS-subject or IS-related courses (IS Major Electives)
//   'all' = any undergraduate course
//   null  = no open entries (fixed modules and slots only)
export const BASKETS = [
  {
    id: 'is-core',
    label: 'IS Major Core',
    requiredCU: 12,
    openPicker: null,
    color: 'bg-blue-600',
    colorLight: 'bg-blue-100',
    textColor: 'text-blue-800',
    description: 'Technology Solutioning (5 CU), Software Design & Development (6 CU) and one IS Project Experience module (1 CU).',
  },
  {
    id: 'track-elective',
    label: 'Track Electives',
    requiredCU: 4,
    openPicker: null,
    color: 'bg-violet-600',
    colorLight: 'bg-violet-100',
    textColor: 'text-violet-800',
    description: 'Choose one track below. Its courses fill these four slots.',
  },
  {
    id: 'is-elective',
    label: 'IS Major Electives',
    requiredCU: 2,
    openPicker: 'is',
    color: 'bg-purple-600',
    colorLight: 'bg-purple-100',
    textColor: 'text-purple-800',
    description: 'Any IS course or IS-related course from the catalogue.',
  },
  {
    id: 'smu-core',
    label: 'SMU Core: Capabilities',
    requiredCU: 6,
    openPicker: null,
    color: 'bg-indigo-700',
    colorLight: 'bg-indigo-100',
    textColor: 'text-indigo-800',
    description: 'Four fixed courses, one Managing course, and one Internship (type the course code and confirm).',
  },
  {
    id: 'communities',
    label: 'SMU Core: Communities',
    requiredCU: 4,
    openPicker: 'all',
    color: 'bg-green-600',
    colorLight: 'bg-green-100',
    textColor: 'text-green-800',
    description: 'COR 2100 is fixed. Add courses for Technology, Science & Society and Cultures of the Modern World. Type the Community Service course and confirm.',
  },
  {
    id: 'civilisations',
    label: 'SMU Core: Civilisations',
    requiredCU: 2,
    openPicker: null,
    color: 'bg-yellow-600',
    colorLight: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    description: 'COR 3301 and COR 3001. Global Exposure is listed in the curriculum with no CU, so it is not counted here.',
  },
  {
    id: 'free-elective',
    label: 'Free Electives',
    requiredCU: 6,
    openPicker: 'all',
    color: 'bg-gray-500',
    colorLight: 'bg-gray-100',
    textColor: 'text-gray-700',
    description: 'Any course from the catalogue to reach 36 CU.',
  },
];

export const BASKET_BY_ID = Object.fromEntries(BASKETS.map((b) => [b.id, b]));
export const TOTAL_REQUIRED_CU = BASKETS.reduce((s, b) => s + b.requiredCU, 0);

// --------------- HELPERS ---------------
const DEFAULT_CU = 1;

function courseOf(id) {
  const c = CATALOGUE_BY_ID[id];
  if (!c) throw new Error(`curriculum.js references unknown course id "${id}". Check the catalogue CSV.`);
  return c;
}

/** CU for a catalogue course. Work-Study Electives are 2 CU; everything else is 1 CU. */
export function cuOf(course) {
  return /Work-Study Elective/i.test(course.title) ? 2 : DEFAULT_CU;
}

/**
 * CU for a saved (custom) entry. Catalogue courses take the catalogue CU, so entries saved before
 * a CU rule change are corrected. Other entries keep their stored CU.
 */
export function customCu(cm) {
  const course = CATALOGUE_BY_ID[cm.id] || CATALOGUE_BY_ID[String(cm.code || '').replace(/\s+/g, '').toUpperCase()];
  if (course) return cuOf(course);
  // Exemptions always count 1 CU when not in the catalogue, whatever was saved before.
  if (cm.basket === 'exemption') return DEFAULT_CU;
  return cm.cu;
}

/** Option shape used by SlotCard: { id, code, name, cu } */
export function optionOf(id) {
  const c = courseOf(id);
  return { id: c.id, code: c.code, name: c.title, cu: cuOf(c) };
}

// --------------- FIXED MODULES (always in the plan) ---------------
// Each entry is a compulsory course. Name and code come from the catalogue.
const FIXED_SPEC = [
  // IS Major Core: Technology Solutioning (5 CU)
  { id: 'IS114', basket: 'is-core', group: 'Technology Solutioning' },
  { id: 'IS210', basket: 'is-core', group: 'Technology Solutioning' },
  { id: 'IS214', basket: 'is-core', group: 'Technology Solutioning' },
  { id: 'IS212', basket: 'is-core', group: 'Technology Solutioning' },
  { id: 'IS215', basket: 'is-core', group: 'Technology Solutioning' },
  // IS Major Core: Software Design & Development (6 CU)
  { id: 'IS115', basket: 'is-core', group: 'Software Design & Development' },
  { id: 'IS112', basket: 'is-core', group: 'Software Design & Development' },
  { id: 'IS211', basket: 'is-core', group: 'Software Design & Development' },
  { id: 'IS113', basket: 'is-core', group: 'Software Design & Development' },
  { id: 'IS216', basket: 'is-core', group: 'Software Design & Development' },
  { id: 'IS213', basket: 'is-core', group: 'Software Design & Development' },
  // SMU Core: Capabilities (fixed part, 4 CU)
  { id: 'COR1100',    basket: 'smu-core', group: 'Capabilities' },
  { id: 'COR-STAT1202', basket: 'smu-core', group: 'Capabilities' },
  { id: 'COR-IS1704', basket: 'smu-core', group: 'Capabilities' },
  { id: 'COR1305',    basket: 'smu-core', group: 'Capabilities' },
  // SMU Core: Communities (fixed part, 1 CU)
  { id: 'COR2100',    basket: 'communities', group: 'Communities' },
  // SMU Core: Civilisations (2 CU)
  { id: 'COR3301',    basket: 'civilisations', group: 'Civilisations' },
  { id: 'COR3001',    basket: 'civilisations', group: 'Civilisations' },
];

export const FIXED_MODULES = FIXED_SPEC.map((spec) => {
  const c = courseOf(spec.id);
  return {
    id: c.id,
    code: c.code,
    name: c.title,
    cu: DEFAULT_CU,
    basket: spec.basket,
    group: spec.group,
    compulsory: true,
    track: null,
    note: null,
  };
});

// Kept as an alias for components that used the old name
export const IS_CORE = FIXED_MODULES.filter((m) => m.basket === 'is-core');

// --------------- CHOICE SLOTS (pick one from a list) ---------------
// Each slot holds exactly one course. Options that are already placed elsewhere are hidden.
export const SLOTS = [
  {
    id: 'IS-PROJ',
    name: 'IS Project Experience',
    basket: 'is-core',
    group: 'IS Project Experience',
    cu: DEFAULT_CU,
    compulsory: true,
    note: 'Block contents were cut off in the screenshot. Confirm which project module applies on OASIS.',
    options: ['IS480', 'IS481', 'IS483', 'IS484', 'IS485'].map(optionOf),
  },
  {
    id: 'CAP-MGT',
    name: 'Managing (Capabilities)',
    basket: 'smu-core',
    group: 'Capabilities',
    cu: DEFAULT_CU,
    compulsory: true,
    note: 'Doc list plus management courses found by title. The Managing attribute is not in the catalogue export, so confirm on OASIS. COR 1305 is excluded because it is already a fixed Capabilities course.',
    options: [
      'COR1301', 'COR1306', 'COR1307', 'COR1314',
      'COR-COMM1304', 'COR-OBHR1308', 'COR-OBHR1309', 'COR-OBHR1310', 'COR1703',
    ].map(optionOf),
  },
];

// --------------- TEXT SLOTS (type a course code or title, then confirm) ---------------
// The entry is stored as a custom module with id "TEXT-<slot id>". If the typed code matches the
// catalogue, the catalogue CU is used (so work-study electives count as 2).
export const TEXT_SLOTS = [
  {
    id: 'CAP-INT',
    name: 'Internship',
    basket: 'smu-core',
    group: 'Capabilities',
    placeholder: 'e.g. SE 401 or FNCE 317',
    note: 'Enter the internship course code, then confirm.',
  },
  {
    id: 'COM-CS',
    name: 'Community Service',
    basket: 'communities',
    group: 'Communities',
    placeholder: 'e.g. course code or title',
    note: 'Enter the community service course code or title, then confirm.',
  },
];

export const textSlotId = (slot) => `TEXT-${slot.id}`;

// --------------- TRACKS ---------------
// compulsory: courses from which compulsoryCount must be chosen.
// electives:  pool from which electivesCount must be chosen.
// Pools and counts come from the track screenshots.
export const TRACKS = [
  {
    id: 'PD',
    label: 'Product Development',
    compulsory: ['IS442', 'CS102'],
    compulsoryCount: 1,
    electives: [
      'SE201', 'CS465', 'SE301', 'IS458', 'IS492', 'IS412', 'CS440', 'CS464', 'IS469', 'CS447',
      'CS460', 'IS467', 'IS446', 'CS461', 'CS446', 'CS467', 'CS449', 'CS443', 'CS206', 'CS301',
    ],
    electivesCount: 3,
    note: null,
  },
  {
    id: 'FinTech',
    label: 'Financial Technology',
    compulsory: ['IS444'],
    compulsoryCount: 1,
    electives: [
      'IS4000', 'IS452', 'IS445', 'IS430', 'IS453', 'IS423', 'IS4002', 'IS467', 'IS465', 'IS419',
    ],
    electivesCount: 3,
    note: null,
  },
  {
    id: 'SC',
    label: 'Smart-City Management & Technology',
    compulsory: [],
    compulsoryCount: 0,
    electives: [
      'IS217', 'IS466', 'IS463', 'SMT201', 'CS447', 'CS460', 'POSC101', 'CS461',
      'IS4001', 'IS447', 'SMT481', 'IS468',
    ],
    electivesCount: 4,
    note: null,
  },
  {
    id: 'BA',
    label: 'Business Analytics',
    compulsory: ['IS217'],
    compulsoryCount: 1,
    electives: [
      'IS461', 'SE201', 'IS491', 'IS454', 'CS420', 'IS459', 'IS424', 'IS466', 'CS448', 'IS453',
      'IS469', 'IS415', 'IS460', 'IS446', 'IS455', 'CS421', 'IS4001', 'SMT481', 'IS434', 'IS450',
      'IS428',
    ],
    electivesCount: 3,
    note: null,
  },
];

export const TRACK_BY_ID = Object.fromEntries(TRACKS.map((t) => [t.id, t]));

// Setting key in the slot_selections table that stores the chosen track.
export const TRACK_SETTING_KEY = '__track__';

/** Setting key in slot_selections for the optional second track. */
export const SECOND_TRACK_SETTING_KEY = '__track2__';

/**
 * Slots generated for a track.
 *  - First track: four slots in Track Electives (ids TRK-1..4).
 *  - Second track (second = true): four slots taken from the IS Major Electives (first two)
 *    and Free Electives (last two), ids TRK2-1..4. This replaces the IS depth electives and two
 *    free electives.
 */
export function trackSlots(trackId, second = false) {
  const track = TRACK_BY_ID[trackId];
  if (!track) return [];
  const prefix = second ? 'TRK2' : 'TRK';
  const label  = second ? '2nd track: ' : '';
  const slots  = [];
  let n = 1;

  const basketFor = (index) => {
    if (!second) return 'track-elective';
    return index < 2 ? 'is-elective' : 'free-elective';
  };
  const push = (name, options, compulsory, note) => {
    const index = slots.length;
    slots.push({
      id: `${prefix}-${n++}`,
      name: label + name,
      basket: basketFor(index),
      group: track.label,
      cu: DEFAULT_CU,
      compulsory,
      note,
      options,
    });
  };

  if (track.compulsoryCount > 0) {
    push('Compulsory track course', track.compulsory.map(optionOf), true, null);
  }
  for (let i = 0; i < track.electivesCount; i++) {
    push(`Track elective ${i + 1}`, track.electives.map(optionOf), false, track.note);
  }
  return slots;
}

// --------------- TRACK METADATA (for the track selector) ---------------
export const TRACK_OPTIONS = [{ id: '', label: 'Choose a track…' }, ...TRACKS.map((t) => ({ id: t.id, label: t.label }))];

// --------------- Validation helper ---------------
// Returns a list of problems. Run with: node -e "import('./src/data/curriculum.js').then(m=>console.log(m.validate()))"
export function validate() {
  const problems = [];
  const sumBy = (arr) => arr.reduce((s, x) => s + x.cu, 0);
  for (const b of BASKETS) {
    const fixed = sumBy(FIXED_MODULES.filter((m) => m.basket === b.id));
    const slots = sumBy(SLOTS.filter((s) => s.basket === b.id));
    if (b.id === 'track-elective') continue; // depends on selected track; checked below
    if (fixed + slots > b.requiredCU) problems.push(`${b.label}: fixed+slot CU ${fixed + slots} exceeds required ${b.requiredCU}`);
  }
  for (const t of TRACKS) {
    const total = t.compulsoryCount + t.electivesCount;
    if (total !== 4) problems.push(`${t.label}: track requires ${total} CU, expected 4`);
    if (t.compulsoryCount > t.compulsory.length) problems.push(`${t.label}: compulsoryCount exceeds compulsory list`);
    if (t.electivesCount > t.electives.length) problems.push(`${t.label}: electivesCount exceeds electives pool`);
  }
  if (TOTAL_REQUIRED_CU !== 36) problems.push(`Total required CU is ${TOTAL_REQUIRED_CU}, expected 36`);
  const ids = [...FIXED_MODULES.map((m) => m.id), ...SLOTS.flatMap((s) => s.options.map((o) => o.id))];
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`Course appears in more than one fixed/slot position: ${[...new Set(dup)].join(', ')}`);
  return problems;
}
