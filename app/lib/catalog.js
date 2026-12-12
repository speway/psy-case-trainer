import { cases } from "../data/cases";
import { sources } from "../data/sources";

export const directions = { all: "Все", org: "Организационная", clin: "Клиническая" };
export const defaultFilters = { direction: "all", category: "", query: "", status: "all" };

export function directionOf(item) {
  return item.direction.includes("Организационн") ? "org" : "clin";
}
export const orgCount = cases.filter((c) => directionOf(c) === "org").length;
export const clinCount = cases.length - orgCount;

export function amount(n, one, few, many) {
  const last = n % 10;
  const noun =
    n % 100 >= 11 && n % 100 <= 14 ? many : last === 1 ? one : last >= 2 && last <= 4 ? few : many;
  return n + " " + noun;
}
export const caseCount = (n) => amount(n, "кейс", "кейса", "кейсов");

const normalize = (value) => value.toLowerCase().replaceAll("ё", "е");
export function matches(query, ...fields) {
  const text = normalize(fields.flat().join(" "));
  return normalize(query.trim())
    .split(/\s+/)
    .every((word) => text.includes(word));
}

// The original English-language references predate the language field.
export const references = sources.map((s) => ({
  ...s,
  org: s.org ?? s.organization,
  focus: s.focus ?? s.note,
  language: s.language ?? "EN",
}));

export function summarize(attempts) {
  const passed = new Set();
  const best = new Map();
  for (const entry of attempts) {
    if (entry.passed) passed.add(entry.caseId);
    best.set(entry.caseId, Math.max(best.get(entry.caseId) ?? 0, entry.score));
  }
  return { passed, best };
}
