import { benchmarks } from "../data/benchmarks.js";
import { priorities } from "./customCases.js";

// Editorial keys for the teaching scenarios. Warnings alone do not imply a crisis.
function priority(c) {
  if (c.priority) return c.priority;
  if (["001", "003", "005", "010"].includes(c.index)) return priorities[0];
  return /этик/i.test(c.category) || ["004", "011", "032"].includes(c.index)
    ? priorities[1]
    : priorities[2];
}
function shuffle(values) {
  const copy = values.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const reference = (c) => benchmarks[c.id] ?? c;
export function drills(bank) {
  return bank.flatMap((item) => {
    const { focus, avoid, logic, terms } = reference(item);
    const others = [
      ...new Set(bank.filter((c) => c !== item).map((c) => reference(c).focus)),
    ].filter((f) => f !== focus);
    const choices = shuffle([focus, ...shuffle(others).slice(0, 3)]);
    const errors = item.custom
      ? ["Предлагаю такой подход. " + avoid]
      : avoid
          .split(/;\s*|, не | и не /i)
          .map((s) => s.replace(/^не /i, "").replace(/[.,]$/, ""))
          .filter(Boolean);
    const second = errors[1] || "Принять первое объяснение без проверки остальных фактов";
    const base = {
      item,
      focus,
      avoid,
      logic: logic || item.facts[0],
      terms: terms || item.competencies,
    };
    return [
      { ...base, mode: "triage", priority: priority(item), choices },
      ...[focus, logic || item.questions[0].checklist?.[0] || focus].map((correct, i) => ({
        ...base,
        mode: "trap",
        correct,
        choices: shuffle([
          correct,
          ...[
            ...new Set([
              errors[0],
              errors[i + 1] || second,
              "Сразу принять решение за клиента",
              "Ограничиться первой гипотезой",
            ]),
          ]
            .filter((v) => v !== correct)
            .slice(0, 2),
        ]),
      })),
    ];
  });
}
export function today(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}
export function complete(stats, day = today()) {
  const same = day === stats.day;
  return {
    day,
    count: (stats.count || 0) + 1,
    daily: same ? stats.daily + 1 : 1,
    streak: same ? stats.streak : day === stats.day + 1 ? stats.streak + 1 : 1,
  };
}
