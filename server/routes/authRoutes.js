const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

// Register
router.post('/register', (req, res) => {
  const { full_name, email, phone, password } = req.body;
  if (!full_name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required.' });
  }
  const hashed = bcrypt.hashSync(password, 10);
  db.run(
    `INSERT INTO users (full_name, email, phone, password, role) VALUES (?, ?, ?, ?, 'user')`,
    [full_name, email, phone || '', hashed],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Email already registered.' });
        return res.status(500).json({ error: 'Registration failed.' });
      }
      res.json({ success: true, message: 'Registration successful! Please login.' });
    }
  );
});

// Login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required.' });

  db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
    if (err) return res.status(500).json({ error: 'Server error.' });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    req.session.userId = user.id;
    req.session.role = user.role;
    req.session.name = user.full_name;

    res.json({
      success: true,
      user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role }
    });
  });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logged out successfully.' });
  });
});

// Get current session user
router.get('/me', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated.' });
  db.get(`SELECT id, full_name, email, phone, role FROM users WHERE id = ?`, [req.session.userId], (err, user) => {
    if (err || !user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user });
  });
});

// Update profile
router.put('/profile', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated.' });
  const { full_name, phone } = req.body;
  db.run(`UPDATE users SET full_name = ?, phone = ? WHERE id = ?`,
    [full_name, phone, req.session.userId],
    function (err) {
      if (err) return res.status(500).json({ error: 'Update failed.' });
      req.session.name = full_name;
      res.json({ success: true, message: 'Profile updated successfully.' });
    }
  );
});

// Change password
router.put('/change-password', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not authenticated.' });
  const { old_password, new_password } = req.body;
  db.get(`SELECT * FROM users WHERE id = ?`, [req.session.userId], (err, user) => {
    if (err || !user) return res.status(404).json({ error: 'User not found.' });
    if (!bcrypt.compareSync(old_password, user.password)) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }
    const hashed = bcrypt.hashSync(new_password, 10);
    db.run(`UPDATE users SET password = ? WHERE id = ?`, [hashed, req.session.userId], (e) => {
      if (e) return res.status(500).json({ error: 'Password update failed.' });
      res.json({ success: true, message: 'Password changed successfully.' });
    });
  });
});

module.exports = router;
