# FIXVIL Onboarding Regression Test Report

## Verification Commands

| Check | Status | Notes |
|---|---|---|
| `npx tsc --noEmit` | PASSED | Exited with code 0 after final edits. |
| `npm run lint` | FAILED | Exited with code 1 due to 541 pre-existing lint errors/warnings across unrelated files. |
| `npm run build` | FAILED | Turbopack internal error on Windows (`failed to create junction point ... .next\node_modules\mongoose-...: The file exists (os error 80)`). |

## Onboarding & Coexistence Test Matrix

| Test | Status | Notes |
|---|---|---|
| First onboarding page (Business Name & Owner Name only) | PASSED | Verified in `components/onboarding/OnboardingForm.tsx` Step 1. |
| Duplicate selection detection (single connection-type selector) | PASSED | Verified only one selector remains in `components/onboarding/OnboardingForm.tsx` Step 2. |
| Coexistence `connectionType` payload & skipping `/register` | PASSED | Verified `connectionType` is sent in payload and `/api/onboarding` skips `registerPhoneNumberOnMeta` for `WHATSAPP_BUSINESS_APP_COEXISTENCE`. |
| Backend DB failure & Meta token exchange failure handling | PASSED | Verified `/api/onboarding` returns 400/500 and `OnboardingForm.tsx` does not advance to Step 3 on failure. |
| Automated unit/integration test suite | NOT TESTED | No test runner configured in `package.json`. |
| Live Meta Coexistence onboarding with real WhatsApp Business number | NOT TESTED | Requires manual testing with Meta Developer App over HTTPS. |
