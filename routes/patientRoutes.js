const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// 1. Get All Patients (with Pagination, Search, and Condition Filtering)
router.get('/', async (req, res) => {
  try {
    const { search, condition, page = 1, limit = 10 } = req.query;
    let query = {};

    if (search) {
      query.$text = { $search: search };
    }
    if (condition) {
      query.condition = { $regex: condition, $options: 'i' };
    }

     const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 10;
    const skipCount = (pageNum - 1) * limitNum;

    const patients = await Patient.find(query)
      .populate('doctor', 'name specialization')
      .sort({ name: 1 }) // Sorts alphabetically by name (A-Z)
      .limit(limitNum)
      .skip(skipCount)
      .exec();

    const count = await Patient.countDocuments(query);

    res.json({
      patients,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      totalPatients: count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Edit Patient Information
router.put('/:id', async (req, res) => {
  try {
    const updatedPatient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedPatient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Delete Patient
router.delete('/:id', async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.params.id);
    res.json({ message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Dashboard Analytics Endpoint (Aggregations)
// router.get('/analytics/dashboard', async (req, res) => {
//   try {
//     const totalDoctors = await Doctor.countDocuments();
//     const totalPatients = await Patient.countDocuments();

//     // Patients per doctor aggregation
//     const patientsPerDoctor = await Patient.aggregate([
//       { $group: { _id: "$doctor", count: { $sum: 1 } } },
//       { $lookup: { from: "doctors", localField: "_id", foreignField: "_id", as: "doctorInfo" } },
//       { $unwind: "$doctorInfo" },
//       { $project: { doctorName: "$doctorInfo.name", patientCount: "$count" } }
//     ]);

//     res.json({
//       totalDoctors,
//       totalPatients,
//       patientsPerDoctor
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

router.get('/analytics/dashboard', async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await Patient.countDocuments();

    // Fetch all doctors to ensure zero-patient doctors are included
    const allDoctors = await Doctor.find().sort({ name: 1 });
    
    // Get patient counts per doctor
    const patientsPerDoctor = await Promise.all(allDoctors.map(async (doc) => {
      const patientCount = await Patient.countDocuments({ doctor: doc._id });
      return {
        doctorId: doc._id,
        doctorName: doc.name,
        patientCount: patientCount
      };
    }));

    res.json({
      totalDoctors,
      totalPatients,
      patientsPerDoctor // Contains all doctors, even with 0 patients
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;