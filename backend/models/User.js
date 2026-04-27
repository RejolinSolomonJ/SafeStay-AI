const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, enum: ['guest', 'admin', 'responder'], default: 'guest' },
  location: {
    room: String,
    floor: String,
    building: String
  },
  active: { type: Boolean, default: true }
});

module.exports = mongoose.model('User', UserSchema);
