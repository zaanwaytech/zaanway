const mongoose = require('mongoose');

const InteractiveButtonSchema = new mongoose.Schema({
  id: { type: String, required: true },
  title: { type: String, required: true }, // max 20 chars for WhatsApp buttons
  response: { type: String, required: true }
});

const AutomationRuleSchema = new mongoose.Schema(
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
    category: {
      type: String,
      enum: ['clinic', 'turf', 'all'],
      default: 'all'
    },
    status: {
      type: String,
      enum: ['Active', 'Paused'],
      default: 'Active'
    },
    triggerType: {
      type: String,
      enum: ['keyword', 'button_click'],
      default: 'keyword'
    },
    matchingMode: {
      type: String,
      enum: ['exact', 'contains', 'starts_with'],
      default: 'exact'
    },
    keyword: {
      type: String,
      required: true
    },
    actionType: {
      type: String,
      enum: ['interactive_buttons', 'text_reply'],
      default: 'interactive_buttons'
    },
    replyMessage: {
      type: String,
      required: true
    },
    buttons: [InteractiveButtonSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.models.AutomationRule || mongoose.model('AutomationRule', AutomationRuleSchema);
