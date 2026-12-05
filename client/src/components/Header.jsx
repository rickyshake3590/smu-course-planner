import React, { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { usePlannerContext } from '../App';

function StatPill({ label, value, highlight }) {
  return (
    <div className={`flex flex-col items-center px-3 py-1 rounded ${highlight ? 'bg-smu-gold' : 'bg-smu-blue2'}`}>
      <span className="text-xs text-blue-200">{label}</span>
      <span className="text-sm font-bold text-white">{value ?? '—'}</span>
    </div>
  );
}

const THEME_KEY = 'smu-planner-theme';

export default function Header() {
  const { totalStats, overallGPA, exportPlan, importPlan, resetAll, loading } = usePlannerContext();
  const fileRef = useRef(null);
  // Dark is the default. The class is already set by the inline script in index.html.
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage unavailable */ }
  }, [theme]);

  const stats   = totalStats();
  const gpa     = overallGPA();
  const gpaStr  = gpa != null ? gpa.toFixed(2) : null;

  function handleImportClick() {
    fileRef.current?.click();
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => importPlan(ev.target.result);
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleReset() {
    if (window.confirm('Reset ALL plan data? This cannot be undone.')) {
      resetAll();
    }
  }

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1 rounded text-sm font-medium transition-colors ${
      isActive
        ? 'bg-white text-smu-blue'
        : 'text-blue-100 hover:bg-smu-blue2 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-smu-blue text-white shadow-md">
      <div className="flex items-center gap-4 px-4 py-2 flex-wrap">
        {/* Title */}
        <div className="flex items-center gap-2 mr-2">
          <span className="text-xl">🎓</span>
          <span className="font-bold text-base whitespace-nowrap">SMU IS Degree Planner</span>
        </div>

        {/* Nav links */}
        <nav className="flex gap-1">
          <NavLink to="/" className={navLinkClass}>Baskets</NavLink>
          <NavLink to="/planner" className={navLinkClass}>Semester Plan</NavLink>
        </nav>

        <div className="flex-1" />

        {/* Stats pills */}
        {!loading && (
          <div className="flex gap-2">
            <StatPill label="Done CUs"    value={`${stats.done}/${stats.required}`} />
            <StatPill label="Planned CUs" value={`${stats.done + stats.planned}/${stats.required}`} />
            <StatPill label="Cum GPA"     value={gpaStr} highlight />
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-1">
          <button
            className="btn-secondary text-xs"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? '☀ Light' : '🌙 Dark'}
          </button>
          <button className="btn-secondary text-xs" onClick={exportPlan} title="Export plan as CSV (opens in Excel)">
            Export
          </button>
          <button className="btn-secondary text-xs" onClick={handleImportClick} title="Import plan from JSON">
            Import
          </button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleFileChange} />
          <button className="btn-danger text-xs" onClick={handleReset} title="Reset all data">
            Reset
          </button>
        </div>
      </div>
    </header>
  );
}
