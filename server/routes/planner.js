const express = require('express');
const router  = express.Router();
const db      = require('../db');

// ---- Helpers ----
function rowsToObject(rows, keyField) {
  return rows.reduce((acc, row) => {
    const key = row[keyField];
    const rest = { ...row };
    delete rest[keyField];
    acc[key] = rest;
    return acc;
  }, {});
}

// ----------------------------------------------------------------
// GET /api/plan
// Returns full plan state snapshot
// ----------------------------------------------------------------
router.get('/', (req, res) => {
  try {
    const planRows      = db.prepare('SELECT * FROM plan_state').all();
    const slotSelRows   = db.prepare('SELECT * FROM slot_selections').all();
    const slotStateRows = db.prepare('SELECT * FROM slot_state').all();
    const customRows    = db.prepare('SELECT * FROM custom_modules ORDER BY created_at ASC').all();

    // Convert slot_selections to { slotId: optionId }
    const slotSelections = slotSelRows.reduce((acc, row) => {
      acc[row.slot_id] = row.option_id;
      return acc;
    }, {});

    res.json({
      planState:      rowsToObject(planRows, 'module_id'),
      slotSelections,
      slotState:      rowsToObject(slotStateRows, 'option_id'),
      customModules:  customRows,
    });
  } catch (err) {
    console.error('GET /api/plan error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------
// PUT /api/plan/module/:id
// Upsert a row in plan_state
// ----------------------------------------------------------------
router.put('/module/:id', (req, res) => {
  try {
    const { id }     = req.params;
    const { semester = null, completed = 0, grade = null } = req.body;

    db.prepare(`
      INSERT INTO plan_state (module_id, semester, completed, grade)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(module_id) DO UPDATE SET
        semester  = excluded.semester,
        completed = excluded.completed,
        grade     = excluded.grade
    `).run(id, semester, completed ? 1 : 0, grade || null);

    res.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/plan/module error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------
// PUT /api/plan/slot/:slotId
// Upsert which option is selected for a slot
// ----------------------------------------------------------------
router.put('/slot/:slotId', (req, res) => {
  try {
    const { slotId }   = req.params;
    const { option_id } = req.body;

    if (!option_id) {
      // Deselect — delete the row
      db.prepare('DELETE FROM slot_selections WHERE slot_id = ?').run(slotId);
    } else {
      db.prepare(`
        INSERT INTO slot_selections (slot_id, option_id)
        VALUES (?, ?)
        ON CONFLICT(slot_id) DO UPDATE SET option_id = excluded.option_id
      `).run(slotId, option_id);
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/plan/slot error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------
// PUT /api/plan/slot-option/:optId
// Upsert semester/grade/completed for a selected slot option
// ----------------------------------------------------------------
router.put('/slot-option/:optId', (req, res) => {
  try {
    const { optId }  = req.params;
    const { semester = null, completed = 0, grade = null } = req.body;

    db.prepare(`
      INSERT INTO slot_state (option_id, semester, completed, grade)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(option_id) DO UPDATE SET
        semester  = excluded.semester,
        completed = excluded.completed,
        grade     = excluded.grade
    `).run(optId, semester, completed ? 1 : 0, grade || null);

    res.json({ ok: true });
  } catch (err) {
    console.error('PUT /api/plan/slot-option error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------
// POST /api/plan/custom
// Insert a custom module
// ----------------------------------------------------------------
router.post('/custom', (req, res) => {
  try {
    const { id, code, name, cu = 1, basket = 'free-elective', track = null, note = null, created_at } = req.body;

    if (!id || !code || !name) {
      return res.status(400).json({ error: 'id, code, and name are required.' });
    }

    db.prepare(`
      INSERT OR REPLACE INTO custom_modules (id, code, name, cu, basket, track, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, code, name, cu, basket, track, note, created_at || new Date().toISOString());

    res.status(201).json({ ok: true, id });
  } catch (err) {
    console.error('POST /api/plan/custom error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------
// DELETE /api/plan/custom/:id
// Delete a custom module (and its plan_state if any)
// ----------------------------------------------------------------
router.delete('/custom/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM custom_modules WHERE id = ?').run(id);
    db.prepare('DELETE FROM plan_state WHERE module_id = ?').run(id);
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/plan/custom error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------
// POST /api/plan/reset
// Wipe all data from all tables
// ----------------------------------------------------------------
router.post('/reset', (req, res) => {
  try {
    db.prepare('DELETE FROM plan_state').run();
    db.prepare('DELETE FROM slot_selections').run();
    db.prepare('DELETE FROM slot_state').run();
    db.prepare('DELETE FROM custom_modules').run();
    res.json({ ok: true });
  } catch (err) {
    console.error('POST /api/plan/reset error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
