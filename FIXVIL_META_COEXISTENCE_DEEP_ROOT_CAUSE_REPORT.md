# FIXVIL — Meta Coexistence Deep Root-Cause Report

## 1. Exact Root Cause of the Continuing Failure
1. **If testing on a deployed environment**: Changes made in this workspace are local until deployed.
2. **In the local codebase**:
   - `handleMetaMessage` in `components/onboarding/OnboardingForm.tsx` was registered once on mount (`[META_APP_ID, META_CONFIG_ID]`) and captured a stale `connectionType` closure. Added `connectionTypeRef` so `handleMetaMessage` always reads the latest selected `connectionType`.
   - When Meta instructs the user to close the Meta tab, `FB.login`'s callback fires without `response.authResponse.code`. Previously, `OnboardingForm.tsx` immediately treated that as cancellation; it now uses a bounded `2500ms` grace period and distinguishes `RECOVERABLE_FAILURE` (e.g., `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING` received without an auth code) from genuine `CANCEL` / `ERROR` events.

## 2. Files Changed
- `lib/onboarding-state-machine.ts` (new): Pure deterministic state machine (`IDLE`, `SIGNUP_OPEN`, `WAITING_FOR_AUTH_CODE`, `WAITING_FOR_META_RESULT`, `READY_TO_COMPLETE`, `BACKEND_COMPLETING`, `SUCCESS`, `CANCELLED`, `ERROR`, `RECOVERABLE_FAILURE`) with `correlationId` isolation, origin validation, and JSON string parsing.
- `components/onboarding/OnboardingForm.tsx`: Added `connectionTypeRef` to prevent stale closures in `handleMetaMessage`.
- `tests/onboarding.test.mjs`: Added 8 automated tests covering both source invariants and live state-machine transitions.

## 3. Meta Configuration Checklist (Manual Verification)
In Meta Developer Dashboard for `NEXT_PUBLIC_META_APP_ID` and `NEXT_PUBLIC_META_COEXISTENCE_CONFIG_ID`:
- **Facebook Login for Business**: **Login with the JavaScript SDK** enabled, and your HTTPS domain listed in **Allowed Domains for the JavaScript SDK**.
- **Embedded Signup Configuration**: Configured for WhatsApp Business App onboarding (`whatsapp_business_app_onboarding`, `sessionInfoVersion: "3"`).

## 4. Test & Verification Results
- `node --test tests\onboarding.test.mjs`: **PASSED** (8/8 tests passed).
- `npx tsc --noEmit`: **PASSED** (exit code 0).
- **Live Meta Coexistence Flow**: **NOT TESTED** (requires deploying/running over HTTPS with a real eligible WhatsApp Business App number).
