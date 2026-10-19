const axios = require('axios');
const crypto = require('crypto');

const GRAPH_API_VERSION = process.env.META_GRAPH_API_VERSION || 'v23.0';
const DEFAULT_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
const DEFAULT_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || '';
const ENCRYPTION_KEY = process.env.WHATSAPP_TOKEN_ENCRYPTION_KEY || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

// Encrypt and decrypt tokens safely
function encryptToken(token) {
  if (!token) return '';
  try {
    const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest();
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(token, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return `${iv.toString('hex')}:${encrypted}`;
  } catch (err) {
    console.error('Token encryption error:', err);
    return token;
  }
}

function decryptToken(encryptedToken) {
  if (!encryptedToken) return '';
  if (!encryptedToken.includes(':')) return encryptedToken;
  try {
    const [ivHex, encryptedText] = encryptedToken.split(':');
    const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest();
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('Token decryption error:', err);
    return encryptedToken;
  }
}

/**
 * Sends a plain text message via WhatsApp Cloud API
 */
async function sendTextMessage(to, text, credentials = {}) {
  const phoneNumberId = credentials.phoneNumberId || DEFAULT_PHONE_NUMBER_ID;
  const accessToken = credentials.accessToken ? decryptToken(credentials.accessToken) : DEFAULT_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) {
    console.log(`[Simulation Mode] Message to ${to}: "${text}" (Credentials not configured yet)`);
    return { simulated: true, to, text };
  }

  try {
    const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: String(to).replace(/[^0-9]/g, ''),
      type: 'text',
      text: { body: text }
    };

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 8000
    });

    return response.data;
  } catch (error) {
    console.error('Error sending WhatsApp text message:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Sends interactive buttons message (Up to 3 buttons)
 * buttons: [{ id: "btn_1", title: "Dr Appointment" }]
 */
async function sendInteractiveButtons(to, bodyText, buttons = [], credentials = {}) {
  const phoneNumberId = credentials.phoneNumberId || DEFAULT_PHONE_NUMBER_ID;
  const accessToken = credentials.accessToken ? decryptToken(credentials.accessToken) : DEFAULT_ACCESS_TOKEN;

  // WhatsApp allows up to 3 buttons max
  const formattedButtons = buttons.slice(0, 3).map((b, idx) => ({
    type: 'reply',
    reply: {
      id: b.id || `btn_${idx}`,
      title: String(b.title).slice(0, 20) // max 20 chars required by Meta
    }
  }));

  if (!phoneNumberId || !accessToken) {
    console.log(`[Simulation Mode] Interactive buttons to ${to}: "${bodyText}" -> [${buttons.map(b => b.title).join(', ')}]`);
    return { simulated: true, to, bodyText, buttons: formattedButtons };
  }

  try {
    const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: String(to).replace(/[^0-9]/g, ''),
      type: 'interactive',
      interactive: {
        type: 'button',
        body: { text: bodyText },
        action: {
          buttons: formattedButtons
        }
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 8000
    });

    return response.data;
  } catch (error) {
    console.error('Error sending WhatsApp interactive buttons:', error.response?.data || error.message);
    // Fallback to text message if buttons fail
    const fallbackText = `${bodyText}\n\n` + buttons.map((b, i) => `${i + 1}. ${b.title}`).join('\n') + '\n\nReply with your choice.';
    return sendTextMessage(to, fallbackText, credentials);
  }
}

/**
 * Sends an interactive list message (When more than 3 options exist, e.g. 5 doctors or 6 turf slots)
 * sections: [{ title: "Available Doctors", rows: [{ id: "doc_1", title: "Dr. Sarah", description: "09:00 AM - 01:00 PM" }] }]
 */
async function sendInteractiveList(to, bodyText, buttonTitle, sections = [], credentials = {}) {
  const phoneNumberId = credentials.phoneNumberId || DEFAULT_PHONE_NUMBER_ID;
  const accessToken = credentials.accessToken ? decryptToken(credentials.accessToken) : DEFAULT_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) {
    console.log(`[Simulation Mode] Interactive list to ${to}: "${bodyText}" -> button: "${buttonTitle}"`);
    return { simulated: true, to, bodyText, buttonTitle, sections };
  }

  try {
    const url = `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: String(to).replace(/[^0-9]/g, ''),
      type: 'interactive',
      interactive: {
        type: 'list',
        body: { text: bodyText },
        action: {
          button: String(buttonTitle).slice(0, 20),
          sections: sections
        }
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      timeout: 8000
    });

    return response.data;
  } catch (error) {
    console.error('Error sending WhatsApp interactive list:', error.response?.data || error.message);
    // Fallback to text message
    let textList = `${bodyText}\n\n`;
    sections.forEach(s => {
      s.rows.forEach((r, idx) => {
        textList += `${idx + 1}. ${r.title} (${r.description || ''})\n`;
      });
    });
    return sendTextMessage(to, textList, credentials);
  }
}

module.exports = {
  sendTextMessage,
  sendInteractiveButtons,
  sendInteractiveList,
  encryptToken,
  decryptToken
};
