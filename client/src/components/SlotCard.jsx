import React from 'react';
import { SEMS, GRADES } from '../data/curriculum';
import { usePlannerContext } from '../App';

export default function SlotCard({ slot }) {
  const { slotSelections, slotState, selectSlot, updateSlotOption } = usePlannerContext();

  const selectedOptId = slotSelections[slot.id] || '';
  const optState      = (selectedOptId && slotState[selectedOptId]) || {};
  const semester      = optState.semester  || '';
  const grade         = optState.grade     || '';
  const completed     = !!optState.completed;

  const selectedOpt = slot.options.find((o) => o.id === selectedOptId);

  function handleSelectOption(optId) {
    selectSlot(slot.id, optId);
  }

  function handleOptChange(field, value) {
    if (!selectedOptId) return;
    updateSlotOption(selectedOptId, { ...optState, [field]: value });
  }

  return (
    <div className={`card p-3 flex flex-col gap-2 ${completed ? 'opacity-80' : ''}`}>
      {/* Slot header */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-sm text-smu-blue truncate max-w-[180px]" title={slot.name}>
              {slot.name}
            </span>
            {slot.compulsory && (
              <span className="badge bg-red-100 text-red-700">Required</span>
            )}
            <span className="badge-gray">{slot.cu} CU</span>
          </div>
        </div>

        {/* Completion checkbox — only shown when option selected */}
        {selectedOptId && (
          <label className="flex items-center gap-1 shrink-0 cursor-pointer mt-0.5" title="Mark as completed">
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => handleOptChange('completed', e.target.checked ? 1 : 0)}
              className="w-4 h-4 rounded border-gray-300 text-smu-blue2 focus:ring-smu-blue2"
            />
            <span className="text-[10px] text-gray-500">{completed ? 'Done' : 'Pending'}</span>
          </label>
        )}
      </div>

      {/* Module option selector */}
      <select
        className="form-select"
        value={selectedOptId}
        onChange={(e) => handleSelectOption(e.target.value)}
      >
        <option value="">— Select a module —</option>
        {slot.options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.code}: {opt.name}
          </option>
        ))}
      </select>

      {/* If option selected, show semester/grade */}
      {selectedOpt && (
        <>
          <div className="text-xs text-gray-500 italic px-0.5">
            {selectedOpt.code} — {selectedOpt.name}
          </div>
          <div className="flex gap-2">
            <select
              className="form-select flex-1"
              value={semester}
              onChange={(e) => handleOptChange('semester', e.target.value)}
            >
              <option value="">— Sem —</option>
              {SEMS.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>

            <select
              className="form-select w-20"
              value={grade}
              onChange={(e) => handleOptChange('grade', e.target.value)}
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
        </>
      )}
    </div>
  );
}
