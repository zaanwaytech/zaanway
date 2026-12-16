import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  createOnboardingSession,
  isAllowedMetaOrigin,
  parseMetaMessageData,
  applyMetaFinishEvent,
  applyAuthCodeCallback,
  applyMetaCancelEvent,
  applyMetaErrorEvent,
  applyPopupGraceTimeout,
} from "../lib/onboarding-state-machine.ts";

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

test("OnboardingForm Step 1 has no connectionType selector and Step 2 has exactly one", () => {
  const src = read("components/onboarding/OnboardingForm.tsx");
  const matches = src.match(/Existing WhatsApp Business App/g) || [];
  assert.equal(matches.length, 1);
});

test("OnboardingForm sends connectionType in /api/onboarding payload and checks res.ok", () => {
  const src = read("components/onboarding/OnboardingForm.tsx");
  assert.match(src, /connectionType:\s*metaPayload\.connectionType\s*\|\|\s*connectionType/);
  assert.match(src, /if\s*\(!res\.ok\s*\|\|\s*!resJson\.success\)/);
  assert.match(src, /completingRef\.current/);
  assert.match(src, /!isSubmitting && statusMessage/);
});

test("State machine: Coexistence FINISH event then auth code -> READY_TO_COMPLETE", () => {
  let ctx = createOnboardingSession("corr_1", "WHATSAPP_BUSINESS_APP_COEXISTENCE");
  ctx = applyMetaFinishEvent(ctx, "corr_1", { wabaId: "waba_1", phoneNumberId: "pn_1" });
  assert.equal(ctx.state, "WAITING_FOR_AUTH_CODE");
  ctx = applyAuthCodeCallback(ctx, "corr_1", { metaCode: "code_123" });
  assert.equal(ctx.state, "READY_TO_COMPLETE");
  assert.equal(ctx.wabaId, "waba_1");
  assert.equal(ctx.phoneNumberId, "pn_1");
});

test("State machine: Auth code then Coexistence FINISH event -> READY_TO_COMPLETE", () => {
  let ctx = createOnboardingSession("corr_2", "WHATSAPP_BUSINESS_APP_COEXISTENCE");
  ctx = applyAuthCodeCallback(ctx, "corr_2", { metaCode: "code_456" });
  assert.equal(ctx.state, "WAITING_FOR_META_RESULT");
  ctx = applyMetaFinishEvent(ctx, "corr_2", { wabaId: "waba_2" });
  assert.equal(ctx.state, "READY_TO_COMPLETE");
});

test("State machine: Popup closes without auth code after FINISH -> RECOVERABLE_FAILURE (no false cancel)", () => {
  let ctx = createOnboardingSession("corr_3", "WHATSAPP_BUSINESS_APP_COEXISTENCE");
  ctx = applyMetaFinishEvent(ctx, "corr_3", { wabaId: "waba_3" });
  ctx = applyPopupGraceTimeout(ctx, "corr_3");
  assert.equal(ctx.state, "RECOVERABLE_FAILURE");
  assert.match(ctx.errorMessage, /authorization code was not received/);
});

test("State machine: Real CANCEL and ERROR events", () => {
  let ctx1 = createOnboardingSession("corr_4", "WHATSAPP_BUSINESS_APP_COEXISTENCE");
  ctx1 = applyMetaCancelEvent(ctx1, "corr_4");
  assert.equal(ctx1.state, "CANCELLED");

  let ctx2 = createOnboardingSession("corr_5", "STANDARD_CLOUD_API");
  ctx2 = applyMetaErrorEvent(ctx2, "corr_5", "Meta error");
  assert.equal(ctx2.state, "ERROR");
  assert.equal(ctx2.errorMessage, "Meta error");
});

test("State machine: Stale correlationId events are ignored & origin/JSON parsing", () => {
  let ctx = createOnboardingSession("corr_new", "WHATSAPP_BUSINESS_APP_COEXISTENCE");
  ctx = applyMetaFinishEvent(ctx, "corr_old", { wabaId: "waba_old" });
  assert.equal(ctx.state, "SIGNUP_OPEN");
  assert.equal(isAllowedMetaOrigin("https://www.facebook.com"), true);
  assert.equal(isAllowedMetaOrigin("https://evil.example.com"), false);
  assert.deepEqual(parseMetaMessageData('{"event":"FINISH"}'), { event: "FINISH" });
});

test("POST /api/onboarding skips registerPhoneNumberOnMeta for Coexistence and handles errors", () => {
  const src = read("app/api/onboarding/route.ts");
  assert.match(src, /resolvedConnectionType === "STANDARD_CLOUD_API"/);
  assert.match(src, /registerPhoneNumberOnMeta/);
  assert.match(src, /Coexistence mode: skipping \/register/);
  assert.match(src, /DB save during onboarding failed:/);
  assert.match(src, /status:\s*500/);
});
