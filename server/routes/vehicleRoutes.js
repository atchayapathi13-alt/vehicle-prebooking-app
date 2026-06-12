const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all vehicles with optional type filter and search
router.get('/', (req, res) => {
  const { type, search } = req.query;
  let sql = `SELECT v.*, COALESCE(AVG(f.rating), 0) as avg_rating, COUNT(f.id) as review_count
             FROM vehicles v LEFT JOIN feedback f ON v.id = f.vehicle_id`;
  const params = [];

  if (type && type !== 'all') {
    sql += ` WHERE v.vehicle_type = ?`;
    params.push(type);
  }
  if (search) {
    sql += params.length ? ` AND` : ` WHERE`;
    sql += ` (v.vehicle_name LIKE ? OR v.brand LIKE ? OR v.model LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += ` GROUP BY v.id ORDER BY v.id`;
  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch vehicles.' });
    res.json({ vehicles: rows });
  });
});

// Get single vehicle by ID
router.get('/:id', (req, res) => {
  db.get(`SELECT v.*, COALESCE(AVG(f.rating), 0) as avg_rating, COUNT(f.id) as review_count
          FROM vehicles v LEFT JOIN feedback f ON v.id = f.vehicle_id
          WHERE v.id = ? GROUP BY v.id`, [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch vehicle.' });
    if (!row) return res.status(404).json({ error: 'Vehicle not found.' });
    res.json({ vehicle: row });
  });
});

// Get vehicle types for filter
router.get('/meta/types', (req, res) => {
  db.all(`SELECT DISTINCT vehicle_type FROM vehicles ORDER BY vehicle_type`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed.' });
    res.json({ types: rows.map(r => r.vehicle_type) });
  });
});

module.exports = router;
