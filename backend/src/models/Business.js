const mongoose = require('mongoose');

const BusinessSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      default: 'Sol Clinic & Turf Arena'
    },
    category: {
      type: String,
      enum: ['clinic', 'turf', 'both'],
      default: 'clinic'
    },
    phone: {
      type: String,
      default: ''
    },
    phoneNumberId: {
      type: String,
      default: ''
    },
    wabaId: {
      type: String,
      default: ''
    },
    accessToken: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'pending_setup'],
      default: 'active'
    },
    plan: {
      type: String,
      default: 'Starter (₹899)'
    },
    maxContacts: {
      type: Number,
      default: 2000
    },
    maxFreeMessages: {
      type: Number,
      default: 2500
    },
    messagesSentCount: {
      type: Number,
      default: 0
    },
    contactsCount: {
      type: Number,
      default: 0
    },
    automationActive: {
      type: Boolean,
      default: true
    },
    settings: {
      welcomeMessage: {
        type: String,
        default: 'Welcome! How can we assist you today?'
      },
      reminderMinutesBefore: {
        type: Number,
        default: 30
      },
      address: {
        type: String,
        default: 'Main Sports & Medical Hub, City Centre'
      }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Business || mongoose.model('Business', BusinessSchema);
