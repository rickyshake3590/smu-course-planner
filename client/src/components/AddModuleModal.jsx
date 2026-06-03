import React, { useState } from 'react';

const TRACKS = [
  { value: '',       label: 'None' },
  { value: 'BA',     label: 'Business Analytics' },
  { value: 'FinTech',label: 'FinTech' },
  { value: 'PD',     label: 'Product Development' },
  { value: 'DCS',    label: 'Digital & Cloud Solutions' },
  { value: 'SC',     label: 'Smart-City' },
];

function generateId() {
  return 'custom-' + Math.random().toString(36).slice(2, 10);
}

export default function AddModuleModal({ basketId, onClose, onSave }) {
  const [form, setForm] = useState({
    code: '',
    name: '',
    cu: 1,
    track: '',
    note: '',
  });
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError('');
  }

  function handleSave() {
    if (!form.code.trim()) {
      setError('Module code is required.');
      return;
    }
    if (!form.name.trim()) {
      setError('Module name is required.');
      return;
    }
    const cu = parseFloat(form.cu);
    if (isNaN(cu) || cu <= 0) {
      setError('CUs must be a positive number.');
      return;
    }

    onSave({
      id: generateId(),
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      cu,
      basket: basketId || 'free-elective',
      track: form.track || null,
      note: form.note.trim() || null,
      created_at: new Date().toISOString(),
    });
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6"
        onKeyDown={handleKeyDown}
      >
        <h2 className="text-lg font-bold text-smu-blue mb-4">Add Custom Module</h2>

        <div className="space-y-3">
          {/* Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-0.5">
              Module Code <span className="text-red-500">*</span>
            </label>
            <input
              className="form-input"
              placeholder="e.g. CS201"
              value={form.code}
              onChange={(e) => handleChange('code', e.target.value)}
              autoFocus
            />
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-0.5">
              Module Name <span className="text-red-500">*</span>
            </label>
            <input
              className="form-input"
              placeholder="e.g. Algorithms"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
          </div>

          {/* CUs */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-0.5">
              Credit Units (CU)
            </label>
            <input
              className="form-input"
              type="number"
              min="0.5"
              max="4"
              step="0.5"
              value={form.cu}
              onChange={(e) => handleChange('cu', e.target.value)}
            />
          </div>

          {/* Track */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-0.5">Track</label>
            <select
              className="form-select"
              value={form.track}
              onChange={(e) => handleChange('track', e.target.value)}
            >
              {TRACKS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Note */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-0.5">Note</label>
            <input
              className="form-input"
              placeholder="Optional note"
              value={form.note}
              onChange={(e) => handleChange('note', e.target.value)}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 rounded px-3 py-1.5">{error}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 mt-6">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Save Module</button>
        </div>
      </div>
    </div>
  );
}
