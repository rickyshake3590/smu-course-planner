import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
  SEMS, BASKETS, BASKET_BY_ID, FIXED_MODULES, SLOTS, TRACK_SETTING_KEY, SECOND_TRACK_SETTING_KEY,
  trackSlots, gradeGPA, customCu,
} from '../data/curriculum';
import { buildPlanCsv } from '../utils/planCsv';

const API = '/api/plan';
const enc = encodeURIComponent;

function computeGPA(entries) {
  // entries: [{ cu, grade }]. Grades with no GPA points (P / NP) are skipped.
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
  const [slotSelections, setSlotSelections] = useState({});   // { slotId: optionId }, plus TRACK_SETTING_KEY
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

  // --- Track ---

  const currentTrack       = slotSelections[TRACK_SETTING_KEY] || '';
  const currentSecondTrack = slotSelections[SECOND_TRACK_SETTING_KEY] || '';

  /**
   * Every choice slot that applies now: static slots, the first track's slots (Track Electives),
   * and the second track's slots (taken from IS Major Electives and Free Electives).
   */
  const activeSlots = useMemo(
    () => [
      ...SLOTS,
      ...trackSlots(currentTrack),
      ...(currentSecondTrack ? trackSlots(currentSecondTrack, true) : []),
    ],
    [currentTrack, currentSecondTrack]
  );

  // --- Mutators ---

  const updateModule = useCallback(async (id, patch) => {
    await axios.put(`${API}/module/${enc(id)}`, patch);
    await fetchAll();
  }, [fetchAll]);

  const selectSlot = useCallback(async (slotId, optId) => {
    await axios.put(`${API}/slot/${enc(slotId)}`, { option_id: optId });
    await fetchAll();
  }, [fetchAll]);

  /** Clears every slot selection whose id starts with prefix (e.g. "TRK-" or "TRK2-"). */
  const clearTrackSlots = useCallback(async (prefix) => {
    for (let n = 1; n <= 4; n++) {
      const slotId = `${prefix}${n}`;
      if (slotSelections[slotId]) {
        await axios.put(`${API}/slot/${slotId}`, { option_id: null });
      }
    }
  }, [slotSelections]);

  const setTrack = useCallback(async (trackId) => {
    // Changing the first track clears its slots, since their options differ by track.
    await clearTrackSlots('TRK-');
    // A second track must differ from the first, so drop it if it now matches (or no first track).
    if (currentSecondTrack && (!trackId || trackId === currentSecondTrack)) {
      await clearTrackSlots('TRK2-');
      await axios.put(`${API}/slot/${enc(SECOND_TRACK_SETTING_KEY)}`, { option_id: null });
    }
    await axios.put(`${API}/slot/${enc(TRACK_SETTING_KEY)}`, { option_id: trackId || null });
    await fetchAll();
  }, [clearTrackSlots, currentSecondTrack, fetchAll]);

  const setSecondTrack = useCallback(async (trackId) => {
    // Only allowed with a first track, and it must be different from the first.
    if (trackId && (!currentTrack || trackId === currentTrack)) return;
    await clearTrackSlots('TRK2-');
    await axios.put(`${API}/slot/${enc(SECOND_TRACK_SETTING_KEY)}`, { option_id: trackId || null });
    await fetchAll();
  }, [currentTrack, clearTrackSlots, fetchAll]);

  const updateSlotOption = useCallback(async (optId, patch) => {
    await axios.put(`${API}/slot-option/${enc(optId)}`, patch);
    await fetchAll();
  }, [fetchAll]);

  const addCustomModule = useCallback(async (data) => {
    await axios.post(`${API}/custom`, data);
    await fetchAll();
  }, [fetchAll]);

  const deleteCustomModule = useCallback(async (id) => {
    await axios.delete(`${API}/custom/${enc(id)}`);
    await fetchAll();
  }, [fetchAll]);

  const resetAll = useCallback(async () => {
    await axios.post(`${API}/reset`);
    await fetchAll();
  }, [fetchAll]);

  // --- Export / Import ---

  /** Downloads the plan as a CSV table: one row per course position, including unchosen slots. */
  const exportPlan = useCallback(() => {
    const semLabel = (id) => (SEMS.find((x) => x.id === id) || {}).label || '';
    const basketLabel = (id) => (BASKET_BY_ID[id] || {}).label || id;
    const typeLabel = (p) => {
      if (p.type === 'module') return 'Required';
      if (p.type === 'slot') return 'Choice';
      if (p.id.startsWith('EXEMPT-')) return 'Exemption';
      if (p.id.startsWith('TEXT-')) return 'Entry';
      return 'Added';
    };
    const statusOf = (p) => (p.completed ? 'Done' : p.semester ? 'Planned' : 'Not planned');

    const rows = placements.map((p) => ({
      basket: basketLabel(p.basket),
      position: p.slotId || '',
      type: typeLabel(p),
      code: p.code,
      name: p.name,
      cu: p.cu,
      semester: semLabel(p.semester),
      status: statusOf(p),
      grade: p.grade,
      gpa: gradeGPA(p.grade) === null ? '' : gradeGPA(p.grade),
    }));

    // Choice slots with nothing selected, so the table shows every requirement position.
    for (const slot of activeSlots) {
      if (slotSelections[slot.id]) continue;
      rows.push({
        basket: basketLabel(slot.basket),
        position: slot.id,
        type: 'Choice (not chosen)',
        code: '',
        name: slot.name,
        cu: slot.cu,
        semester: '',
        status: 'Not chosen',
        grade: '',
        gpa: '',
      });
    }

    const blob = new Blob([buildPlanCsv(rows)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smu-is-plan.csv';
    a.click();
    URL.revokeObjectURL(url);
  }, [placements, activeSlots, slotSelections]);

  const importPlan = useCallback(async (jsonString) => {
    try {
      const data = JSON.parse(jsonString);
      // Reset first, then apply imported state
      await axios.post(`${API}/reset`);
      for (const [id, patch] of Object.entries(data.planState || {})) {
        await axios.put(`${API}/module/${enc(id)}`, patch);
      }
      for (const [slotId, optId] of Object.entries(data.slotSelections || {})) {
        await axios.put(`${API}/slot/${enc(slotId)}`, { option_id: optId });
      }
      for (const [optId, patch] of Object.entries(data.slotState || {})) {
        await axios.put(`${API}/slot-option/${enc(optId)}`, patch);
      }
      for (const cm of (data.customModules || [])) {
        await axios.post(`${API}/custom`, cm);
      }
      await fetchAll();
    } catch (err) {
      console.error('Import failed:', err);
    }
  }, [fetchAll]);

  // --- Placements: every course that currently sits in the plan, from any source ---

  const placements = useMemo(() => {
    const out = [];

    for (const m of FIXED_MODULES) {
      const st = planState[m.id] || {};
      out.push({
        type: 'module', id: m.id, code: m.code, name: m.name, cu: m.cu, basket: m.basket,
        track: null, note: m.note, semester: st.semester || null, completed: !!st.completed, grade: st.grade || '',
      });
    }

    for (const slot of activeSlots) {
      const selectedOptId = slotSelections[slot.id];
      if (!selectedOptId) continue;
      const opt = slot.options.find((o) => o.id === selectedOptId);
      if (!opt) continue;
      const st = slotState[selectedOptId] || {};
      out.push({
        type: 'slot', id: opt.id, slotId: slot.id, code: opt.code, name: opt.name, cu: opt.cu ?? slot.cu,
        basket: slot.basket, track: null, note: null, semester: st.semester || null,
        completed: !!st.completed, grade: st.grade || '',
      });
    }

    for (const cm of customModules) {
      const st = planState[cm.id] || {};
      // Exemptions count as done toward Free Electives (they are not taken in a semester).
      const exempt = cm.basket === 'exemption';
      out.push({
        type: 'custom', id: cm.id, code: cm.code, name: cm.name, cu: customCu(cm),
        basket: exempt ? 'free-elective' : (cm.basket || 'free-elective'), track: cm.track, note: cm.note,
        semester: st.semester || null,
        completed: exempt ? true : !!st.completed,
        grade: st.grade || '',
      });
    }

    return out;
  }, [planState, slotSelections, slotState, customModules, activeSlots]);

  /**
   * Courses already placed anywhere, as ids and as normalised codes (e.g. "COR-IS1704").
   * A course can appear only once in the plan, so pickers hide anything in this set.
   */
  const placedIds = useMemo(() => {
    const ids = new Set();
    for (const p of placements) {
      ids.add(p.id);
      ids.add(p.code.replace(/\s+/g, ''));
    }
    return ids;
  }, [placements]);

  // --- Derived computations ---

  const semModules = useCallback((semId) => placements.filter((p) => p.semester === semId), [placements]);

  const semGPA = useCallback((semId) => {
    return computeGPA(semModules(semId).map((m) => ({ cu: m.cu, grade: m.grade })));
  }, [semModules]);

  /** Cumulative GPA up to and including a given semId */
  const cumGPA = useCallback((upToSemId) => {
    const semIds = SEMS.map((s) => s.id);
    const cutoff = semIds.indexOf(upToSemId);
    if (cutoff === -1) return null;
    const relevant = new Set(semIds.slice(0, cutoff + 1));
    return computeGPA(placements.filter((p) => relevant.has(p.semester)).map((m) => ({ cu: m.cu, grade: m.grade })));
  }, [placements]);

  const overallGPA = useCallback(() => {
    return computeGPA(placements.filter((p) => p.grade).map((p) => ({ cu: p.cu, grade: p.grade })));
  }, [placements]);

  /** Done = completed. Planned = has a semester but not completed. */
  const basketStats = useCallback((basketId) => {
    const basket = BASKET_BY_ID[basketId];
    if (!basket) return { done: 0, planned: 0, required: 0 };
    let done = 0;
    let planned = 0;
    for (const p of placements) {
      if (p.basket !== basketId) continue;
      if (p.completed) done += p.cu;
      else if (p.semester) planned += p.cu;
    }
    return { done, planned, required: basket.requiredCU };
  }, [placements]);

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
    currentTrack,
    currentSecondTrack,
    activeSlots,
    placedIds,
    loading,
    error,
    // Mutators
    updateModule,
    selectSlot,
    setTrack,
    setSecondTrack,
    updateSlotOption,
    addCustomModule,
    deleteCustomModule,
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
