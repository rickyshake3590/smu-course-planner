// Builds the plan as a CSV table that opens cleanly in Excel (one row per course position).

const HEADERS = [
  'Basket',
  'Position',
  'Type',
  'Course Code',
  'Course Name',
  'CU',
  'Semester',
  'Status',
  'Grade',
  'GPA Points',
];

// Quote a cell when it contains a comma, quote or line break. Double any quotes inside.
function cell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

// rows: [{ basket, position, type, code, name, cu, semester, status, grade, gpa }]
// Returns CSV text with a UTF-8 byte-order mark so Excel reads special characters correctly.
export function buildPlanCsv(rows) {
  const lines = [HEADERS.map(cell).join(',')];
  for (const r of rows) {
    const values = [r.basket, r.position, r.type, r.code, r.name, r.cu, r.semester, r.status, r.grade, r.gpa];
    lines.push(values.map(cell).join(','));
  }
  return '﻿' + lines.join('\r\n') + '\r\n';
}
