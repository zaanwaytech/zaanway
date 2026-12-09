import assert from "node:assert/strict";
import { interpolateVariables, validateInput, evaluateBranches } from "../lib/flow-engine";

// 1. Variable interpolation
assert.equal(
  interpolateVariables("Hello {{customer.name}}, your booking {{booking.ref}} is confirmed!", {
    "customer.name": "Ali",
    "booking.ref": "BK-1234"
  }),
  "Hello Ali, your booking BK-1234 is confirmed!"
);

// 2. Input validation
assert.equal(validateInput("", { required: true }).valid, false);
assert.equal(validateInput("abc", { type: "number" }).valid, false);
assert.equal(validateInput("42", { type: "number" }).valid, true);
assert.equal(validateInput("bad-email", { type: "email" }).valid, false);
assert.equal(validateInput("user@example.com", { type: "email" }).valid, true);
assert.equal(validateInput("+919876543210", { type: "phone" }).valid, true);

// 3. Conditional branching (AND / OR)
const branches = [
  {
    id: "b1",
    logic: "AND" as const,
    conditions: [
      { variable: "selection.pitch", operator: "eq" as const, value: "7v7" },
      { variable: "order.total", operator: "gt" as const, value: "1000" }
    ],
    nextStepId: "step_7v7_vip"
  },
  {
    id: "b2",
    logic: "OR" as const,
    conditions: [
      { variable: "selection.pitch", operator: "eq" as const, value: "5v5" },
      { variable: "customer.vip", operator: "exists" as const, value: "" }
    ],
    nextStepId: "step_5v5"
  }
];

assert.equal(
  evaluateBranches(branches, { "selection.pitch": "7v7", "order.total": 1500 }),
  "step_7v7_vip"
);
assert.equal(
  evaluateBranches(branches, { "selection.pitch": "5v5", "order.total": 500 }),
  "step_5v5"
);
assert.equal(
  evaluateBranches(branches, { "selection.pitch": "11v11" }),
  undefined
);

console.log("ALL_FLOW_ENGINE_TESTS_PASSED");
