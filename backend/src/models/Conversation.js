const mongoose = require('mongoose');

const SingleMessageSchema = new mongoose.Schema({
  sender: {
    type: String,
    enum: ['user', 'bot', 'agent'],
    required: true
  },
  text: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['text', 'interactive_button', 'interactive_list'],
    default: 'text'
  },
  buttons: [
    {
      id: String,
      title: String
    }
  ],
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const ConversationSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      index: true
    },
    customerPhone: {
      type: String,
      required: true,
      index: true
    },
    customerName: {
      type: String,
      default: 'WhatsApp Customer'
    },
    category: {
      type: String,
      enum: ['clinic', 'turf', 'general'],
      default: 'general'
    },
    lastMessage: {
      type: String,
      default: ''
    },
    lastMessageTime: {
      type: Date,
      default: Date.now,
      index: true
    },
    unreadCount: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ['auto-replied', 'requires-human', 'human-handled', 'new'],
      default: 'auto-replied'
    },
    // Session state for conversation flow (e.g. "awaiting_doctor_choice", "awaiting_time_slot")
    sessionState: {
      step: {
        type: String,
        default: 'idle' // 'idle', 'selecting_doctor', 'selecting_clinic_slot', 'selecting_turf_slot'
      },
      selectedDoctor: String,
      selectedDate: String,
      lastInteraction: Date
    },
    messages: [SingleMessageSchema]
  },
  { timestamps: true }
);

ConversationSchema.index({ customerPhone: 1, businessId: 1 }, { unique: true });

module.exports = mongoose.models.Conversation || mongoose.model('Conversation', ConversationSchema);
