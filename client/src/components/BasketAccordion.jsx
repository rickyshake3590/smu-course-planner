import React, { useState } from 'react';
import {
  FIXED_MODULES, TRACK_OPTIONS, TRACK_BY_ID, GRADES, SEMS, TEXT_SLOTS, textSlotId, cuOf, customCu,
} from '../data/curriculum';
import { CATALOGUE_BY_ID } from '../data/catalogue';
import { usePlannerContext } from '../App';
import ModuleCard from './ModuleCard';
import SlotCard from './SlotCard';
import AddModuleModal from './AddModuleModal';

// Sort by course code, numbers compared as numbers (IS 112 before IS 1000, COR-IS 1704 after COR 2100).
const byCode = (a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' });

// ---- Text slot: type a course code or title, then confirm. Counts toward the basket's CU. ----
function TextSlotForm({ slot, placedIds, onSave }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleConfirm() {
    const raw = value.trim();
    if (!raw) { setError('Enter a course code or title.'); return; }

    // If the text matches a catalogue code, use that course's title and CU (work-study electives are 2 CU).
    const norm  = raw.replace(/\s+/g, '').toUpperCase();
    const match = CATALOGUE_BY_ID[norm];
    if (placedIds.has(norm)) { setError(`${match?.code ?? raw} is already in your plan.`); return; }

    onSave({
      id: textSlotId(slot),
      code: match ? match.code : raw,
      name: match ? match.title : raw,
      cu: match ? cuOf(match) : 1,
      basket: slot.basket,
      track: null,
      note: slot.name,
      created_at: new Date().toISOString(),
    });
  }

  return (
    <div className="card p-3 flex flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className="font-semibold text-sm text-smu-blue">{slot.name}</span>
        <span className="badge-gray">1 CU</span>
      </div>
      <p className="text-[10px] text-gray-400 italic">{slot.note}</p>
      <div className="flex gap-2">
        <input
          className="form-input flex-1"
          placeholder={slot.placeholder}
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); }}
        />
        <button className="btn-primary text-xs" onClick={handleConfirm}>Confirm</button>
      </div>
      {error && <p className="text-xs text-red-600 bg-red-50 rounded px-2 py-1">{error}</p>}
    </div>
  );
}

// ---- Exemptions (Free Electives): courses the student is exempt from. They carry 0 CU. ----
const EXEMPTION_BASKET = 'exemption';

function ExemptionForm({ onSave }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function handleConfirm() {
    const raw = value.trim();
    if (!raw) { setError('Enter a course code or title.'); return; }
    const match = CATALOGUE_BY_ID[raw.replace(/\s+/g, '').toUpperCase()];
    onSave({
      id: `EXEMPT-${Math.random().toString(36).slice(2, 10)}`,
      code: match ? match.code : raw,
      name: match ? match.title : raw,
      cu: match ? cuOf(match) : 1,
      basket: EXEMPTION_BASKET,
      track: null,
      note: 'Exempted',
      created_at: new Date().toISOString(),
    });
    setValue('');
    setError('');
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <input
          className="form-input flex-1"
          placeholder="Course code or title to exempt, e.g. COR 1100"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(''); }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleConfirm(); }}
        />
        <button className="btn-secondary text-xs" onClick={handleConfirm}>Confirm</button>
      </div>
      {error && <p className="text-xs text-red-600 bg-red-50 rounded px-2 py-1">{error}</p>}
    </div>
  );
}

function ExemptionCard({ entry, onDelete }) {
  return (
    <div className="card p-3 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <span className="font-bold text-sm text-smu-blue">{entry.code}</span>
        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2" title={entry.name}>{entry.name}</p>
        <p className="text-[10px] text-gray-400 italic mt-0.5">Exempt: counts as done ({entry.cu} CU)</p>
      </div>
      <button onClick={() => onDelete(entry.id)} className="text-[10px] text-red-400 hover:text-red-600 shrink-0">
        Remove
      </button>
    </div>
  );
}

// ---- Open pick card (catalogue course added to a basket) ----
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
            <span className="badge-gray">{customCu(module)} CU</span>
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
            title="Remove this course from the plan"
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
  const [showModal, setShowModal] = useState(false);

  const {
    customModules, addCustomModule, deleteCustomModule, basketStats,
    currentTrack, setTrack, currentSecondTrack, setSecondTrack, activeSlots, placedIds,
  } = usePlannerContext();

  const stats = basketStats(basket.id);
  const pct   = basket.requiredCU > 0 ? Math.min((stats.done / basket.requiredCU) * 100, 100) : 0;

  const fixed   = FIXED_MODULES.filter((m) => m.basket === basket.id).sort(byCode);
  const groups  = [...new Set(fixed.map((m) => m.group))];
  const slots   = activeSlots.filter((s) => s.basket === basket.id);
  const exemptions = customModules.filter((cm) => cm.basket === EXEMPTION_BASKET).sort(byCode);
  const textSlots = TEXT_SLOTS.filter((t) => t.basket === basket.id);
  const textIds   = new Set(textSlots.map(textSlotId));
  // Text-slot entries are shown in their own slot, so they are left out of the open-pick list.
  const customs   = customModules
    .filter((cm) => cm.basket === basket.id && !textIds.has(cm.id))
    .sort(byCode);
  const isTrackBasket = basket.id === 'track-elective';
  const trackNote     = TRACK_BY_ID[currentTrack]?.note;

  // The dialog passes an array (one entry per ticked course). Add them one after another.
  async function handleSaveCustom(entries) {
    for (const entry of entries) {
      await addCustomModule(entry);
    }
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

          {/* Track selector */}
          {isTrackBasket && (
            <div className="mb-3 flex flex-col gap-1 max-w-sm">
              <label className="text-xs font-medium text-gray-700">Track</label>
              <select
                className="form-select"
                value={currentTrack}
                onChange={(e) => setTrack(e.target.value)}
              >
                {TRACK_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
              {!currentTrack && (
                <p className="text-xs text-gray-400">Choose a track to see its four course slots.</p>
              )}
              {trackNote && <p className="text-[10px] text-amber-700 bg-amber-50 rounded px-2 py-1">{trackNote}</p>}

              {/* Optional second track */}
              <label className="text-xs font-medium text-gray-700 mt-2">Second track (optional)</label>
              <select
                className="form-select"
                value={currentSecondTrack}
                disabled={!currentTrack}
                onChange={(e) => setSecondTrack(e.target.value)}
              >
                <option value="">None</option>
                {TRACK_OPTIONS.slice(1)
                  .filter((t) => t.id !== currentTrack)
                  .map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
              </select>
              {currentSecondTrack && (
                <p className="text-[10px] text-amber-700 bg-amber-50 rounded px-2 py-1">
                  The second track takes 2 IS Major Elective slots and 2 Free Elective slots. IS Major Electives are
                  fully used by the second track, so no other IS electives can be added.
                </p>
              )}
            </div>
          )}

          {/* Fixed (compulsory) modules, grouped */}
          {groups.map((g) => (
            <div key={g} className="mb-4">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{g}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {fixed.filter((m) => m.group === g).map((m) => <ModuleCard key={m.id} module={m} />)}
              </div>
            </div>
          ))}

          {/* Choice slots (pick one course per slot) */}
          {slots.length > 0 && (
            <div className="mb-4">
              {fixed.length > 0 && (
                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Choose one per slot</h4>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {slots.map((slot) => <SlotCard key={slot.id} slot={slot} />)}
              </div>
            </div>
          )}

          {/* Text slots (Internship, Community Service) */}
          {textSlots.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-4">
              {textSlots.map((slot) => {
                const entry = customModules.find((cm) => cm.id === textSlotId(slot));
                return entry ? (
                  <CustomModuleCard key={slot.id} module={entry} onDelete={deleteCustomModule} />
                ) : (
                  <TextSlotForm key={slot.id} slot={slot} placedIds={placedIds} onSave={addCustomModule} />
                );
              })}
            </div>
          )}

          {/* Open picks added from the catalogue */}
          {customs.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 mb-3">
              {customs.map((cm) => (
                <CustomModuleCard key={cm.id} module={cm} onDelete={deleteCustomModule} />
              ))}
            </div>
          )}

          {basket.openPicker && !(basket.id === 'is-elective' && currentSecondTrack) && (
            <button className="btn-secondary text-xs" onClick={() => setShowModal(true)}>
              {basket.id === 'is-elective' ? '+ Add IS Elective' : '+ Add Course'}
            </button>
          )}

          {/* Exemptions: listed only, no CU */}
          {basket.id === 'free-elective' && (
            <div className="mt-5 pt-4 border-t border-gray-100">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Exemptions</h4>
              <p className="text-[10px] text-gray-400 italic mb-2">
                Courses you are exempt from. Each counts as done toward Free Electives.
              </p>
              {exemptions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-3">
                  {exemptions.map((entry) => (
                    <ExemptionCard key={entry.id} entry={entry} onDelete={deleteCustomModule} />
                  ))}
                </div>
              )}
              <ExemptionForm onSave={addCustomModule} />
            </div>
          )}
        </div>
      )}

      {showModal && (
        <AddModuleModal
          basketId={basket.id}
          placedIds={placedIds}
          onClose={() => setShowModal(false)}
          onSave={handleSaveCustom}
        />
      )}
    </div>
  );
}
