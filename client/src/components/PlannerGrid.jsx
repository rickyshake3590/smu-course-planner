import React from 'react';
import { REGULAR_SEMS, SEMS, GRADES, BASKETS } from '../data/curriculum';
import { usePlannerContext } from '../App';

const BASKET_DOT = {
  'is-core':       'bg-blue-600',
  'is-elective':   'bg-purple-600',
  'smu-core':      'bg-indigo-700',
  'communities':   'bg-green-600',
  'civilisations': 'bg-yellow-600',
  'free-elective': 'bg-gray-500',
};

const BASKET_BADGE = {
  'is-core':       'badge-blue',
  'is-elective':   'badge-purple',
  'smu-core':      'bg-indigo-100 text-indigo-800 badge',
  'communities':   'badge-green',
  'civilisations': 'badge-gold',
  'free-elective': 'badge-gray',
};

function GradeChip({ grade }) {
  if (!grade) return null;
  const isGood  = ['A+', 'A', 'A-', 'B+', 'B'].includes(grade);
  const isOk    = ['B-', 'C+', 'C'].includes(grade);
  const base    = 'inline-flex items-center px-1 py-0.5 rounded text-[10px] font-bold';
  const cls     = isGood ? `${base} bg-green-100 text-green-800`
                : isOk   ? `${base} bg-yellow-100 text-yellow-800`
                :           `${base} bg-red-100 text-red-700`;
  return <span className={cls}>{grade}</span>;
}

function ModuleRow({ entry, onToggle }) {
  const dotCls    = BASKET_DOT[entry.basket] || 'bg-gray-400';
  const badgeCls  = BASKET_BADGE[entry.basket] || 'badge-gray';
  const basket    = BASKETS.find((b) => b.id === entry.basket);

  return (
    <div className={`flex items-center gap-1.5 py-1 border-b border-gray-50 last:border-0 ${entry.completed ? 'opacity-70' : ''}`}>
      <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${dotCls}`} title={basket?.label} />
      <span className="text-xs font-mono text-gray-700 shrink-0">{entry.code}</span>
      <span className="text-[10px] text-gray-500 flex-1 truncate" title={entry.name}>{entry.name}</span>
      <GradeChip grade={entry.grade} />
      <label className="cursor-pointer ml-1" title={entry.completed ? 'Mark incomplete' : 'Mark complete'}>
        <input
          type="checkbox"
          checked={entry.completed}
          onChange={() => onToggle(entry)}
          className="w-3 h-3 rounded border-gray-300 text-smu-blue2 focus:ring-smu-blue2"
        />
      </label>
    </div>
  );
}

function SemCard({ sem }) {
  const { semModules, semGPA, updateModule, updateSlotOption, planState, slotState, slotSelections } =
    usePlannerContext();

  const mods    = semModules(sem.id);
  const gpa     = semGPA(sem.id);
  const gpaStr  = gpa != null ? gpa.toFixed(2) : null;
  const totalCU = mods.reduce((s, m) => s + (m.cu || 0), 0);

  function handleToggle(entry) {
    const newVal = entry.completed ? 0 : 1;
    if (entry.type === 'module' || entry.type === 'custom') {
      const st = planState[entry.id] || {};
      updateModule(entry.id, { ...st, completed: newVal });
    } else if (entry.type === 'slot') {
      const optState = slotState[entry.id] || {};
      updateSlotOption(entry.id, { ...optState, completed: newVal });
    }
  }

  return (
    <div className="card p-3 flex flex-col">
      {/* Sem header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-smu-blue">{sem.label}</h3>
        <div className="flex items-center gap-1">
          {gpaStr && (
            <span className="text-[10px] text-gray-500">
              GPA <span className="font-bold text-smu-blue2">{gpaStr}</span>
            </span>
          )}
          <span className="badge-gray">{totalCU} CU</span>
        </div>
      </div>

      {/* Module list */}
      <div className="flex-1 min-h-[60px]">
        {mods.length === 0 ? (
          <p className="text-[10px] text-gray-300 text-center py-4">No modules assigned</p>
        ) : (
          mods.map((entry) => (
            <ModuleRow key={entry.id} entry={entry} onToggle={handleToggle} />
          ))
        )}
      </div>
    </div>
  );
}

function CumGPARow({ semIds }) {
  const { cumGPA } = usePlannerContext();

  return (
    <div className="grid grid-cols-2 gap-3 mt-1">
      {semIds.map((semId) => {
        const sem    = SEMS.find((s) => s.id === semId);
        const cgpa   = cumGPA(semId);
        const cgpaStr = cgpa != null ? cgpa.toFixed(2) : '—';
        return (
          <div key={semId} className="text-center text-[10px] text-gray-400 py-0.5">
            Cum GPA after {sem?.label}: <span className="font-semibold text-gray-600">{cgpaStr}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function PlannerGrid() {
  // Group regular sems by year (2 sems per year)
  const years = [1, 2, 3, 4];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-smu-blue mb-1">Semester Planner</h2>
        <p className="text-xs text-gray-500 mb-4">
          Assign modules to semesters from the Baskets view. Check boxes to mark modules complete.
        </p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-2 mb-4">
        {BASKETS.map((b) => (
          <div key={b.id} className="flex items-center gap-1">
            <span className={`w-2.5 h-2.5 rounded-full ${BASKET_DOT[b.id] || 'bg-gray-400'}`} />
            <span className="text-xs text-gray-500">{b.label}</span>
          </div>
        ))}
      </div>

      {years.map((year) => {
        const yearSems = REGULAR_SEMS.filter((s) => s.year === year);
        // Also include special term if present
        const specialTerm = SEMS.find((s) => s.year === year && s.sem === 3);

        return (
          <div key={year}>
            <h3 className="text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">
              Year {year}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {yearSems.map((sem) => (
                <SemCard key={sem.id} sem={sem} />
              ))}
            </div>
            <CumGPARow semIds={yearSems.map((s) => s.id)} />

            {/* Special term (collapsed by default) */}
            {specialTerm && (
              <div className="mt-2">
                <details>
                  <summary className="text-xs text-gray-400 cursor-pointer select-none hover:text-gray-600">
                    {specialTerm.label} (special term)
                  </summary>
                  <div className="mt-2 max-w-sm">
                    <SemCard sem={specialTerm} />
                  </div>
                </details>
              </div>
            )}
          </div>
        );
      })}

      {/* Overall GPA footer */}
      <OverallGPAFooter />
    </div>
  );
}

function OverallGPAFooter() {
  const { overallGPA, totalStats } = usePlannerContext();
  const gpa    = overallGPA();
  const stats  = totalStats();

  return (
    <div className="card p-4 bg-smu-blue text-white mt-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="text-xs text-blue-200">Overall CGPA (graded modules)</p>
          <p className="text-3xl font-bold">{gpa != null ? gpa.toFixed(2) : '—'}</p>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <p className="text-xs text-blue-200">Done</p>
            <p className="text-xl font-bold">{stats.done} CU</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-blue-200">Planned</p>
            <p className="text-xl font-bold">{stats.done + stats.planned} CU</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-blue-200">Required</p>
            <p className="text-xl font-bold">{stats.required} CU</p>
          </div>
        </div>
      </div>
    </div>
  );
}
