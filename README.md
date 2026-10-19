# Fixvil - WhatsApp Business Cloud API Automation Platform

Fullstack AI-powered WhatsApp automation engine for **Clinics** (doctor appointments & consultation bookings) and **Turf Sports Arenas** (pitch reservations & automated 30-minute match reminders).

Consolidated into a single unified Next.js fullstack codebase ready for one-click deployment on [Vercel](https://vercel.com).

---

## 🚀 Key Features

### 1. 🏥 Clinic WhatsApp Automation (e.g. Sol Clinic)
- **Greeting**: Instant response when patient sends `"hi"`, presenting responsive interactive buttons:
  - `🩺 Dr Appointment`
  - `ℹ️ Enquiries`
  - `📍 Timings & Info`
- **Doctor Catalog & Schedules**: Displays available doctors, specialities, consultation hours, and consultation fees.
- **Dynamic Slot Exclusion (Conflict Prevention)**: When a patient selects a doctor, Fixvil queries MongoDB for all confirmed bookings for that date. Booked slots are dynamically filtered out and **never shown to subsequent patients**.
- **Instant Booking Confirmation**: Automatically generates a unique `#CLN-xxxx` booking reference with date, time, and patient details.

### 2. ⚽ Turf WhatsApp Automation
- **Greeting & Live Slots**: When a sports team sends `"hi"`, Fixvil displays available open turf pitch slots for today. Already-booked slots are automatically hidden.
- **Slot Confirmation**: User picks a slot with one tap. Confirmation message is dispatched immediately:
  > *"Thanks for booking! We will remind you 30 minutes before your time."*
- **Automated 30-Minute Reminders**: Vercel Cron (`/api/cron/reminders` every 5 minutes) checks pending bookings due in 30 minutes and dispatches automated WhatsApp reminders with pitch and arrival details.

### 3. 🛡️ Multi-Tenant Client WhatsApp Isolation
- Each business connects their own **Phone Number ID** and **WABA ID** (via Meta Embedded Signup or direct credentials).
- Customers interact directly with the client's own verified business number.
- **The platform owner's WhatsApp number is never shown to client customers**.

### 4. 💳 Starter Plan (₹899 / Month)
- **₹899 / month**
- **2,000 Contacts**
- **2,500 Free Messages**
- **Dedicated WhatsApp Number Connection**
- Instant onboarding bypasses login for immediate trial & configuration.

---

## 📡 Meta Cloud API Webhook Setup

Configure the following in the **Meta App Dashboard > WhatsApp > Configuration**:

| Setting | Value |
|---|---|
| **Callback URL** | `https://fixvil.com/api/webhook` *(or `https://fixvilgrow.vercel.app/api/webhook`)* |
| **Verify Token** | `fixvil123` |
| **Meta Graph API Version** | `v23.0` |
| **Webhook Fields Subscribed** | `messages` |

---

## ⚙️ Environment Variables (Vercel Project Settings)

Add these environment variables in your Vercel Project Settings (**Settings > Environment Variables**):

```ini
# MongoDB Connection
MONGODB_URI=mongodb+srv://zaanwaytech_db_user:zaanway123@cluster0.joz1uj7.mongodb.net/zaanway?retryWrites=true&w=majority&appName=Cluster0

# Meta WhatsApp Cloud API
META_APP_ID=1020860290572585
META_APP_SECRET=fcab3bf6e2f6e7f2410d32300352487d
META_CONFIG_ID=1405070211688783
META_WEBHOOK_VERIFY_TOKEN=fixvil123
META_GRAPH_API_VERSION=v23.0
WHATSAPP_TOKEN_ENCRYPTION_KEY=e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855

# Public App URLs & IDs
SITE_URL=https://fixvil.com
NEXT_PUBLIC_SITE_URL=https://fixvil.com
NEXT_PUBLIC_META_APP_ID=1020860290572585
NEXT_PUBLIC_META_CONFIG_ID=1405070211688783

# NextAuth
NEXTAUTH_URL=https://fixvil.com
NEXTAUTH_SECRET=fixvil_secret_session_key_3829472948729384729384
```

---

## 🛠️ Deploying to Vercel

1. Double-click [`push_to_github.bat`](file:///c:/Users/hii/Desktop/fivil/fixvilgrow/push_to_github.bat) or run it in your terminal.
2. It will copy all static assets to `public/`, clean up old folders, commit as `fixvilgrow`, and push directly to GitHub:
   ```bash
   push_to_github.bat
   ```
3. Vercel will automatically trigger a new deployment from `main`.
4. In Vercel, under **Settings > Functions**, confirm cron jobs are active (`/api/cron/reminders` every 5 mins).
