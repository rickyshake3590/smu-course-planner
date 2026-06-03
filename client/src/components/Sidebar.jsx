import React from 'react';
import { usePlannerContext } from '../App';
import { BASKETS } from '../data/curriculum';

function ProgressBar({ done, planned, required }) {
  const donePct    = required > 0 ? Math.min((done / required) * 100, 100) : 0;
  const plannedPct = required > 0 ? Math.min(((done + planned) / required) * 100, 100) : 0;

  return (
    <div className="progress-bar-track relative mt-1">
      {/* Planned layer */}
      <div
        className="progress-bar-fill absolute top-0 left-0 bg-blue-200"
        style={{ width: `${plannedPct}%` }}
      />
      {/* Done layer */}
      <div
        className="progress-bar-fill absolute top-0 left-0 bg-smu-blue2"
        style={{ width: `${donePct}%` }}
      />
    </div>
  );
}

function BasketRow({ basket }) {
  const { basketStats, applyBasketPlan } = usePlannerContext();
  const stats = basketStats(basket.id);

  return (
    <div className="mb-3">
      <div className="flex justify-between items-center text-xs text-gray-700">
        <span className="font-medium truncate max-w-[130px]" title={basket.label}>
          {basket.label}
        </span>
        <span className="text-gray-500 ml-1 whitespace-nowrap">
          {stats.done}/{basket.requiredCU} CU
        </span>
      </div>
      <ProgressBar done={stats.done} planned={stats.planned} required={basket.requiredCU} />
      <div className="text-[10px] text-gray-400 mt-0.5">
        {stats.done} done · {stats.planned} planned
      </div>
    </div>
  );
}

export default function Sidebar() {
  const { applyBasketPlan, totalStats } = usePlannerContext();
  const totals = totalStats();

  return (
    <aside className="w-52 shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
      <div className="px-3 pt-4 pb-2 border-b border-gray-100">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Basket Progress
        </h2>
        {BASKETS.map((basket) => (
          <BasketRow key={basket.id} basket={basket} />
        ))}
      </div>

      {/* Pre-fill plan buttons */}
      <div className="px-3 py-3 border-b border-gray-100">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
          IS Core Pre-fill
        </p>
        <div className="flex gap-2">
          <button
            className="btn-primary text-xs flex-1"
            onClick={() => applyBasketPlan('A')}
            title="Apply standard IS Core semester plan"
          >
            Plan A
          </button>
          <button
            className="btn-secondary text-xs flex-1"
            onClick={() => applyBasketPlan('B')}
            title="Apply accelerated IS Core semester plan"
          >
            Plan B
          </button>
        </div>
        <p className="text-[10px] text-gray-400 mt-1">
          Assigns IS Core to semesters only; does not overwrite grades.
        </p>
      </div>

      {/* Total summary */}
      <div className="px-3 py-3 mt-auto">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-1">
          Total
        </p>
        <div className="text-sm text-gray-700">
          <div className="flex justify-between">
            <span>Done</span><span className="font-semibold">{totals.done} CU</span>
          </div>
          <div className="flex justify-between">
            <span>Planned</span><span className="font-semibold">{totals.done + totals.planned} CU</span>
          </div>
          <div className="flex justify-between">
            <span>Required</span><span className="font-semibold">{totals.required} CU</span>
          </div>
        </div>
        <div className="mt-2">
          <ProgressBar done={totals.done} planned={totals.planned} required={totals.required} />
        </div>
      </div>
    </aside>
  );
}
