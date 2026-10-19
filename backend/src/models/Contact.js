const mongoose = require('mongoose');

const ContactSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      index: true
    },
    phone: {
      type: String,
      required: true,
      index: true
    },
    name: {
      type: String,
      default: 'WhatsApp User'
    },
    category: {
      type: String,
      enum: ['clinic', 'turf', 'both'],
      default: 'clinic'
    },
    tags: {
      type: [String],
      default: ['WhatsApp Lead']
    },
    totalBookings: {
      type: Number,
      default: 0
    },
    lastMessageText: {
      type: String,
      default: ''
    },
    lastActive: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

ContactSchema.index({ phone: 1, businessId: 1 }, { unique: true });

module.exports = mongoose.models.Contact || mongoose.model('Contact', ContactSchema);
