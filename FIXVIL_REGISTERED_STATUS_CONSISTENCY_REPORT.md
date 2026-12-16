# FIXVIL — Registered Status Consistency Report

## 1. Code Paths Audited
- `app/api/dashboard/stats/route.ts`:
  - Calls `getAuthenticatedTenant(req)` (`lib/tenant.ts`), which resolves `session.user.email` -> `User` -> `Business` (`user.businessId` or `Business.ownerId`).
  - Returns `registered: false` if `!tenant || !tenant.business` (lines 14-21).
  - Returns `registered: true` if `tenant.business` exists (line 112).
- `lib/auth-destination.ts`:
  - `resolveAuthenticatedUserDestination()` resolves `session.user.email` -> `User` -> `Business` (`user.businessId` or `Business.findOne({ ownerId: user._id })`).
  - Returns `"/dashboard"` if `Business` exists, else `"/onboarding?plan=starter"`.
- `app/api/onboarding/route.ts`:
  - For both `WHATSAPP_BUSINESS_APP_COEXISTENCE` and `STANDARD_CLOUD_API`, when `phoneNumberId && accessToken` are present, `Business` is saved with `onboardingStatus: "completed"` and linked to `User.businessId`.

## 2. Consistency Findings
- **Coexistence (`WHATSAPP_BUSINESS_APP_COEXISTENCE`)**: Consistent — `Business` is saved with `onboardingStatus: "completed"`, `coexistenceStatus: "active"`, and linked to `User.businessId`. `/api/dashboard/stats` returns `registered: true` and `lib/auth-destination.ts` returns `"/dashboard"`.
- **Standard Cloud API (`STANDARD_CLOUD_API`)**: Consistent — `Business` is saved with `onboardingStatus: "completed"`, `coexistenceStatus: "not_applicable"`, and linked to `User.businessId`. `/api/dashboard/stats` returns `registered: true` and `lib/auth-destination.ts` returns `"/dashboard"`.
- **No-Business / Unauthenticated**: Consistent — `getAuthenticatedTenant` returns `null`, `/api/dashboard/stats` returns `registered: false`, and `app/dashboard/layout.tsx` redirects to `/onboarding`.

## 3. Verification
- `npx tsc --noEmit`: **PASSED** (exit code 0).
- Automated unit/integration tests: **NOT TESTED** (no test runner configured in `package.json`).
