const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const patientRoutes = require('./routes/patientRoutes');
const verifyToken = require('./middleware/auth'); // Auth middleware

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/doctor-tracker')
.then(() => console.log('MongoDB Connected Successfully!'))
.catch((err) => console.error('MongoDB connection error:', err));

// Public Auth Route
app.use('/api/auth', authRoutes);

// Public or Protected Routes
// Note: We mount routes, and handle token verification inside route definitions or middleware wrappers
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);

app.get('/', (req, res) => {
  res.send('Doctor Tracker API is running...');
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});