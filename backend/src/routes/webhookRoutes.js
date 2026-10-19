const express = require('express');
const router = express.Router();
const { processIncomingMessage } = require('../services/automationEngine');

const VERIFY_TOKEN = process.env.META_WEBHOOK_VERIFY_TOKEN || process.env.VERIFY_TOKEN || 'fixvil123';

/**
 * Meta Webhook Verification (GET /webhook or /api/webhook)
 */
router.get('/', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  console.log(`📡 [Webhook GET] Verification attempt with token: "${token}" | Expected: "${VERIFY_TOKEN}"`);

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('✅ Webhook successfully verified with Meta!');
    return res.status(200).type('text/plain').send(challenge);
  }

  console.warn('❌ Webhook verification failed. Token mismatch.');
  return res.status(403).json({ error: 'Verification token mismatch' });
});

/**
 * Meta Webhook Incoming Events (POST /webhook or /api/webhook)
 * Responds with 200 OK immediately and processes message asynchronously
 */
router.post('/', async (req, res) => {
  // Always return 200 OK immediately to Meta to acknowledge receipt within 3 seconds
  res.status(200).json({ status: 'EVENT_RECEIVED' });

  try {
    const body = req.body;
    const entry = body?.entry?.[0];
    const changes = entry?.changes?.[0]?.value;
    const messages = changes?.messages;

    if (!messages || messages.length === 0) {
      // Could be message delivery status update (sent, delivered, read)
      return;
    }

    const message = messages[0];
    const contact = changes?.contacts?.[0];
    const metadata = changes?.metadata;
    const wabaId = entry?.id;

    // Attach profile and client's own WhatsApp ID
    if (contact?.profile?.name) {
      message.profile = { name: contact.profile.name };
    }
    if (metadata) {
      message.metadata = {
        phoneNumberId: metadata.phone_number_id,
        displayPhoneNumber: metadata.display_phone_number,
        wabaId: wabaId
      };
    }

    // Process message ultra-fast with client-specific context
    setImmediate(async () => {
      try {
        await processIncomingMessage(message);
      } catch (err) {
        console.error('Error in async message processing:', err);
      }
    });
  } catch (err) {
    console.error('Webhook POST parsing error:', err);
  }
});

/**
 * Simulator Endpoint (POST /webhook/simulate)
 * Allows testing the entire automated Clinic or Turf booking flow from dashboard without needing live phone
 */
router.post('/simulate', async (req, res) => {
  try {
    const { from = '919876543210', text, buttonId, buttonTitle } = req.body;

    const fakeMessage = {
      from,
      type: buttonId || buttonTitle ? 'interactive' : 'text',
      text: { body: text || '' },
      interactive: buttonId ? {
        button_reply: { id: buttonId, title: buttonTitle || text }
      } : undefined,
      profile: { name: 'Simulator User' }
    };

    const result = await processIncomingMessage(fakeMessage);
    return res.json({ success: true, ...result });
  } catch (err) {
    console.error('Simulator error:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
