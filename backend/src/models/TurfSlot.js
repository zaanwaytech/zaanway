const mongoose = require('mongoose');

const TurfSlotSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      index: true
    },
    pitchName: {
      type: String,
      required: true,
      default: 'Main Turf Pitch 1 (7-A-Side)'
    },
    slotTime: {
      type: String,
      required: true, // e.g. "06:00 PM - 07:00 PM"
    },
    label: {
      type: String,
      default: 'Evening Prime'
    },
    price: {
      type: Number,
      default: 1200
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.TurfSlot || mongoose.model('TurfSlot', TurfSlotSchema);
