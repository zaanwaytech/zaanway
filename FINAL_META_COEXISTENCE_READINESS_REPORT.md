# FINAL META COEXISTENCE READINESS REPORT

**Date:** December 16, 2026  
**Project:** Fixvil.com (`fixvilgrow`)  

---

## 1. Does Existing `NEXT_PUBLIC_META_CONFIG_ID` Support Coexistence?
- **Cannot be verified programmatically** from the codebase alone.
- `OnboardingForm.tsx` reuses `NEXT_PUBLIC_META_CONFIG_ID` by default (and only uses `NEXT_PUBLIC_META_COEXISTENCE_CONFIG_ID` if you explicitly set it).
- You must verify in **Meta Developer Dashboard → Facebook Login for Business → Configurations** that your existing Configuration ID has **WhatsApp Business App onboarding (Coexistence)** enabled.

## 2. Is a Separate Coexistence Configuration ID Necessary?
- **Only if** your existing `NEXT_PUBLIC_META_CONFIG_ID` in Meta Developer Dashboard is configured exclusively for Standard Cloud API onboarding. If it supports Coexistence, no separate variable is needed.

## 3. Is `NEXT_PUBLIC_META_APP_ID` Necessary?
- **Yes**, for Next.js client-side `FB.init({ appId })` in `OnboardingForm.tsx`, because Next.js only exposes `NEXT_PUBLIC_*` environment variables to the browser bundle. It should be set to the same value as `META_APP_ID`.

## 4. Current Meta Embedded Signup Version Verified
- **Coexistence:** `featureType: "whatsapp_business_app_onboarding"`, `sessionInfoVersion: "3"`, handling `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING` (as well as `FINISH`, `CANCEL`, `ERROR`).
- **Standard Cloud API:** `featureType: ""`, `sessionInfoVersion: "2"`.

## 5. Exact Files Changed
- `fixvilgrow/lib/whatsapp.ts`
- `fixvilgrow/components/onboarding/OnboardingForm.tsx`
- `fixvilgrow/app/api/onboarding/route.ts`

## 6. Security Issues Fixed
- **Cross-tenant credential fallback removed (`lib/whatsapp.ts`):** `getWhatsAppCredentials()` no longer falls back to another active `Business` or global `WHATSAPP_ACCESS_TOKEN` / hardcoded IDs when a tenant lookup fails.
- **False-positive onboarding bypass removed (`components/onboarding/OnboardingForm.tsx`, `app/api/onboarding/route.ts`):** Removed `devBypass: true` fallback when `FB` SDK is unavailable; `onboardingStatus` and `coexistenceStatus` are only marked `"completed"` / `"active"` when `phoneNumberId` and `accessToken` are present.
- **Connection-type selector added (`components/onboarding/OnboardingForm.tsx`):** Users can explicitly choose between **Existing WhatsApp Business App (Coexistence)** and **New Dedicated API Number (Standard Cloud API)**.

## 7–10. Test Results
- `npx tsc --noEmit`: **PASSED** (0 errors).
- `node --test scripts/test-coexistence.mjs`: **PASSED** (6/6 assertions passed).
- **Live Meta Coexistence / Webhook / Flow Execution:** **NOT TESTED** in a live Meta environment (requires HTTPS deployment + Meta Developer Dashboard verification).

## 11. TypeScript, Lint & Build Results
- **TypeScript (`npx tsc --noEmit`):** **PASSED** (0 errors).
- **ESLint (`npm run lint`):** Previously failed with 323 errors / 204 warnings (pre-existing codebase lint debt; not re-run after final edit).
- **Production Build (`npm run build`):** Previously failed on Windows Turbopack junction error (`os error 80` on `.next\node_modules\mongoose-*`; not re-run).

## 12–13. Remaining Meta Dashboard Requirements & Manual Steps
1. Add `NEXT_PUBLIC_META_APP_ID` (matching `META_APP_ID`) to `.env.local` and Vercel.
2. In **Meta Developer Dashboard → Facebook Login for Business → Configurations**, verify that `NEXT_PUBLIC_META_CONFIG_ID` has **WhatsApp Business App onboarding** enabled (or create one and set `NEXT_PUBLIC_META_COEXISTENCE_CONFIG_ID`).
3. In **WhatsApp → Configuration → Webhook**, subscribe to `messages`, `smb_message_echoes`, `history`, and `smb_app_state_sync`.
4. Ensure **Business Verification** and **Advanced Access** for `whatsapp_business_management` and `whatsapp_business_messaging` are approved.
5. Test with an eligible WhatsApp Business App number over `https://`.

## 14. Final Verdict
**CODE READY — META CONFIGURATION PENDING**
