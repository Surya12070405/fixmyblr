const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['Pothole', 'Garbage', 'Water Supply', 'Streetlight', 'Lake Pollution', 'Other'],
    required: true
  },
  ward: { type: String, required: true },
  address: String,
  status: { type: String, enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'], default: 'Pending' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  remarks: [{ text: String, by: String, at: { type: Date, default: Date.now } }]
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
