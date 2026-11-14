const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

// 1. Create a Doctor
router.post('/', async (req, res) => {
  try {
    const newDoctor = new Doctor(req.body);
    const savedDoctor = await newDoctor.save();
    res.status(201).json(savedDoctor);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 6. Update a Doctor
router.put('/:id', async (req, res) => {
  try {
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedDoctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    res.json(updatedDoctor);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 2. Get All Doctors (with Search, Filtering, and Pagination)
router.get('/', async (req, res) => {
  try {
    const { search, specialization, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query.$text = { $search: search };
    }
    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skipCount = (pageNum - 1) * limitNum;

    const doctors = await Doctor.find(query)
      .sort({ name: 1 }) // Sorts alphabetically by name (A-Z)
      .limit(limitNum)
      .skip(skipCount)
      .exec();

    const count = await Doctor.countDocuments(query);

    res.json({
      doctors,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      totalDoctors: count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Get Patients for a Specific Doctor
router.get('/:id/patients', async (req, res) => {
  try {
    const patients = await Patient.find({ doctor: req.params.id }).sort({ name: 1 }); // Alphabetical sort
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Add Patient under a Specific Doctor
router.post('/:id/patients', async (req, res) => {
  try {
    const newPatient = new Patient({
      ...req.body,
      doctor: req.params.id
    });
    const savedPatient = await newPatient.save();
    res.status(201).json(savedPatient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 5. Delete a Patient from Doctor's list
router.delete('/patients/:patientId', async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.params.patientId);
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;