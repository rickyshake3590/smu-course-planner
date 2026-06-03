// ============================================================
// SMU IS Curriculum Data — AY2025/2026
// Verify against official SMU IS handbook before use.
// ============================================================

// --------------- GRADES (SMU 4.3 scale) ---------------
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
];

export function gradeGPA(value) {
  const g = GRADES.find((g) => g.value === value);
  return g ? g.gpa : null;
}

// --------------- SEMESTERS ---------------
export const SEMS = [
  { id: 'Y1S1', label: 'Y1 Sem 1', year: 1, sem: 1 },
  { id: 'Y1S2', label: 'Y1 Sem 2', year: 1, sem: 2 },
  { id: 'Y1ST', label: 'Y1 Special Term', year: 1, sem: 3 },
  { id: 'Y2S1', label: 'Y2 Sem 1', year: 2, sem: 1 },
  { id: 'Y2S2', label: 'Y2 Sem 2', year: 2, sem: 2 },
  { id: 'Y2ST', label: 'Y2 Special Term', year: 2, sem: 3 },
  { id: 'Y3S1', label: 'Y3 Sem 1', year: 3, sem: 1 },
  { id: 'Y3S2', label: 'Y3 Sem 2', year: 3, sem: 2 },
  { id: 'Y3ST', label: 'Y3 Special Term', year: 3, sem: 3 },
  { id: 'Y4S1', label: 'Y4 Sem 1', year: 4, sem: 1 },
  { id: 'Y4S2', label: 'Y4 Sem 2', year: 4, sem: 2 },
];

// Regular semesters (for grid view — excludes special terms)
export const REGULAR_SEMS = SEMS.filter((s) => s.sem !== 3);

// --------------- IS CORE MODULES ---------------
// cu = Credit Units
export const IS_CORE = [
  { id: 'IS101', code: 'IS101', name: 'Digitalization and Society', cu: 1, compulsory: true, basket: 'is-core', track: null, note: 'Freshmen only, non-graded' },
  { id: 'IS111', code: 'IS111', name: 'Introduction to Programming', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS112', code: 'IS112', name: 'Data Management', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS113', code: 'IS113', name: 'Web Application Development I', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS211', code: 'IS211', name: 'Interaction Design and Prototyping', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS212', code: 'IS212', name: 'Software Engineering', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS213', code: 'IS213', name: 'Enterprise Solution Management', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS214', code: 'IS214', name: 'IT Project Management', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS215', code: 'IS215', name: 'Web Application Development II', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS216', code: 'IS216', name: 'Cybersecurity', cu: 1, compulsory: true, basket: 'is-core', track: null, note: null },
  { id: 'IS311', code: 'IS311', name: 'Analytics Capstone I', cu: 1, compulsory: true, basket: 'is-core', track: null, note: 'Pre-req: IS track modules' },
  { id: 'IS312', code: 'IS312', name: 'Analytics Capstone II', cu: 1, compulsory: true, basket: 'is-core', track: null, note: 'Continuation of IS311' },
];

// --------------- IS ELECTIVES by TRACK ---------------
export const IS_ELECTIVES = [
  // Business Analytics
  { id: 'IS428', code: 'IS428', name: 'Visual Analytics for Business Intelligence', cu: 1, compulsory: false, basket: 'is-elective', track: 'BA', note: null },
  { id: 'IS434', code: 'IS434', name: 'Smart Nation and Digital Government', cu: 1, compulsory: false, basket: 'is-elective', track: 'BA', note: 'Also Smart-City track' },
  { id: 'IS459', code: 'IS459', name: 'Text Analytics and Applications', cu: 1, compulsory: false, basket: 'is-elective', track: 'BA', note: null },
  { id: 'IS460', code: 'IS460', name: 'Numerical Methods and Statistics for Analytics', cu: 1, compulsory: false, basket: 'is-elective', track: 'BA', note: null },
  // FinTech
  { id: 'IS444', code: 'IS444', name: 'Digital Payments and Blockchain', cu: 1, compulsory: false, basket: 'is-elective', track: 'FinTech', note: null },
  { id: 'IS446', code: 'IS446', name: 'Robo-Advisors and AI in Finance', cu: 1, compulsory: false, basket: 'is-elective', track: 'FinTech', note: null },
  { id: 'IS447', code: 'IS447', name: 'InsurTech and RegTech', cu: 1, compulsory: false, basket: 'is-elective', track: 'FinTech', note: null },
  { id: 'IS450', code: 'IS450', name: 'Digital Banking and FinTech Ecosystems', cu: 1, compulsory: false, basket: 'is-elective', track: 'FinTech', note: null },
  // Product Development
  { id: 'IS452', code: 'IS452', name: 'App Design and Development', cu: 1, compulsory: false, basket: 'is-elective', track: 'PD', note: null },
  { id: 'IS453', code: 'IS453', name: 'Social Computing', cu: 1, compulsory: false, basket: 'is-elective', track: 'PD', note: null },
  { id: 'IS454', code: 'IS454', name: 'Entrepreneurial Product Development', cu: 1, compulsory: false, basket: 'is-elective', track: 'PD', note: null },
  // Digital & Cloud Solutions
  { id: 'IS442', code: 'IS442', name: 'Cloud Infrastructure and DevOps', cu: 1, compulsory: false, basket: 'is-elective', track: 'DCS', note: null },
  { id: 'IS443', code: 'IS443', name: 'Microservices and API Design', cu: 1, compulsory: false, basket: 'is-elective', track: 'DCS', note: null },
  { id: 'IS456', code: 'IS456', name: 'Big Data Tools and Platforms', cu: 1, compulsory: false, basket: 'is-elective', track: 'DCS', note: null },
  // Smart-City
  { id: 'IS425', code: 'IS425', name: 'Geographic Information Systems', cu: 1, compulsory: false, basket: 'is-elective', track: 'SC', note: null },
  { id: 'IS441', code: 'IS441', name: 'Internet of Things: Technologies and Applications', cu: 1, compulsory: false, basket: 'is-elective', track: 'SC', note: null },
];

// All IS modules combined
export const IS_MODS = [...IS_CORE, ...IS_ELECTIVES];

// Track metadata
export const IS_TRACKS = [
  { id: 'all',    label: 'All Tracks' },
  { id: 'BA',     label: 'Business Analytics' },
  { id: 'FinTech',label: 'FinTech' },
  { id: 'PD',     label: 'Product Development' },
  { id: 'DCS',    label: 'Digital & Cloud Solutions' },
  { id: 'SC',     label: 'Smart-City' },
];

// --------------- SMU CORE SLOTS ---------------
// Each slot has an id, name, required CU, and a list of module options
export const SLOTS = [
  // --- SMU Core Capabilities (6 slots) ---
  {
    id: 'CORE-COM',
    name: 'Core Curriculum: Communication',
    basket: 'smu-core',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COR-COMM1', code: 'COR-COMM1', name: 'Writing and Reasoning' },
      { id: 'COR-COMM2', code: 'COR-COMM2', name: 'Persuasion and Argumentation' },
    ],
  },
  {
    id: 'CORE-ETH',
    name: 'Core Curriculum: Ethics and Social Responsibility',
    basket: 'smu-core',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COR-ETHICS1', code: 'MGMT001', name: 'Ethics and Social Responsibility' },
      { id: 'COR-ETHICS2', code: 'COR-ETH2', name: 'Business Ethics' },
    ],
  },
  {
    id: 'CORE-ECON',
    name: 'Core Curriculum: Economics',
    basket: 'smu-core',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COR-ECON1', code: 'ECON101', name: 'Principles of Economics (Micro)' },
      { id: 'COR-ECON2', code: 'ECON102', name: 'Principles of Economics (Macro)' },
    ],
  },
  {
    id: 'CORE-QUANT',
    name: 'Core Curriculum: Quantitative Reasoning',
    basket: 'smu-core',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COR-QUANT1', code: 'STAT101', name: 'Statistical Theory and Methods' },
      { id: 'COR-QUANT2', code: 'QF101',   name: 'Calculus and Linear Algebra' },
    ],
  },
  {
    id: 'CORE-BUS',
    name: 'Core Curriculum: Business Fundamentals',
    basket: 'smu-core',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COR-BUS1', code: 'MGMT101', name: 'Management and Organization' },
      { id: 'COR-BUS2', code: 'MKT101',  name: 'Marketing' },
      { id: 'COR-BUS3', code: 'ACCT101', name: 'Accounting' },
    ],
  },
  {
    id: 'CORE-LAW',
    name: 'Core Curriculum: Legal Environment of Business',
    basket: 'smu-core',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COR-LAW1', code: 'LAW101', name: 'Law and Business Environment' },
      { id: 'COR-LAW2', code: 'LAW102', name: 'Contract Law Essentials' },
    ],
  },
  // --- SMU Core Communities (4 slots) ---
  {
    id: 'COMM-1',
    name: 'Communities: Cluster 1 (Service Learning)',
    basket: 'communities',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COMM1-SL1', code: 'CIS001', name: 'Community Involvement and Service 1' },
      { id: 'COMM1-SL2', code: 'CIS002', name: 'Community Involvement and Service 2' },
    ],
  },
  {
    id: 'COMM-2',
    name: 'Communities: Cluster 2 (Global Exposure)',
    basket: 'communities',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'COMM2-GE1', code: 'GEX001', name: 'Global Perspectives Seminar' },
      { id: 'COMM2-GE2', code: 'GEX002', name: 'Cross-Cultural Communication' },
    ],
  },
  {
    id: 'COMM-3',
    name: 'Communities: Cluster 3 (Interdisciplinary)',
    basket: 'communities',
    cu: 1,
    compulsory: false,
    options: [
      { id: 'COMM3-ID1', code: 'ISMT001', name: 'Technology and Society' },
      { id: 'COMM3-ID2', code: 'ISMT002', name: 'Digital Futures' },
      { id: 'COMM3-ID3', code: 'ISMT003', name: 'Sustainability and Smart Systems' },
    ],
  },
  {
    id: 'COMM-4',
    name: 'Communities: Cluster 4 (Leadership)',
    basket: 'communities',
    cu: 1,
    compulsory: false,
    options: [
      { id: 'COMM4-LD1', code: 'LDR001', name: 'Leadership in Practice' },
      { id: 'COMM4-LD2', code: 'LDR002', name: 'Team Dynamics and Leadership' },
    ],
  },
  // --- SMU Core Civilisations (2 slots) ---
  {
    id: 'CIV-1',
    name: 'Civilisations and Cultures: Slot 1',
    basket: 'civilisations',
    cu: 1,
    compulsory: true,
    options: [
      { id: 'CIV1-EAC', code: 'CIV001', name: 'East Asian Civilisations' },
      { id: 'CIV1-IND', code: 'CIV002', name: 'Indian Civilisation' },
      { id: 'CIV1-ISL', code: 'CIV003', name: 'Islamic Civilisation and Culture' },
      { id: 'CIV1-EUR', code: 'CIV004', name: 'European Civilisations' },
    ],
  },
  {
    id: 'CIV-2',
    name: 'Civilisations and Cultures: Slot 2',
    basket: 'civilisations',
    cu: 1,
    compulsory: false,
    options: [
      { id: 'CIV2-WC1', code: 'CIV005', name: 'World Heritage and Cultures' },
      { id: 'CIV2-WC2', code: 'CIV006', name: 'Arts and Humanities: Asia in Context' },
    ],
  },
];

// --------------- BASKETS ---------------
export const BASKETS = [
  {
    id: 'is-core',
    label: 'IS Core',
    requiredCU: 12,
    color: 'bg-blue-600',
    colorLight: 'bg-blue-100',
    textColor: 'text-blue-800',
    description: 'Compulsory IS foundation and advanced modules.',
  },
  {
    id: 'is-elective',
    label: 'IS Electives',
    requiredCU: 4,
    color: 'bg-purple-600',
    colorLight: 'bg-purple-100',
    textColor: 'text-purple-800',
    description: 'Choose electives from one or more IS tracks.',
  },
  {
    id: 'smu-core',
    label: 'SMU Core Capabilities',
    requiredCU: 6,
    color: 'bg-smu-blue',
    colorLight: 'bg-indigo-100',
    textColor: 'text-indigo-800',
    description: 'Six cross-disciplinary core curriculum modules.',
  },
  {
    id: 'communities',
    label: 'Communities',
    requiredCU: 4,
    color: 'bg-green-600',
    colorLight: 'bg-green-100',
    textColor: 'text-green-800',
    description: 'Service learning, global exposure, and leadership.',
  },
  {
    id: 'civilisations',
    label: 'Civilisations & Cultures',
    requiredCU: 2,
    color: 'bg-yellow-600',
    colorLight: 'bg-yellow-100',
    textColor: 'text-yellow-800',
    description: 'Two civilisation and culture elective slots.',
  },
  {
    id: 'free-elective',
    label: 'Free Electives',
    requiredCU: 8,
    color: 'bg-gray-500',
    colorLight: 'bg-gray-100',
    textColor: 'text-gray-700',
    description: 'Any modules to fulfil remaining CU requirements.',
  },
];

export const TOTAL_REQUIRED_CU = BASKETS.reduce((s, b) => s + b.requiredCU, 0);

// --------------- BASKET PLANS ---------------
// Pre-defined semester assignments for IS Core modules
export const PLANS = {
  A: {
    label: 'Basket A (Standard)',
    description: 'Standard IS programme plan — recommended for most students.',
    assignments: {
      IS111: 'Y1S1',
      IS101: 'Y1S1',
      IS112: 'Y1S1',
      IS113: 'Y1S2',
      IS211: 'Y2S1',
      IS212: 'Y2S1',
      IS213: 'Y2S2',
      IS214: 'Y2S2',
      IS215: 'Y2S2',
      IS216: 'Y3S1',
      IS311: 'Y3S1',
      IS312: 'Y3S2',
    },
  },
  B: {
    label: 'Basket B (Accelerated)',
    description: 'Accelerated plan front-loading more IS modules.',
    assignments: {
      IS101: 'Y1S1',
      IS111: 'Y1S1',
      IS112: 'Y1S2',
      IS113: 'Y1S2',
      IS211: 'Y1S2',
      IS212: 'Y2S1',
      IS213: 'Y2S1',
      IS214: 'Y2S1',
      IS215: 'Y2S2',
      IS216: 'Y2S2',
      IS311: 'Y3S1',
      IS312: 'Y3S2',
    },
  },
};
