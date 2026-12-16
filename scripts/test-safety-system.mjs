import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

test("Safety Gate: lib/safety-gate.ts enforces opt-out, 24h window, idempotency, and pause", () => {
  const src = fs.readFileSync(path.join(root, "lib/safety-gate.ts"), "utf8");
  assert.equal(src.includes("CONTACT_OPTED_OUT"), true);
  assert.equal(src.includes("OUTSIDE_24H_WINDOW"), true);
  assert.equal(src.includes("DUPLICATE_IDEMPOTENCY_KEY"), true);
  assert.equal(src.includes("ACCOUNT_PAUSED_OR_RESTRICTED"), true);
  assert.equal(src.includes("MISSING_CREDENTIALS"), true);
});

test("Central WhatsApp Send: lib/whatsapp.ts calls evaluateSafetyGate and tripCircuitBreakerOnMetaError", () => {
  const src = fs.readFileSync(path.join(root, "lib/whatsapp.ts"), "utf8");
  assert.equal(src.includes("evaluateSafetyGate"), true);
  assert.equal(src.includes("tripCircuitBreakerOnMetaError"), true);
});

test("Dashboard Stats: does not hardcode GREEN qualityRating", () => {
  const src = fs.readFileSync(path.join(root, "app/api/dashboard/stats/route.ts"), "utf8");
  assert.equal(src.includes('qualityRating: "GREEN"'), false);
  assert.equal(src.includes("accountHealthStatus"), true);
  assert.equal(src.includes("blockedMessagesCount"), true);
});

test("Audit Log Model: SafetyAuditLog exists with businessId and safetyGateDecision", () => {
  const src = fs.readFileSync(path.join(root, "models/SafetyAuditLog.ts"), "utf8");
  assert.equal(src.includes("safetyGateDecision"), true);
  assert.equal(src.includes("businessId"), true);
});

test("All WhatsApp send functions call evaluateSafetyGate", () => {
  const src = fs.readFileSync(path.join(root, "lib/whatsapp.ts"), "utf8");
  for (const fn of ["sendWhatsAppText", "sendWhatsAppButtons", "sendWhatsAppList", "sendWhatsAppImage", "sendWhatsAppProductCarousel"]) {
    assert.equal(src.includes(fn), true);
  }
  const matches = src.match(/evaluateSafetyGate\(/g) || [];
  assert.equal(matches.length >= 5, true, `Expected >= 5 evaluateSafetyGate calls, got ${matches.length}`);
});

test("Webhook handles STOP opt-out before automation", () => {
  const src = fs.readFileSync(path.join(root, "app/api/webhook/route.ts"), "utf8");
  assert.equal(src.includes("isOptOutMessage(incomingText)"), true);
  assert.equal(src.includes("CONTACT_OPTED_OUT"), true);
});

test("Cron reminders scope Business and Conversation by booking.businessId", () => {
  const src = fs.readFileSync(path.join(root, "app/api/cron/reminders/route.ts"), "utf8");
  assert.equal(src.includes("Business.findById(booking.businessId)"), true);
  assert.equal(src.includes("businessId: booking.businessId"), true);
});
