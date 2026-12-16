# FIXVIL Onboarding Root Cause & Fix Report

## 1. Exact Reason for Duplicate Selection Pages
In `components/onboarding/OnboardingForm.tsx`, the `connectMethod === "embedded"` connection-type selector (`Existing WhatsApp Business App` vs `New Dedicated API Number`) was rendered **four times**:
- Once on **Step 1** (next to the "Next: Connect WhatsApp" button), even though Step 1 is only for Business Name and Owner Name.
- Three times on **Step 2** (once above the "Connect WhatsApp with Meta" button, and twice inside the bottom navigation bar).

## 2. Exact Reason Successful Coexistence Onboarding Returned to Onboarding
1. **Missing `connectionType` in `/api/onboarding` payload**: In `components/onboarding/OnboardingForm.tsx`, `launchMetaEmbeddedSignup()` passed `connectionType` to `completeOnboarding(...)`, but `completeOnboarding` omitted `connectionType` from the JSON payload sent to `/api/onboarding`. As a result, `/api/onboarding` defaulted `resolvedConnectionType` to `"STANDARD_CLOUD_API"` and attempted to call `registerPhoneNumberOnMeta(...)` on a Coexistence number.
2. **Swallowed Backend Errors & False Success**:
   - In `components/onboarding/OnboardingForm.tsx`, `completeOnboarding` did not check `if (!res.ok || !resJson.success)` and even in `catch (err)` still set `localStorage` flags and advanced to Step 3 ("Welcome...").
   - In `app/api/onboarding/route.ts`, the database save block was wrapped in `try { ... } catch (dbErr)` which only logged a warning and still returned `{ success: true, registered: true }`.
   - When the user clicked "Go to Live Dashboard", `app/dashboard/layout.tsx` queried `/api/dashboard/stats`, which checked `tenant.business` in MongoDB, saw `registered: false`, and redirected the user back to `/onboarding`.

## 3. Files and Components Responsible
- `components/onboarding/OnboardingForm.tsx`
- `app/api/onboarding/route.ts`
- `app/dashboard/layout.tsx` (consumer of `/api/dashboard/stats`)
- `lib/auth-destination.ts` (server-side destination resolver)

## 4. Changes Made
- **`components/onboarding/OnboardingForm.tsx`**:
  - Removed the duplicate connection-type selector from Step 1 and the two extra duplicates from Step 2's bottom navigation bar, leaving **only one** connection-type selector on Step 2.
  - Added `connectionType: metaPayload.connectionType || connectionType` to the `/api/onboarding` `POST` payload.
  - Added `if (!res.ok || !resJson.success)` handling and proper `catch` error handling so failed/incomplete onboarding shows an error message and allows retry instead of faking Step 3 success.
- **`app/api/onboarding/route.ts`**:
  - Returned `400`/`502` if Meta `metaCode` token exchange fails instead of continuing without an access token.
  - Returned `500` if database persistence fails instead of swallowing the error and returning `success: true`.
  - Preserved `WHATSAPP_BUSINESS_APP_COEXISTENCE` skipping `registerPhoneNumberOnMeta` while keeping it for `STANDARD_CLOUD_API`.

## 5. Remaining Limitations
- Automated unit/integration tests were not executed because no test runner is configured in `package.json`.
- Live Meta Coexistence onboarding with a real WhatsApp Business App number requires manual testing with the Meta Developer App over HTTPS.
