# FIXVIL — Final Onboarding Database State & Dashboard Redirect Verification

## 1. Are the Previous Two Root Causes Genuinely Fixed?
- **Duplicate Onboarding Selection**: **PASSED** — `components/onboarding/OnboardingForm.tsx` Step 1 now contains only Business Name and Owner Name, and Step 2 contains a single connection-type selector (`Existing WhatsApp Business App` vs `New Dedicated API Number`).
- **Coexistence Dashboard Redirect Failure**: **PASSED (Code-Verified)** — `OnboardingForm.tsx` now sends `connectionType` in the `/api/onboarding` payload and checks `res.ok && resJson.success` before advancing to Step 3. `/api/onboarding` no longer swallows DB errors or Meta token exchange failures.

## 2. Actual Database Completion Fields & Conditions
In `models/Business.ts` and `app/api/onboarding/route.ts`, a completed Coexistence connection persists:
- `ownerId`: `User._id` (ObjectId)
- `name`: Business Name
- `clientName`: Owner Name
- `connectionType`: `"WHATSAPP_BUSINESS_APP_COEXISTENCE"`
- `onboardingStatus`: `"completed"` (when `Boolean(phoneNumberId && accessToken)` is true)
- `coexistenceStatus`: `"active"` (when `connectionType === "WHATSAPP_BUSINESS_APP_COEXISTENCE"` and `Boolean(phoneNumberId && accessToken)` is true)
- `phoneNumberId`: Meta Phone Number ID
- `wabaId`: Meta WhatsApp Business Account ID
- `accessToken` & `encryptedAccessToken`: Meta access token (plain + encrypted)
- `webhookSubscriptionStatus`: `"subscribed"` | `"pending"` | `"failed"`
- `User.businessId`: Linked to `Business._id`

## 3. Exact Dashboard Redirect Conditions
- `middleware.ts`: Requires a valid NextAuth JWT (`getToken`) for `/dashboard` and `/dashboard/*`; otherwise redirects to `/login`.
- `lib/auth-destination.ts` (`resolveAuthenticatedUserDestination`): Resolves `session.user.email` -> `User` -> `user.businessId` or `Business.findOne({ ownerId: user._id })`. Returns `"/dashboard"` if a `Business` document exists, otherwise `"/onboarding?plan=starter"`. **Required no changes.**
- `app/dashboard/layout.tsx`: Calls `GET /api/dashboard/stats`. If `json.registered === false`, redirects to `/onboarding`. **Required no changes.**
- `app/api/dashboard/stats/route.ts`: Uses `getAuthenticatedTenant(req)` (`lib/tenant.ts`), which strictly resolves `session.user.email` -> `User` -> `Business` (no unauthenticated cookie fallback).

## 4. Verification Results

| Scenario / Check | Status | Notes |
|---|---|---|
| `npx tsc --noEmit` | PASSED | Exited with code 0. |
| `npm run lint` | FAILED | 541 pre-existing lint errors/warnings in unrelated files. |
| `npm run build` | FAILED | Turbopack Windows junction-point error (`os error 80` on `.next\node_modules\mongoose-*`). |
| Coexistence (`WHATSAPP_BUSINESS_APP_COEXISTENCE`) skips `/register` | PASSED | Verified in `app/api/onboarding/route.ts`. |
| Standard Cloud API (`STANDARD_CLOUD_API`) preserves `/register` | PASSED | Verified in `app/api/onboarding/route.ts`. |
| DB save failure & Meta token exchange failure handling | PASSED | `/api/onboarding` returns `400`/`502`/`500`; `OnboardingForm` stays on Step 2 with error message. |
| Multi-tenant isolation (`lib/tenant.ts`, `User.businessId`, `Business.ownerId`) | PASSED | Strictly scoped to authenticated NextAuth session user. |
| Live Meta Coexistence & end-to-end browser session/logout/login | NOT TESTED | Requires live Meta Developer App over HTTPS and an eligible WhatsApp Business App number. |

## 5. Remaining Blockers
- **Live Meta Testing**: End-to-end Meta Embedded Signup popup -> `FB.login` -> `/api/onboarding` -> `/dashboard` must be manually tested with the live Meta Developer App over HTTPS.
- **Windows Turbopack Build**: `next build` on this Windows environment fails on a pre-existing `.next\node_modules\mongoose-*` junction-point collision.
