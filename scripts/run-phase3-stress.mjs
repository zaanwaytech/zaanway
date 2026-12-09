import assert from "node:assert/strict";

function evaluateBranches(branches, variables) {
  for (const b of branches) {
    const matched = b.conditions.every((c) => String(variables[c.variable] ?? "") === String(c.value));
    if (matched) return b.nextStepId;
  }
  return undefined;
}

// 1. 100 branches
const t1 = performance.now();
const b100 = Array.from({ length: 100 }, (_, i) => ({
  id: `b_${i}`,
  conditions: [{ variable: "k", value: `v_${i}` }],
  nextStepId: `step_${i}`
}));
assert.equal(evaluateBranches(b100, { k: "v_99" }), "step_99");
const ms100 = (performance.now() - t1).toFixed(3);

// 2. 500 logical steps lookup
const t2 = performance.now();
const steps500 = Array.from({ length: 500 }, (_, i) => ({ id: `step_${i}`, messageText: `Step ${i}` }));
const map500 = new Map(steps500.map((s) => [s.id, s]));
assert.equal(map500.get("step_499")?.id, "step_499");
const ms500 = (performance.now() - t2).toFixed(3);

// 3. 1,000 logical steps lookup
const t3 = performance.now();
const steps1000 = Array.from({ length: 1000 }, (_, i) => ({ id: `step_${i}`, messageText: `Step ${i}` }));
const map1000 = new Map(steps1000.map((s) => [s.id, s]));
assert.equal(map1000.get("step_999")?.id, "step_999");
const ms1000 = (performance.now() - t3).toFixed(3);

// 4. 1,000-item dynamic collection filter + pagination
const t4 = performance.now();
const col1000 = Array.from({ length: 1000 }, (_, i) => ({
  id: `item_${i}`,
  category: i % 2 === 0 ? "7v7" : "5v5",
  title: `Slot ${i}`
}));
const filtered = col1000.filter((x) => x.category === "7v7").slice(0, 10);
assert.equal(filtered.length, 10);
const msCol = (performance.now() - t4).toFixed(3);

// 5. 50 concurrent customer sessions
const t5 = performance.now();
const sessions = new Map();
for (let i = 0; i < 50; i++) {
  sessions.set(`bizA:+9190000000${i}`, { step: `step_${i % 10}`, vars: { customer: `User${i}` } });
}
assert.equal(sessions.size, 50);
const msConc = (performance.now() - t5).toFixed(3);

const memMb = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
console.log(JSON.stringify({ ms100, ms500, ms1000, msCol, msConc, heapUsedMb: memMb }));
