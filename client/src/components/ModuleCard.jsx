import React from 'react';
import { SEMS, GRADES } from '../data/curriculum';
import { usePlannerContext } from '../App';

const TRACK_COLORS = {
  BA:     'badge-blue',
  FinTech:'badge-gold',
  PD:     'badge-green',
  DCS:    'badge-purple',
  SC:     'badge-gray',
};

export default function ModuleCard({ module }) {
  const { planState, updateModule } = usePlannerContext();
  const state = planState[module.id] || {};

  const semester  = state.semester  || '';
  const grade     = state.grade     || '';
  const completed = !!state.completed;

  function handleChange(field, value) {
    updateModule(module.id, { ...state, [field]: value });
  }

  return (
    <div
      className={`card p-3 flex flex-col gap-2 transition-opacity ${
        completed ? 'opacity-80' : ''
      }`}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-sm text-smu-blue">{module.code}</span>
            {module.compulsory && (
              <span className="badge bg-red-100 text-red-700">Core</span>
            )}
            <span className="badge-gray">{module.cu} CU</span>
            {module.track && (
              <span className={TRACK_COLORS[module.track] || 'badge-gray'}>
                {module.track}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 mt-0.5 line-clamp-2" title={module.name}>
            {module.name}
          </p>
          {module.note && (
            <p className="text-[10px] text-gray-400 italic mt-0.5">{module.note}</p>
          )}
        </div>

        {/* Completion checkbox */}
        <label className="flex items-center gap-1 shrink-0 cursor-pointer mt-0.5" title="Mark as completed">
          <input
            type="checkbox"
            checked={completed}
            onChange={(e) => handleChange('completed', e.target.checked ? 1 : 0)}
            className="w-4 h-4 rounded border-gray-300 text-smu-blue2 focus:ring-smu-blue2"
          />
          <span className="text-[10px] text-gray-500">{completed ? 'Done' : 'Pending'}</span>
        </label>
      </div>

      {/* Semester & Grade */}
      <div className="flex gap-2">
        <select
          className="form-select flex-1"
          value={semester}
          onChange={(e) => handleChange('semester', e.target.value)}
        >
          <option value="">— Sem —</option>
          {SEMS.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>

        <select
          className="form-select w-20"
          value={grade}
          onChange={(e) => handleChange('grade', e.target.value)}
        >
          <option value="">Grade</option>
          {GRADES.map((g) => (
            <option key={g.value} value={g.value}>{g.label}</option>
          ))}
        </select>
      </div>

      {grade && (
        <div className="text-[10px] text-gray-500">
          GPA points: {GRADES.find((g) => g.value === grade)?.gpa?.toFixed(1) ?? '—'}
        </div>
      )}
    </div>
  );
}
