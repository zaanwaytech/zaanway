import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("Security: no hardcoded NEXTAUTH_SECRET or META_APP_SECRET fallbacks", () => {
  const authSrc = fs.readFileSync(path.join(root, "lib/auth.ts"), "utf8");
  assert.equal(authSrc.includes("fixvil_secret_key_987654321_nextauth"), false);

  const onboardingSrc = fs.readFileSync(path.join(root, "app/api/onboarding/route.ts"), "utf8");
  assert.equal(onboardingSrc.includes("fcab3bf6e2f6e7f2410d32300352487d"), false);
});

test("Security: register, subscribe-waba, and categories POST require getAuthenticatedTenant", () => {
  for (const rel of [
    "app/api/whatsapp/register/route.ts",
    "app/api/whatsapp/subscribe-waba/route.ts",
    "app/api/categories/route.ts"
  ]) {
    const src = fs.readFileSync(path.join(root, rel), "utf8");
    assert.equal(src.includes("getAuthenticatedTenant"), true, `${rel} must call getAuthenticatedTenant`);
  }
});

test("Security: middleware uses getToken JWT verification", () => {
  const mwSrc = fs.readFileSync(path.join(root, "middleware.ts"), "utf8");
  assert.equal(mwSrc.includes("getToken"), true);
});

test("Coexistence: Business model has connectionType and coexistenceStatus", () => {
  const bizSrc = fs.readFileSync(path.join(root, "models/Business.ts"), "utf8");
  assert.equal(bizSrc.includes("WHATSAPP_BUSINESS_APP_COEXISTENCE"), true);
  assert.equal(bizSrc.includes("STANDARD_CLOUD_API"), true);
  assert.equal(bizSrc.includes("coexistenceStatus"), true);
  assert.equal(bizSrc.includes("syncStatus"), true);
});

test("Coexistence: OnboardingForm supports whatsapp_business_app_onboarding v3", () => {
  const formSrc = fs.readFileSync(path.join(root, "components/onboarding/OnboardingForm.tsx"), "utf8");
  assert.equal(formSrc.includes("whatsapp_business_app_onboarding"), true);
  assert.equal(formSrc.includes('sessionInfoVersion: "3"'), true);
  assert.equal(formSrc.includes("FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING"), true);
});

test("Coexistence: Webhook integrates handleCoexistenceWebhookEvent", () => {
  const whSrc = fs.readFileSync(path.join(root, "app/api/webhook/route.ts"), "utf8");
  assert.equal(whSrc.includes("handleCoexistenceWebhookEvent"), true);
});
