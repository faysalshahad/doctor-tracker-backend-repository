const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  condition: { type: String, required: true },
  phone: { type: String, required: true },
  dateVisited: { type: Date, default: Date.now },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true }
}, { timestamps: true });

// Indexing for search and filtering optimization
patientSchema.index({ name: 'text', condition: 'text' });
patientSchema.index({ dateVisited: 1 });

module.exports = mongoose.model('Patient', patientSchema);