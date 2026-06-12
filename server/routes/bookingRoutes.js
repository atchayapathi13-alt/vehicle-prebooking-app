const express = require('express');
const router = express.Router();
const db = require('../db');

function authCheck(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Please login to continue.' });
  next();
}

// Check vehicle availability for dates
router.get('/check-availability', (req, res) => {
  const { vehicle_id, pickup_date, return_date } = req.query;
  if (!vehicle_id || !pickup_date || !return_date) {
    return res.status(400).json({ error: 'Missing parameters.' });
  }

  db.get(`SELECT COUNT(*) as conflict FROM bookings
    WHERE vehicle_id = ?
    AND booking_status NOT IN ('cancelled')
    AND NOT (return_date < ? OR pickup_date > ?)`,
    [vehicle_id, pickup_date, return_date],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Availability check failed.' });
      res.json({ available: row.conflict === 0 });
    }
  );
});

// Create booking
router.post('/', authCheck, (req, res) => {
  const { vehicle_id, pickup_date, return_date, pickup_location } = req.body;
  const user_id = req.session.userId;

  if (!vehicle_id || !pickup_date || !return_date || !pickup_location) {
    return res.status(400).json({ error: 'All booking fields are required.' });
  }

  if (new Date(return_date) <= new Date(pickup_date)) {
    return res.status(400).json({ error: 'Return date must be after pickup date.' });
  }

  // Check for conflicts
  db.get(`SELECT COUNT(*) as conflict FROM bookings
    WHERE vehicle_id = ? AND booking_status NOT IN ('cancelled')
    AND NOT (return_date < ? OR pickup_date > ?)`,
    [vehicle_id, pickup_date, return_date],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Server error.' });
      if (row.conflict > 0) return res.status(409).json({ error: 'Vehicle is not available for the selected dates.' });

      // Calculate amount
      db.get(`SELECT price_per_day, vehicle_name FROM vehicles WHERE id = ?`, [vehicle_id], (err, vehicle) => {
        if (err || !vehicle) return res.status(404).json({ error: 'Vehicle not found.' });

        const days = Math.ceil((new Date(return_date) - new Date(pickup_date)) / (1000 * 60 * 60 * 24));
        const total_amount = days * vehicle.price_per_day;

        db.run(`INSERT INTO bookings (user_id, vehicle_id, pickup_date, return_date, pickup_location, total_amount, booking_status)
          VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
          [user_id, vehicle_id, pickup_date, return_date, pickup_location, total_amount],
          function (err) {
            if (err) return res.status(500).json({ error: 'Booking failed.' });
            res.json({
              success: true,
              booking_id: this.lastID,
              total_amount,
              days,
              vehicle_name: vehicle.vehicle_name,
              message: 'Booking confirmed successfully!'
            });
          }
        );
      });
    }
  );
});

// Get user bookings
router.get('/my', authCheck, (req, res) => {
  db.all(`SELECT b.*, v.vehicle_name, v.vehicle_type, v.image_url, v.brand
    FROM bookings b JOIN vehicles v ON b.vehicle_id = v.id
    WHERE b.user_id = ? ORDER BY b.created_at DESC`,
    [req.session.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch bookings.' });
      res.json({ bookings: rows });
    }
  );
});

// Get single booking
router.get('/:id', authCheck, (req, res) => {
  db.get(`SELECT b.*, v.vehicle_name, v.vehicle_type, v.image_url, v.brand, v.model, v.fuel_type,
          v.seating_capacity, v.vehicle_number, u.full_name, u.email, u.phone
    FROM bookings b
    JOIN vehicles v ON b.vehicle_id = v.id
    JOIN users u ON b.user_id = u.id
    WHERE b.id = ? AND b.user_id = ?`,
    [req.params.id, req.session.userId],
    (err, row) => {
      if (err) return res.status(500).json({ error: 'Failed.' });
      if (!row) return res.status(404).json({ error: 'Booking not found.' });
      res.json({ booking: row });
    }
  );
});

// Cancel booking
router.put('/:id/cancel', authCheck, (req, res) => {
  db.get(`SELECT * FROM bookings WHERE id = ? AND user_id = ?`,
    [req.params.id, req.session.userId],
    (err, booking) => {
      if (err || !booking) return res.status(404).json({ error: 'Booking not found.' });
      if (!['pending', 'confirmed'].includes(booking.booking_status)) {
        return res.status(400).json({ error: 'This booking cannot be cancelled.' });
      }
      db.run(`UPDATE bookings SET booking_status = 'cancelled' WHERE id = ?`, [req.params.id], (e) => {
        if (e) return res.status(500).json({ error: 'Cancellation failed.' });
        res.json({ success: true, message: 'Booking cancelled successfully.' });
      });
    }
  );
});

module.exports = router;
