# Fixvil WhatsApp Cloud API Automation Backend

Ultra-fast backend service for WhatsApp automation supporting **Clinic** and **Turf** businesses.

## Tech Stack
- Node.js & Express
- MongoDB & Mongoose (Cluster: `cluster0.joz1uj7.mongodb.net/zaanway`)
- Meta Graph API v23.0 & WhatsApp Cloud API
- Crypto (AES-256 token encryption)
- Automated 30-Minute Reminder Scheduler

---

## Environment Variables (`.env`)
The backend is pre-configured with your exact credentials:
```env
PORT=5000
MONGO_URI=mongodb+srv://zaanwaytech_db_user:zaanway123@cluster0.joz1uj7.mongodb.net/zaanway?retryWrites=true&w=majority&appName=Cluster0
META_APP_ID=1020860290572585
META_APP_SECRET=fcab3bf6e2f6e7f2410d32300352487d
META_CONFIG_ID=1405070211688783
META_WEBHOOK_VERIFY_TOKEN=fixvil123
META_GRAPH_API_VERSION=v23.0
WHATSAPP_TOKEN_ENCRYPTION_KEY=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
SITE_URL=fixvil.com
```

---

## Getting Started

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Run Backend
```bash
npm run dev
# or: npm start
```
The server will run on `http://localhost:5000`.

---

## Meta Webhook Configuration
In your [Meta Developer App Dashboard](https://developers.facebook.com/apps/1020860290572585/):
- **Callback URL**: `https://fixvil.com/api/webhook` (or `https://<your-domain>/webhook`)
- **Verify Token**: `fixvil123`
- **Webhook Fields to Subscribe**: `messages`

---

## Automation Flows

### 1. Clinic Flow (e.g. Sol Clinic)
1. User sends `"hi"` &rarr; Interactive menu: `[🩺 Dr Appointment]`, `[ℹ️ Enquiries]`, `[📍 Timings & Info]`.
2. User selects `"Dr Appointment"` &rarr; Shows available doctors & their working hours in buttons/list.
3. User selects a doctor &rarr; Displays open consultation time slots for today. **Already booked slots are automatically filtered out**.
4. User selects a time slot &rarr; Appointment confirmed atomically in MongoDB. Subsequent users will **never see this booked slot**.

### 2. Turf Flow (e.g. Soccer Point Arena)
1. User sends `"hi"` &rarr; Open turf slots for today shown in interactive buttons.
2. User selects a slot &rarr; Booking confirmed: *"Thanks for booking! We will remind you 30 minutes before your time"*.
3. Background reminder scheduler checks bookings and fires an automated reminder to the player's WhatsApp **30 minutes prior to match time**.
4. That booked turf slot is immediately removed from other users' menus.
