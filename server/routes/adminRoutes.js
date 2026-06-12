const express = require('express');
const router = express.Router();
const db = require('../db');

function adminCheck(req, res, next) {
  if (!req.session.userId || req.session.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

// Dashboard stats
router.get('/stats', adminCheck, (req, res) => {
  const stats = {};
  db.get(`SELECT COUNT(*) as total FROM users WHERE role='user'`, [], (e, r) => {
    stats.total_users = r ? r.total : 0;
    db.get(`SELECT COUNT(*) as total FROM vehicles`, [], (e, r) => {
      stats.total_vehicles = r ? r.total : 0;
      db.get(`SELECT COUNT(*) as total FROM bookings`, [], (e, r) => {
        stats.total_bookings = r ? r.total : 0;
        db.get(`SELECT COUNT(*) as total FROM bookings WHERE booking_status IN ('confirmed','pending')`, [], (e, r) => {
          stats.active_bookings = r ? r.total : 0;
          db.get(`SELECT COALESCE(SUM(total_amount),0) as total FROM bookings WHERE booking_status != 'cancelled'`, [], (e, r) => {
            stats.total_revenue = r ? r.total : 0;
            res.json({ stats });
          });
        });
      });
    });
  });
});

// Get all vehicles (admin)
router.get('/vehicles', adminCheck, (req, res) => {
  db.all(`SELECT * FROM vehicles ORDER BY id`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed.' });
    res.json({ vehicles: rows });
  });
});

// Add vehicle
router.post('/vehicles', adminCheck, (req, res) => {
  const { vehicle_name, vehicle_type, brand, model, price_per_day, fuel_type, seating_capacity, vehicle_number, image_url, availability_status, description } = req.body;
  if (!vehicle_name || !vehicle_type || !price_per_day) {
    return res.status(400).json({ error: 'Name, type and price are required.' });
  }
  db.run(`INSERT INTO vehicles (vehicle_name, vehicle_type, brand, model, price_per_day, fuel_type, seating_capacity, vehicle_number, image_url, availability_status, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [vehicle_name, vehicle_type, brand, model, price_per_day, fuel_type, seating_capacity, vehicle_number, image_url, availability_status || 'available', description],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Vehicle number already exists.' });
        return res.status(500).json({ error: 'Failed to add vehicle.' });
      }
      res.json({ success: true, id: this.lastID, message: 'Vehicle added successfully.' });
    }
  );
});

// Update vehicle
router.put('/vehicles/:id', adminCheck, (req, res) => {
  const { vehicle_name, vehicle_type, brand, model, price_per_day, fuel_type, seating_capacity, vehicle_number, image_url, availability_status, description } = req.body;
  db.run(`UPDATE vehicles SET vehicle_name=?, vehicle_type=?, brand=?, model=?, price_per_day=?,
    fuel_type=?, seating_capacity=?, vehicle_number=?, image_url=?, availability_status=?, description=?
    WHERE id=?`,
    [vehicle_name, vehicle_type, brand, model, price_per_day, fuel_type, seating_capacity, vehicle_number, image_url, availability_status, description, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: 'Update failed.' });
      if (this.changes === 0) return res.status(404).json({ error: 'Vehicle not found.' });
      res.json({ success: true, message: 'Vehicle updated successfully.' });
    }
  );
});

// Delete vehicle
router.delete('/vehicles/:id', adminCheck, (req, res) => {
  db.run(`DELETE FROM vehicles WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: 'Delete failed.' });
    if (this.changes === 0) return res.status(404).json({ error: 'Vehicle not found.' });
    res.json({ success: true, message: 'Vehicle deleted successfully.' });
  });
});

// Get all bookings
router.get('/bookings', adminCheck, (req, res) => {
  db.all(`SELECT b.*, u.full_name, u.email, v.vehicle_name, v.vehicle_type
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN vehicles v ON b.vehicle_id = v.id
    ORDER BY b.created_at DESC`, [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed.' });
      res.json({ bookings: rows });
    }
  );
});

// Update booking status
router.put('/bookings/:id', adminCheck, (req, res) => {
  const { booking_status } = req.body;
  const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!allowed.includes(booking_status)) return res.status(400).json({ error: 'Invalid status.' });

  db.run(`UPDATE bookings SET booking_status = ? WHERE id = ?`, [booking_status, req.params.id], function (err) {
    if (err) return res.status(500).json({ error: 'Update failed.' });
    res.json({ success: true, message: 'Booking status updated.' });
  });
});

// Get all users
router.get('/users', adminCheck, (req, res) => {
  db.all(`SELECT id, full_name, email, phone, role, created_at FROM users ORDER BY id`, [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed.' });
      res.json({ users: rows });
    }
  );
});

// Get all feedback
router.get('/feedback', adminCheck, (req, res) => {
  db.all(`SELECT f.*, u.full_name, v.vehicle_name FROM feedback f
    JOIN users u ON f.user_id = u.id
    JOIN vehicles v ON f.vehicle_id = v.id
    ORDER BY f.created_at DESC`, [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed.' });
      res.json({ feedback: rows });
    }
  );
});

module.exports = router;
