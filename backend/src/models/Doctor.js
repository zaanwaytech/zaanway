const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      index: true
    },
    name: {
      type: String,
      required: true
    },
    specialty: {
      type: String,
      default: 'General Physician'
    },
    timings: {
      type: String,
      required: true,
      default: '09:00 AM - 01:00 PM'
    },
    availableDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    },
    timeSlots: {
      type: [String],
      default: ['09:30 AM', '10:30 AM', '11:30 AM', '12:30 PM']
    },
    fee: {
      type: Number,
      default: 500
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Doctor || mongoose.model('Doctor', DoctorSchema);
