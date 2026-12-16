import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("OnboardingForm Step 1 has no connectionType selector and Step 2 has exactly one", () => {
  const src = read("components/onboarding/OnboardingForm.tsx");
  const matches = src.match(/Existing WhatsApp Business App/g) || [];
  assert.equal(matches.length, 1, "Expected exactly 1 connection-type selector in OnboardingForm.tsx");
});

test("OnboardingForm sends connectionType in /api/onboarding payload and checks res.ok", () => {
  const src = read("components/onboarding/OnboardingForm.tsx");
  assert.match(src, /connectionType:\s*metaPayload\.connectionType\s*\|\|\s*connectionType/);
  assert.match(src, /if\s*\(!res\.ok\s*\|\|\s*!resJson\.success\)/);
  assert.match(src, /completingRef\.current/);
  assert.match(src, /!isSubmitting && statusMessage/);
});

test("OnboardingForm handles Coexistence FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING and popup-close grace period", () => {
  const src = read("components/onboarding/OnboardingForm.tsx");
  assert.match(src, /FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING/);
  assert.match(src, /metaSignupStateRef\.current\.graceTimer/);
  assert.match(src, /2500/);
  assert.doesNotMatch(src, /Meta signup was closed before completion\. No changes were made to your WhatsApp account\./);
});

test("POST /api/onboarding skips registerPhoneNumberOnMeta for Coexistence and handles errors", () => {
  const src = read("app/api/onboarding/route.ts");
  assert.match(src, /resolvedConnectionType === "STANDARD_CLOUD_API"/);
  assert.match(src, /registerPhoneNumberOnMeta/);
  assert.match(src, /Coexistence mode: skipping \/register/);
  assert.match(src, /DB save during onboarding failed:/);
  assert.match(src, /status:\s*500/);
});

test("Dashboard stats and auth-destination use consistent Business ownership checks", () => {
  const statsSrc = read("app/api/dashboard/stats/route.ts");
  const destSrc = read("lib/auth-destination.ts");
  assert.match(statsSrc, /getAuthenticatedTenant\(req\)/);
  assert.match(statsSrc, /registered:\s*false/);
  assert.match(statsSrc, /registered:\s*true/);
  assert.match(destSrc, /Business\.findById\(user\.businessId\)/);
  assert.match(destSrc, /Business\.findOne\(\{\s*ownerId:\s*user\._id\s*\}\)/);
});
