const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      index: true
    },
    category: {
      type: String,
      enum: ['clinic', 'turf'],
      required: true,
      index: true
    },
    bookingRef: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    customerPhone: {
      type: String,
      required: true,
      index: true
    },
    customerName: {
      type: String,
      default: 'Valued Customer'
    },
    // Clinic specific
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor'
    },
    doctorName: {
      type: String,
      default: ''
    },
    // Turf specific
    pitchName: {
      type: String,
      default: ''
    },
    turfSlot: {
      type: String,
      default: ''
    },
    // Common slot info
    bookingDate: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true
    },
    timeSlot: {
      type: String, // e.g. "09:30 AM" or "06:00 PM - 07:00 PM"
      required: true,
      index: true
    },
    slotStartDateTime: {
      type: Date,
      index: true
    },
    reminderTime: {
      type: Date,
      index: true
    },
    reminderSent: {
      type: Boolean,
      default: false,
      index: true
    },
    reminderError: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
      index: true
    }
  },
  { timestamps: true }
);

// Compound index to guarantee uniqueness of active booking for doctor or turf slot on a specific date/time
BookingSchema.index({ category: 1, doctorName: 1, turfSlot: 1, bookingDate: 1, timeSlot: 1, status: 1 });

module.exports = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);
