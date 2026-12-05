import React, { useMemo, useState } from 'react';
import { CATALOGUE, CATALOGUE_BY_ID } from '../data/catalogue';
import { BASKET_BY_ID, cuOf } from '../data/curriculum';

const MAX_RESULTS = 60;

// Matches every word of the query against "code title", so "is 453" or "financial analytics" both work.
function matches(course, words) {
  const haystack = `${course.code} ${course.title}`.toLowerCase();
  return words.every((w) => haystack.includes(w));
}

export default function AddModuleModal({ basketId, placedIds, onClose, onSave }) {
  const basket  = BASKET_BY_ID[basketId];
  const picker  = basket?.openPicker || 'all';

  const [query, setQuery]     = useState('');
  const [selected, setSelected] = useState(null);  // catalogue entry
  const [manual, setManual]   = useState(false);
  const [manualForm, setManualForm] = useState({ code: '', name: '' });
  const [cu, setCu]           = useState(1);
  const [error, setError]     = useState('');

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

  const cuNumber = parseFloat(cu);

  function handleSave() {
    if (isNaN(cuNumber) || cuNumber <= 0) {
      setError('CUs must be a positive number.');
      return;
    }

    if (!manual) {
      if (!selected) {
        setError('Search for a course and select it, or enter one manually.');
        return;
      }
      onSave({
        id: selected.id,
        code: selected.code,
        name: selected.title,
        cu: cuNumber,
        basket: basketId,
        track: null,
        note: selected.grading === 'PNP' ? 'Pass/Fail course (not counted in GPA)' : null,
        created_at: new Date().toISOString(),
      });
      onClose();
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

    onSave({
      id,
      code,
      name,
      cu: cuNumber,
      basket: basketId,
      track: null,
      note: 'Entered manually, not in catalogue',
      created_at: new Date().toISOString(),
    });
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === 'Escape') onClose();
  }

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
              onChange={(e) => { setQuery(e.target.value); setSelected(null); setError(''); }}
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
                <button
                  key={c.id}
                  onClick={() => { setSelected(c); setCu(cuOf(c)); setError(''); }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 ${
                    selected?.id === c.id ? 'bg-smu-blue/10' : ''
                  }`}
                >
                  <span className="font-mono font-semibold text-smu-blue">{c.code}</span>{' '}
                  <span className="text-gray-700">{c.title}</span>
                  {c.grading === 'PNP' && <span className="ml-1 text-[10px] text-gray-400">(P/NP)</span>}
                </button>
              ))}
            </div>

            {selected && (
              <p className="text-xs text-gray-600 bg-blue-50 rounded px-3 py-1.5">
                Selected: <span className="font-semibold">{selected.code}</span> {selected.title}
              </p>
            )}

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
            <button className="text-xs text-gray-500 underline" onClick={() => { setManual(false); setError(''); }}>
              Back to catalogue search
            </button>
          </div>
        )}

        <div className="mt-4">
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

        {error && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 rounded px-3 py-1.5">{error}</p>
        )}

        <div className="flex justify-end gap-2 mt-6">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Add Course</button>
        </div>
      </div>
    </div>
  );
}
