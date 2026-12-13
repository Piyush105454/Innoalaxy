import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { recipes, rankFeedback } = await vite.ssrLoadModule(
  "/src/studio/recipes.ts",
);
const { defaultPlan, n8nFile, testPlan, economics, replyStats } =
  await vite.ssrLoadModule("/src/studio/engine.ts");

test("Research cites original comments, counts repeated lines once and exposes unclassified needs", () => {
  const report = rankFeedback(
    "Quote overdue\nQuote overdue\nWhatsApp follow-up\n\nWe close too early.",
  );
  assert.equal(report.total, 3);
  assert.equal(report.ranks[0].recipe.id, "leads");
  assert.deepEqual(report.ranks[0].evidence, [
    "Quote overdue",
    "WhatsApp follow-up",
  ]);
  assert.deepEqual(report.unmatched, ["We close too early."]);
});

test("Each sample takes the review path and equality stays routine", () => {
  assert.equal(new Set(recipes.map((r) => r.id)).size, recipes.length);
  for (const r of recipes) {
    const plan = defaultPlan(r);
    assert.equal(testPlan(r, plan).review, true, r.id);
    assert.equal(
      testPlan(r, { ...plan, value: r.threshold }).review,
      false,
      r.id,
    );
  }
});

test("n8n files match thresholds and have two connected branches with no external nodes", () => {
  for (const r of recipes) {
    const plan = { ...defaultPlan(r), threshold: 42, value: 7 };
    const file = JSON.parse(JSON.stringify(n8nFile(r, plan)));
    const names = new Set(file.nodes.map((n) => n.name));
    assert.equal(file.active, false);
    for (const node of file.nodes) {
      assert.ok(
        ["set", "if", "manualTrigger", "stickyNote"].includes(
          node.type.replace("n8n-nodes-base.", ""),
        ),
      );
      assert.equal(node.credentials, undefined);
    }
    for (const [from, edges] of Object.entries(file.connections)) {
      assert.ok(names.has(from));
      for (const { node } of edges.main.flat()) assert.ok(names.has(node));
    }
    const fields = file.nodes.find((n) => n.name === "Example record")
      .parameters.assignments.assignments;
    assert.equal(fields.find((f) => f.name === "threshold").value, 42);
    assert.equal(fields.find((f) => f.name === "value").value, 7);
    const condition = file.nodes.find((n) => n.name === "Needs review")
      .parameters.conditions.conditions[0];
    assert.equal(
      condition.operator.operation,
      r.direction === "above" ? "gt" : "lt",
    );
    assert.deepEqual(
      file.connections["Needs review"].main.flat().map((target) => target.node),
      ["Review queue", "Routine queue"],
    );
  }
});

test("Pilot estimate accounts for running costs and never promises a payback at break-even", () => {
  assert.equal(economics(200, 5, 450, 1500, 15000).payback, 2.5);
  assert.equal(economics(60, 1, 500, 500, 8000).payback, null);
  assert.equal(economics(0, 1, 500, 500, 8000).monthly, -500);
});

test("Lead comparison counts missed replies as late and uses only answered records for the median", () => {
  assert.deepEqual(replyStats("30\n0\nmissed\n31\n20", 30), {
    total: 5,
    timely: 3,
    missed: 1,
    median: 25,
    percent: 60,
  });
  assert.deepEqual(replyStats("missed, MISSED", 15), {
    total: 2,
    timely: 0,
    missed: 2,
    median: null,
    percent: 0,
  });
  assert.equal(replyStats("3,6,0", 0).median, 3);
  for (const data of [
    "10,,9",
    "-2",
    "unknown",
    "",
    Array(1001).fill("10").join(","),
  ])
    assert.equal(replyStats(data, 20), null);
  assert.equal(replyStats("30", NaN), null);
});
