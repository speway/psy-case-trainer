import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cases } from "../app/data/cases.js";
import { benchmarks } from "../app/data/benchmarks.js";
import { evaluate } from "../app/lib/evaluator.js";
import { validatePack, tracks, enrich } from "../app/lib/customCases.js";
import { drills, complete } from "../app/lib/warmup.js";

test("all reports match 7d74a16 except runtime id and date", () => {
  assert.equal(cases.length, 37);
  // Snapshot generated using the original evaluator for blank, facts and model responses.
  const reports = cases.flatMap((c) =>
    ["", c.facts.join(" "), c.model?.map((m) => m.body).join(" ") || c.summary].map((s) => {
      const { id, date, ...r } = evaluate(
        c,
        c.questions.map(() => s),
      );
      assert.ok(id && date);
      assert.equal(r.passed, r.score >= 65 && !r.criticalFlags.length);
      return r;
    }),
  );
  assert.equal(
    createHash("sha256").update(JSON.stringify(reports)).digest("hex"),
    "5d4ba50745dbe4cf55246a3bd76c1898f19671692b3d5f26f1c9697a562e903b",
  );
});
const q = {
  short: "A",
  title: "B",
  dimension: "C",
  prompt: "D",
  checklist: ["one", "two", "three"],
};
const sample = {
  id: "custom-test",
  title: "Title",
  direction: tracks[0],
  category: "Topic",
  level: "1",
  time: "20",
  summary: "Summary",
  facts: ["First", "Second"],
  questions: [q, q, q],
  focus: "Focus",
  avoid: "Trap",
};
test("checklist round-trip, weighted completeness, empty answers and no regex", () => {
  const [item] = validatePack([sample]);
  assert.deepEqual(validatePack(JSON.parse(JSON.stringify([item]))), [item]);
  assert.deepEqual(
    item.questions.map((q) => q.max),
    [34, 33, 33],
  );
  assert.equal(evaluate(item, []).score, 0);
  // Each question is rounded independently, just like the built-in evaluator.
  assert.equal(
    evaluate(
      item,
      item.questions.map(() => "a".repeat(100)),
    ).score,
    27 + 26 + 26,
  );
  assert.equal(
    evaluate(
      item,
      item.questions.map(() => "a".repeat(70) + ". " + "b".repeat(40)),
    ).score,
    100,
  );
});
test("invalid packs are rejected before import", () => {
  for (const input of [
    null,
    {},
    [],
    [null],
    [sample, sample],
    ...[
      { title: "x".repeat(161) },
      { id: "case-001" },
      { facts: [1, 2] },
      { quote: "<script>" },
      { questions: [q] },
      { questions: [q, { ...q, max: 90 }] },
      { questions: [q, { ...q, signals: [] }] },
      { questions: [q, { ...q, checklist: ["x", "y", "<img>"] }] },
      { direction: "unknown" },
      { warning: null },
    ].map((p) => [{ ...sample, ...p }]),
  ])
    assert.throws(() => validatePack(input));
});
test("three complete exercises per case including imports", () => {
  assert.equal(Object.keys(benchmarks).length, 37);
  const bank = [...cases, enrich(validatePack([sample])[0], 0)];
  const deck = drills(bank);
  assert.equal(deck.length, 114);
  for (const d of deck) {
    const triage = d.mode === "triage";
    assert.equal(new Set(d.choices).size, triage ? 4 : 3);
    assert.ok(d.choices.includes(triage ? d.focus : d.correct));
    for (const v of [
      d.item.summary,
      d.focus,
      d.logic,
      d.avoid,
      ...d.choices,
      ...d.terms,
      triage ? d.priority : d.correct,
    ])
      assert.ok(typeof v === "string" && v.trim());
  }
});
test("local calendar counts and streak resets", () => {
  const twice = complete(complete({}, 10), 10);
  assert.deepEqual(twice, { day: 10, count: 2, daily: 2, streak: 1 });
  assert.equal(complete(twice, 11).streak, 2);
  assert.equal(complete(twice, 12).streak, 1);
});
