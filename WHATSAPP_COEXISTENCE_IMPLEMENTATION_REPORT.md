# WHATSAPP COEXISTENCE IMPLEMENTATION REPORT

**Date:** December 16, 2026  
**Project:** Fixvil.com (`fixvilgrow`)  

---

## 1. Existing WhatsApp Architecture
Fixvil uses Next.js App Router, MongoDB/Mongoose (`Business`, `Conversation`, `Contact`, `WebhookEvent`), and Meta WhatsApp Cloud API (`lib/whatsapp.ts`, `app/api/webhook/route.ts`, `app/api/onboarding/route.ts`).

## 2. Previous Onboarding Limitations
- Embedded Signup (`components/onboarding/OnboardingForm.tsx`) was hardcoded to `featureType: ""` and `sessionInfoVersion: "2"`, supporting only new/unregistered Cloud API numbers.
- Closing the Meta popup without a `code` fell back to `completeOnboarding({ fallback: true })`.
- `app/api/onboarding/route.ts` always called `registerPhoneNumberOnMeta()`, which is incompatible with active WhatsApp Business App numbers.

## 3. Meta Requirements Verified
Verified against Meta's official Embedded Signup & Coexistence documentation:
- **Feature Type:** `featureType: "whatsapp_business_app_onboarding"`
- **Session Info Version:** `sessionInfoVersion: "3"`
- **Webhook Fields:** `messages`, `smb_message_echoes`, `history`, `smb_app_state_sync`
- **Sync Trigger:** `POST /{phone_number_id}/smb_app_data` with `sync_type: "history"` and `"smb_app_state_sync"` within 24 hours of onboarding.

## 4. Existing Embedded Signup Configuration
`OnboardingForm.tsx` initializes Facebook JS SDK (`v23.0`) on HTTPS and listens for `WA_EMBEDDED_SIGNUP` `postMessage` events.

## 5. Coexistence Implementation Details
- **Frontend (`components/onboarding/OnboardingForm.tsx`):** Added `connectionType` (`WHATSAPP_BUSINESS_APP_COEXISTENCE` | `STANDARD_CLOUD_API`), `META_COEXISTENCE_CONFIG_ID`, `sessionInfoVersion: "3"`, `featureType: "whatsapp_business_app_onboarding"`, `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING` handling, and safe `CANCEL`/`ERROR` handling without false-positive completion.
- **Backend (`app/api/onboarding/route.ts`):** Skips `/register` for Coexistence numbers, subscribes the WABA to webhooks, triggers `smb_app_data` syncs, and persists Coexistence metadata.
- **Webhook (`lib/coexistence-webhook.ts`, `app/api/webhook/route.ts`):** Processes `smb_message_echoes`, `history`, and `smb_app_state_sync` without triggering the Flow Engine or incrementing `messagesSentCount`.

## 6. Files Created
- `lib/coexistence-webhook.ts`
- `scripts/test-coexistence.mjs`
- `WHATSAPP_COEXISTENCE_IMPLEMENTATION_REPORT.md`

## 7. Files Modified
- `models/Business.ts`
- `components/onboarding/OnboardingForm.tsx`
- `app/api/onboarding/route.ts`
- `app/api/webhook/route.ts`
- `app/api/whatsapp/register/route.ts`
- `app/api/whatsapp/subscribe-waba/route.ts`
- `app/api/categories/route.ts`
- `lib/auth.ts`
- `middleware.ts`
- `app/dashboard/layout.tsx`

## 8. Database Schema Changes
Extended `Business` (`models/Business.ts`) with:
- `connectionType`: `"STANDARD_CLOUD_API" | "WHATSAPP_BUSINESS_APP_COEXISTENCE"`
- `onboardingStatus`: `"pending" | "completed" | "failed"`
- `coexistenceStatus`: `"not_applicable" | "pending" | "active" | "ineligible" | "disconnected"`
- `webhookSubscriptionStatus`: `"pending" | "subscribed" | "failed"`
- `syncStatus`: `{ history, contacts, historyProgress }`
- `connectedAt`, `lastVerifiedAt`

## 9. Environment Variables Required (Names Only)
- **Already in `.env.local`:** `NEXTAUTH_SECRET`, `WHATSAPP_ACCESS_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **Required / Missing in `.env.local`:** `META_APP_ID`, `META_APP_SECRET`, `NEXT_PUBLIC_META_APP_ID`, `NEXT_PUBLIC_META_CONFIG_ID`, `NEXT_PUBLIC_META_COEXISTENCE_CONFIG_ID`, `META_WEBHOOK_VERIFY_TOKEN`, `ENCRYPTION_KEY`, `MONGODB_URI`

## 10. Webhook Event Support
- `smb_message_echoes`: Stored as outgoing business messages; **never** triggers chatbot or quota.
- `history`: Ingests 1:1 chat history chunks and updates `syncStatus.historyProgress`.
- `smb_app_state_sync`: Upserts `Contact` records and updates `syncStatus.contacts`.

## 11. Token Handling and Security
- Removed hardcoded `NEXTAUTH_SECRET` fallback in `lib/auth.ts` and `META_APP_SECRET` fallback in `app/api/onboarding/route.ts`.
- Removed auto-user/business creation in `CredentialsProvider.authorize`.
- Added `getAuthenticatedTenant(req)` to `/api/whatsapp/register`, `/api/whatsapp/subscribe-waba`, and `POST /api/categories`.
- Updated `middleware.ts` to verify JWTs via `getToken()`.
- Removed `localStorage` auth bypass in `app/dashboard/layout.tsx`.

## 12–16. Test & Build Results
- `npx tsc --noEmit`: **PASSED** (0 errors).
- `node --test scripts/test-coexistence.mjs`: **PASSED** (6/6 tests passed).
- Live Meta Coexistence Embedded Signup & live webhook delivery: **NOT TESTED** (requires Meta App configuration, Tech Provider/Coexistence approval, and a real eligible WhatsApp Business App number).

## 17–18. Outstanding Meta Configuration & App Review Requirements
1. Configure `META_APP_ID`, `META_APP_SECRET`, `NEXT_PUBLIC_META_APP_ID`, `NEXT_PUBLIC_META_CONFIG_ID`, and `NEXT_PUBLIC_META_COEXISTENCE_CONFIG_ID` in `.env.local` / Vercel.
2. In Meta Developer Dashboard -> **Facebook Login for Business -> Configurations**, ensure your Embedded Signup configuration supports WhatsApp Business App onboarding.
3. Subscribe your Meta App's WhatsApp webhook to `messages`, `smb_message_echoes`, `history`, and `smb_app_state_sync`.
4. Ensure Meta App Review / Tech Provider & Business Verification permissions (`whatsapp_business_management`, `whatsapp_business_messaging`) are approved.

## 19. Known Limitations
- Meta restricts Coexistence to eligible countries, supported WhatsApp Business App versions, and 1:1 chats (group chats are excluded from history sync; media history is limited to 14 days).

## 20. Production Readiness Verdict
- **Security Fixes & Code Implementation:** **IMPLEMENTED AND TESTED** (TypeScript + 6 automated verification tests pass).
- **Live Meta Coexistence Onboarding:** **IMPLEMENTED BUT REQUIRES META APPROVAL / CONFIGURATION** (cannot be verified end-to-end without Meta Dashboard setup and an eligible real WhatsApp Business App number).
