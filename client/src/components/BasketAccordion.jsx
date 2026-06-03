import React, { useState } from 'react';
import { IS_MODS, SLOTS, IS_TRACKS, SEMS, GRADES } from '../data/curriculum';
import { usePlannerContext } from '../App';
import ModuleCard from './ModuleCard';
import SlotCard from './SlotCard';
import AddModuleModal from './AddModuleModal';

// ---- Custom module card (for free electives) ----
function CustomModuleCard({ module, onDelete }) {
  const { planState, updateModule } = usePlannerContext();
  const state     = planState[module.id] || {};
  const semester  = state.semester  || '';
  const grade     = state.grade     || '';
  const completed = !!state.completed;

  function handleChange(field, value) {
    updateModule(module.id, { ...state, [field]: value });
  }

  return (
    <div className={`card p-3 flex flex-col gap-2 ${completed ? 'opacity-80' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-sm text-smu-blue">{module.code}</span>
            <span className="badge-gray">{module.cu} CU</span>
            {module.track && <span className="badge-purple">{module.track}</span>}
          </div>
          <p className="text-xs text-gray-600 mt-0.5 line-clamp-2" title={module.name}>
            {module.name}
          </p>
          {module.note && (
            <p className="text-[10px] text-gray-400 italic mt-0.5">{module.note}</p>
          )}
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <label className="flex items-center gap-1 cursor-pointer" title="Mark as completed">
            <input
              type="checkbox"
              checked={completed}
              onChange={(e) => handleChange('completed', e.target.checked ? 1 : 0)}
              className="w-4 h-4 rounded border-gray-300 text-smu-blue2 focus:ring-smu-blue2"
            />
            <span className="text-[10px] text-gray-500">{completed ? 'Done' : 'Pending'}</span>
          </label>
          <button
            onClick={() => onDelete(module.id)}
            className="text-[10px] text-red-400 hover:text-red-600"
            title="Delete this module"
          >
            Remove
          </button>
        </div>
      </div>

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
    </div>
  );
}

// ---- Main BasketAccordion ----
export default function BasketAccordion({ basket }) {
  const [open, setOpen]           = useState(true);
  const [track, setTrack]         = useState('all');
  const [showModal, setShowModal] = useState(false);

  const { customModules, addCustomModule, deleteCustomModule, basketStats } = usePlannerContext();
  const stats = basketStats(basket.id);
  const pct   = basket.requiredCU > 0 ? Math.min((stats.done / basket.requiredCU) * 100, 100) : 0;

  // IS Core
  const isMods = IS_MODS.filter((m) => m.basket === basket.id);

  // IS Electives with track filter
  const electives = IS_MODS.filter((m) => m.basket === 'is-elective');
  const visibleElectives = track === 'all' ? electives : electives.filter((m) => m.track === track);

  // Slot-based baskets
  const slots = SLOTS.filter((s) => s.basket === basket.id);

  // Custom modules for this basket
  const customs = customModules.filter((cm) => cm.basket === basket.id);

  function handleSaveCustom(data) {
    addCustomModule({ ...data, basket: basket.id });
  }

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <button
        className="w-full flex items-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 transition-colors text-left"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`inline-block w-3 h-3 rounded-full shrink-0 ${basket.color}`} />
        <span className="font-semibold text-smu-blue flex-1">{basket.label}</span>
        <span className="text-xs text-gray-500 whitespace-nowrap">
          {stats.done}/{basket.requiredCU} CU done
        </span>
        <div className="w-24 bg-gray-200 rounded-full h-1.5 overflow-hidden shrink-0">
          <div
            className={`h-1.5 rounded-full ${basket.color} transition-all duration-300`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-gray-400 text-sm ml-1">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-4 pb-4 border-t border-gray-100">
          <p className="text-xs text-gray-400 italic mt-2 mb-3">{basket.description}</p>

          {/* IS Core */}
          {basket.id === 'is-core' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {isMods.map((m) => <ModuleCard key={m.id} module={m} />)}
            </div>
          )}

          {/* IS Electives */}
          {basket.id === 'is-elective' && (
            <>
              <div className="flex flex-wrap gap-1 mb-3">
                {IS_TRACKS.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTrack(t.id)}
                    className={`px-2 py-0.5 rounded-full text-xs font-medium transition-colors border ${
                      track === t.id
                        ? 'bg-smu-blue text-white border-smu-blue'
                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {visibleElectives.map((m) => <ModuleCard key={m.id} module={m} />)}
              </div>
              {visibleElectives.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-4">
                  No modules for this track.
                </p>
              )}

              <div className="mt-3">
                <button className="btn-secondary text-xs" onClick={() => setShowModal(true)}>
                  + Add Custom Elective
                </button>
              </div>
            </>
          )}

          {/* Slot-based baskets */}
          {(basket.id === 'smu-core' || basket.id === 'communities' || basket.id === 'civilisations') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {slots.map((slot) => <SlotCard key={slot.id} slot={slot} />)}
              {slots.length === 0 && (
                <p className="text-sm text-gray-400">No slots defined for this basket.</p>
              )}
            </div>
          )}

          {/* Free Electives */}
          {basket.id === 'free-elective' && (
            <>
              {customs.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-3">
                  {customs.map((cm) => (
                    <CustomModuleCard key={cm.id} module={cm} onDelete={deleteCustomModule} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 text-center py-4 mb-2">
                  No free electives added yet.
                </p>
              )}
              <button className="btn-gold text-sm" onClick={() => setShowModal(true)}>
                + Add Free Elective
              </button>
            </>
          )}
        </div>
      )}

      {showModal && (
        <AddModuleModal
          basketId={basket.id}
          onClose={() => setShowModal(false)}
          onSave={handleSaveCustom}
        />
      )}
    </div>
  );
}
