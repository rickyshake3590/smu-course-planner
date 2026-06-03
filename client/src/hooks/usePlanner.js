import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { GRADES, SEMS, IS_MODS, SLOTS, BASKETS, PLANS, gradeGPA } from '../data/curriculum';

const API = '/api/plan';

function computeGPA(entries) {
  // entries: [{ cu, grade }]
  let totalPoints = 0;
  let totalCU = 0;
  for (const e of entries) {
    const pts = gradeGPA(e.grade);
    if (pts !== null && e.cu) {
      totalPoints += pts * e.cu;
      totalCU += e.cu;
    }
  }
  return totalCU > 0 ? totalPoints / totalCU : null;
}

export function usePlanner() {
  const [planState, setPlanState]           = useState({});   // { moduleId: { semester, completed, grade } }
  const [slotSelections, setSlotSelections] = useState({});   // { slotId: optionId }
  const [slotState, setSlotState]           = useState({});   // { optionId: { semester, completed, grade } }
  const [customModules, setCustomModules]   = useState([]);   // [{ id, code, name, cu, basket, track, note }]
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(API);
      setPlanState(data.planState || {});
      setSlotSelections(data.slotSelections || {});
      setSlotState(data.slotState || {});
      setCustomModules(data.customModules || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // --- Mutators ---

  const updateModule = useCallback(async (id, patch) => {
    await axios.put(`${API}/module/${id}`, patch);
    await fetchAll();
  }, [fetchAll]);

  const selectSlot = useCallback(async (slotId, optId) => {
    await axios.put(`${API}/slot/${slotId}`, { option_id: optId });
    await fetchAll();
  }, [fetchAll]);

  const updateSlotOption = useCallback(async (optId, patch) => {
    await axios.put(`${API}/slot-option/${optId}`, patch);
    await fetchAll();
  }, [fetchAll]);

  const addCustomModule = useCallback(async (data) => {
    await axios.post(`${API}/custom`, data);
    await fetchAll();
  }, [fetchAll]);

  const deleteCustomModule = useCallback(async (id) => {
    await axios.delete(`${API}/custom/${id}`);
    await fetchAll();
  }, [fetchAll]);

  const applyBasketPlan = useCallback(async (key) => {
    const plan = PLANS[key];
    if (!plan) return;
    for (const [modId, semId] of Object.entries(plan.assignments)) {
      await axios.put(`${API}/module/${modId}`, { semester: semId });
    }
    await fetchAll();
  }, [fetchAll]);

  const resetAll = useCallback(async () => {
    await axios.post(`${API}/reset`);
    await fetchAll();
  }, [fetchAll]);

  // --- Export / Import ---

  const exportPlan = useCallback(() => {
    const data = { planState, slotSelections, slotState, customModules };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smu-is-plan.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [planState, slotSelections, slotState, customModules]);

  const importPlan = useCallback(async (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      // Reset first, then apply imported state
      await axios.post(`${API}/reset`);
      const moduleEntries = Object.entries(data.planState || {});
      for (const [id, patch] of moduleEntries) {
        await axios.put(`${API}/module/${id}`, patch);
      }
      const slotEntries = Object.entries(data.slotSelections || {});
      for (const [slotId, optId] of slotEntries) {
        await axios.put(`${API}/slot/${slotId}`, { option_id: optId });
      }
      const slotStateEntries = Object.entries(data.slotState || {});
      for (const [optId, patch] of slotStateEntries) {
        await axios.put(`${API}/slot-option/${optId}`, patch);
      }
      for (const cm of (data.customModules || [])) {
        await axios.post(`${API}/custom`, cm);
      }
      await fetchAll();
    } catch (err) {
      console.error('Import failed:', err);
    }
  }, [fetchAll]);

  // --- Derived Computations ---

  /** Returns all modules (IS + slot options + custom) assigned to a given semester */
  const semModules = useCallback((semId) => {
    const results = [];

    // IS modules
    for (const mod of IS_MODS) {
      const st = planState[mod.id];
      if (st && st.semester === semId) {
        results.push({
          type: 'module',
          id: mod.id,
          code: mod.code,
          name: mod.name,
          cu: mod.cu,
          basket: mod.basket,
          track: mod.track,
          semester: st.semester,
          completed: !!st.completed,
          grade: st.grade || '',
        });
      }
    }

    // Slot options (SMU Core / Communities / Civilisations)
    for (const slot of SLOTS) {
      const selectedOptId = slotSelections[slot.id];
      if (!selectedOptId) continue;
      const optState = slotState[selectedOptId];
      if (optState && optState.semester === semId) {
        const opt = slot.options.find((o) => o.id === selectedOptId);
        if (opt) {
          results.push({
            type: 'slot',
            id: opt.id,
            code: opt.code,
            name: opt.name,
            cu: slot.cu,
            basket: slot.basket,
            track: null,
            semester: optState.semester,
            completed: !!optState.completed,
            grade: optState.grade || '',
          });
        }
      }
    }

    // Custom modules
    for (const cm of customModules) {
      const st = planState[cm.id];
      if (st && st.semester === semId) {
        results.push({
          type: 'custom',
          id: cm.id,
          code: cm.code,
          name: cm.name,
          cu: cm.cu,
          basket: cm.basket || 'free-elective',
          track: cm.track,
          semester: st.semester,
          completed: !!st.completed,
          grade: st.grade || '',
        });
      }
    }

    return results;
  }, [planState, slotSelections, slotState, customModules]);

  const semGPA = useCallback((semId) => {
    const mods = semModules(semId);
    return computeGPA(mods.map((m) => ({ cu: m.cu, grade: m.grade })));
  }, [semModules]);

  /** Cumulative GPA up to and including a given semId */
  const cumGPA = useCallback((upToSemId) => {
    const semIds = SEMS.map((s) => s.id);
    const cutoff = semIds.indexOf(upToSemId);
    if (cutoff === -1) return null;
    const relevantSems = semIds.slice(0, cutoff + 1);
    const all = relevantSems.flatMap((sid) => semModules(sid));
    return computeGPA(all.map((m) => ({ cu: m.cu, grade: m.grade })));
  }, [semModules]);

  const overallGPA = useCallback(() => {
    // All graded entries
    const allEntries = [];

    for (const mod of IS_MODS) {
      const st = planState[mod.id];
      if (st && st.grade) allEntries.push({ cu: mod.cu, grade: st.grade });
    }
    for (const slot of SLOTS) {
      const selectedOptId = slotSelections[slot.id];
      if (!selectedOptId) continue;
      const optState = slotState[selectedOptId];
      if (optState && optState.grade) allEntries.push({ cu: slot.cu, grade: optState.grade });
    }
    for (const cm of customModules) {
      const st = planState[cm.id];
      if (st && st.grade) allEntries.push({ cu: cm.cu, grade: st.grade });
    }
    return computeGPA(allEntries);
  }, [planState, slotSelections, slotState, customModules]);

  /** Stats for a single basket */
  const basketStats = useCallback((basketId) => {
    const basket = BASKETS.find((b) => b.id === basketId);
    if (!basket) return { done: 0, planned: 0, required: 0 };

    let done = 0;
    let planned = 0;

    if (basketId === 'is-core' || basketId === 'is-elective') {
      const mods = IS_MODS.filter((m) => m.basket === basketId);
      for (const mod of mods) {
        const st = planState[mod.id];
        if (st) {
          if (st.completed) done += mod.cu;
          else if (st.semester) planned += mod.cu;
        }
      }
    } else if (basketId === 'free-elective') {
      for (const cm of customModules) {
        if (cm.basket === 'free-elective') {
          const st = planState[cm.id];
          if (st) {
            if (st.completed) done += cm.cu;
            else if (st.semester) planned += cm.cu;
          }
        }
      }
    } else {
      // Slot-based baskets
      const relevantSlots = SLOTS.filter((s) => s.basket === basketId);
      for (const slot of relevantSlots) {
        const selectedOptId = slotSelections[slot.id];
        if (!selectedOptId) continue;
        const optState = slotState[selectedOptId];
        if (optState) {
          if (optState.completed) done += slot.cu;
          else if (optState.semester) planned += slot.cu;
        }
      }
    }

    return { done, planned, required: basket.requiredCU };
  }, [planState, slotSelections, slotState, customModules]);

  const totalStats = useCallback(() => {
    return BASKETS.reduce(
      (acc, b) => {
        const s = basketStats(b.id);
        acc.done += s.done;
        acc.planned += s.planned;
        acc.required += s.required;
        return acc;
      },
      { done: 0, planned: 0, required: 0 }
    );
  }, [basketStats]);

  return {
    // State
    planState,
    slotSelections,
    slotState,
    customModules,
    loading,
    error,
    // Mutators
    updateModule,
    selectSlot,
    updateSlotOption,
    addCustomModule,
    deleteCustomModule,
    applyBasketPlan,
    resetAll,
    exportPlan,
    importPlan,
    // Derived
    semModules,
    semGPA,
    cumGPA,
    overallGPA,
    basketStats,
    totalStats,
  };
}
