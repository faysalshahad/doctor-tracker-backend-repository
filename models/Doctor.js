const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  hospital: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
}, { timestamps: true });

// Indexing for optimized search & performance
doctorSchema.index({ name: 'text', specialization: 'text', hospital: 'text' });

module.exports = mongoose.model('Doctor', doctorSchema);