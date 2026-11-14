const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/auth');

// Auto-seed default admin on startup
async function seedDefaultAdmin() {
  try {
    const existingAdmin = await Admin.findOne({ email: 'admin@doctortracker.com' });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await Admin.create({ email: 'admin@doctortracker.com', password: hashedPassword });
      console.log('Default Admin Account Created: admin@doctortracker.com / admin123');
    }
  } catch (err) {
    console.error('Error seeding admin:', err);
  }
}
seedDefaultAdmin();

// Admin Login Route
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET || 'super_secret_jwt_key_123', { expiresIn: '1d' });

    res.json({ token, message: 'Login successful' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register a New Admin (Protected: Only logged-in admins can create new admins)
router.post('/register', verifyToken, async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ error: 'Admin with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = await Admin.create({ email, password: hashedPassword });

    res.status(201).json({ 
      message: 'New admin registered successfully!', 
      admin: { email: newAdmin.email } 
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;