import React, { useMemo, useState } from 'react';
import { CATALOGUE, CATALOGUE_BY_ID } from '../data/catalogue';
import { BASKET_BY_ID, cuOf } from '../data/curriculum';

const MAX_RESULTS = 60;

// Matches every word of the query against "code title", so "is 453" or "financial analytics" both work.
function matches(course, words) {
  const haystack = `${course.code} ${course.title}`.toLowerCase();
  return words.every((w) => haystack.includes(w));
}

/**
 * Props:
 *   onSave(entries)  receives an array of entries to add (one per checked course, or one manual entry).
 */
export default function AddModuleModal({ basketId, placedIds, onClose, onSave }) {
  const basket  = BASKET_BY_ID[basketId];
  const picker  = basket?.openPicker || 'all';

  const [query, setQuery]       = useState('');
  const [checked, setChecked]   = useState([]);     // catalogue entries ticked in the results
  const [manual, setManual]     = useState(false);
  const [manualForm, setManualForm] = useState({ code: '', name: '' });
  const [cu, setCu]             = useState(1);       // manual entry only; catalogue courses use their own CU
  const [error, setError]       = useState('');

  // IS Major Electives accept IS-subject or IS-related courses. Other baskets accept any course.
  const pool = useMemo(
    () => CATALOGUE.filter((c) => picker === 'all' || c.subject === 'IS' || c.isRelated),
    [picker]
  );

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length === 0) return [];
    return pool
      .filter((c) => !placedIds.has(c.id) && matches(c, words))
      .slice(0, MAX_RESULTS);
  }, [pool, placedIds, query]);

  const checkedIds = new Set(checked.map((c) => c.id));

  function toggle(course) {
    setError('');
    setChecked((list) =>
      list.some((c) => c.id === course.id)
        ? list.filter((c) => c.id !== course.id)
        : [...list, course]
    );
  }

  function catalogueEntry(course) {
    return {
      id: course.id,
      code: course.code,
      name: course.title,
      cu: cuOf(course),
      basket: basketId,
      track: null,
      note: course.grading === 'PNP' ? 'Pass/Fail course (not counted in GPA)' : null,
      created_at: new Date().toISOString(),
    };
  }

  function handleSave() {
    if (!manual) {
      if (checked.length === 0) {
        setError('Tick at least one course, or enter one manually.');
        return;
      }
      onSave(checked.map(catalogueEntry));
      onClose();
      return;
    }

    const cuNumber = parseFloat(cu);
    if (isNaN(cuNumber) || cuNumber <= 0) {
      setError('CUs must be a positive number.');
      return;
    }
    const code = manualForm.code.trim().toUpperCase();
    const name = manualForm.name.trim();
    if (!code) { setError('Course code is required.'); return; }
    if (!name) { setError('Course name is required.'); return; }

    // If the typed code is in the catalogue, reuse its id so the course-once rule still applies.
    const catalogueMatch = CATALOGUE_BY_ID[code.replace(/\s+/g, '')];
    const id = catalogueMatch ? catalogueMatch.id : `custom-${Math.random().toString(36).slice(2, 10)}`;
    if (placedIds.has(id)) {
      setError(`${code} is already in your plan.`);
      return;
    }

    onSave([{
      id,
      code,
      name,
      cu: cuNumber,
      basket: basketId,
      track: null,
      note: 'Entered manually, not in catalogue',
      created_at: new Date().toISOString(),
    }]);
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') onClose();
  }

  const addLabel = !manual && checked.length > 1 ? `Add ${checked.length} Courses` : 'Add Course';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6" onKeyDown={handleKeyDown}>
        <h2 className="text-lg font-bold text-smu-blue mb-1">Add to {basket?.label}</h2>
        <p className="text-xs text-gray-500 mb-4">
          {picker === 'is'
            ? `Showing IS and IS-related courses (${pool.length} in catalogue).`
            : `Searching all ${CATALOGUE.length} undergraduate courses.`}
        </p>

        {!manual ? (
          <div className="space-y-3">
            <input
              className="form-input w-full"
              placeholder="Search by code or title, e.g. IS 453 or financial analytics"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setError(''); }}
              autoFocus
            />

            <div className="border border-gray-200 rounded-md max-h-64 overflow-y-auto divide-y divide-gray-100">
              {query.trim() === '' && (
                <p className="text-xs text-gray-400 text-center py-6">Start typing to search.</p>
              )}
              {query.trim() !== '' && results.length === 0 && (
                <p className="text-xs text-gray-400 text-center py-6">No matching courses.</p>
              )}
              {results.map((c) => (
                <label
                  key={c.id}
                  className={`flex items-start gap-2 w-full px-3 py-2 text-xs cursor-pointer hover:bg-gray-50 ${
                    checkedIds.has(c.id) ? 'bg-smu-blue/10' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checkedIds.has(c.id)}
                    onChange={() => toggle(c)}
                    className="mt-0.5 w-4 h-4 rounded border-gray-300 text-smu-blue2 focus:ring-smu-blue2 shrink-0"
                  />
                  <span>
                    <span className="font-mono font-semibold text-smu-blue">{c.code}</span>{' '}
                    <span className="text-gray-700">{c.title}</span>
                    {c.grading === 'PNP' && <span className="ml-1 text-[10px] text-gray-400">(P/NP)</span>}
                    <span className="ml-1 text-[10px] text-gray-400">{cuOf(c)} CU</span>
                  </span>
                </label>
              ))}
            </div>

            <button className="text-xs text-gray-500 underline" onClick={() => { setManual(true); setError(''); }}>
              Course not listed? Enter it manually
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-0.5">
                Course Code <span className="text-red-500">*</span>
              </label>
              <input
                className="form-input"
                placeholder="e.g. IS 999"
                value={manualForm.code}
                onChange={(e) => { setManualForm((f) => ({ ...f, code: e.target.value })); setError(''); }}
                autoFocus
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-0.5">
                Course Name <span className="text-red-500">*</span>
              </label>
              <input
                className="form-input"
                value={manualForm.name}
                onChange={(e) => { setManualForm((f) => ({ ...f, name: e.target.value })); setError(''); }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-0.5">Credit Units (CU)</label>
              <input
                className="form-input w-24"
                type="number"
                min="0.5"
                max="4"
                step="0.5"
                value={cu}
                onChange={(e) => setCu(e.target.value)}
              />
            </div>
            <button className="text-xs text-gray-500 underline" onClick={() => { setManual(false); setError(''); }}>
              Back to catalogue search
            </button>
          </div>
        )}

        {error && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 rounded px-3 py-1.5">{error}</p>
        )}

        <div className="flex justify-end gap-2 mt-6">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>{addLabel}</button>
        </div>
      </div>
    </div>
  );
}
