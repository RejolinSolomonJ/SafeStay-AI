const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  type: { type: String, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], required: true },
  source: { type: String, enum: ['cctv_ai', 'iot_sensor', 'manual_sos'], required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['reported', 'in_progress', 'resolved', 'false_alarm'], default: 'reported' },
  aiConfidenceScore: Number,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Incident', IncidentSchema);
