const express = require('express');
const router = express.Router();
const db = require('../db');

function authCheck(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Please login to continue.' });
  next();
}

// Submit feedback
router.post('/', authCheck, (req, res) => {
  const { vehicle_id, booking_id, rating, comments } = req.body;
  const user_id = req.session.userId;

  if (!vehicle_id || !rating) {
    return res.status(400).json({ error: 'Vehicle and rating are required.' });
  }
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }

  // Check if user has booked this vehicle
  db.get(`SELECT id FROM bookings WHERE user_id = ? AND vehicle_id = ? AND booking_status NOT IN ('pending')`,
    [user_id, vehicle_id],
    (err, booking) => {
      if (err) return res.status(500).json({ error: 'Server error.' });
      if (!booking) return res.status(403).json({ error: 'You can only review vehicles you have booked.' });

      db.run(`INSERT INTO feedback (user_id, vehicle_id, booking_id, rating, comments)
        VALUES (?, ?, ?, ?, ?)`,
        [user_id, vehicle_id, booking_id || booking.id, rating, comments || ''],
        function (err) {
          if (err) return res.status(500).json({ error: 'Failed to submit feedback.' });
          res.json({ success: true, message: 'Thank you for your feedback!' });
        }
      );
    }
  );
});

// Get feedback for a vehicle
router.get('/vehicle/:id', (req, res) => {
  db.all(`SELECT f.*, u.full_name FROM feedback f
    JOIN users u ON f.user_id = u.id
    WHERE f.vehicle_id = ? ORDER BY f.created_at DESC`,
    [req.params.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch feedback.' });
      db.get(`SELECT ROUND(AVG(rating), 1) as avg FROM feedback WHERE vehicle_id = ?`, [req.params.id], (e, avg) => {
        res.json({ feedback: rows, average: avg ? avg.avg : 0 });
      });
    }
  );
});

// Get user's feedback
router.get('/my', authCheck, (req, res) => {
  db.all(`SELECT f.*, v.vehicle_name, v.image_url FROM feedback f
    JOIN vehicles v ON f.vehicle_id = v.id
    WHERE f.user_id = ? ORDER BY f.created_at DESC`,
    [req.session.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed.' });
      res.json({ feedback: rows });
    }
  );
});

// Get bookings eligible for feedback
router.get('/eligible-bookings', authCheck, (req, res) => {
  db.all(`SELECT b.id as booking_id, b.vehicle_id, v.vehicle_name, v.image_url, b.pickup_date, b.return_date
    FROM bookings b JOIN vehicles v ON b.vehicle_id = v.id
    WHERE b.user_id = ? AND b.booking_status IN ('confirmed', 'completed')
    AND b.id NOT IN (SELECT booking_id FROM feedback WHERE user_id = ? AND booking_id IS NOT NULL)
    ORDER BY b.created_at DESC`,
    [req.session.userId, req.session.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed.' });
      res.json({ bookings: rows });
    }
  );
});

module.exports = router;
