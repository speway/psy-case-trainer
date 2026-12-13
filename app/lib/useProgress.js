import { useEffect, useState } from "react";
import { cases } from "../data/cases";

const historyKey = "psy-trainer-attempts-v2";
const legacyKey = "psy-trainer-attempts";
const draftKey = (id) => "psy-trainer-draft-" + id;

function parse(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function readAttempts() {
  const stored = parse(historyKey) ?? parse(legacyKey);
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((e) => Number.isFinite(e?.score))
    .map((e, i) => ({
      ...e,
      id: e.id ?? "legacy-" + i,
      caseId: e.caseId ?? cases[0].id,
      caseTitle: e.caseTitle ?? cases.find((c) => c.id === e.caseId)?.title ?? cases[0].title,
      passed: !!e.passed,
      date: e.date ?? "Ранее",
      dimensions: Array.isArray(e.dimensions) ? e.dimensions : [],
    }));
}

export function validAnswers(item, answers) {
  return (
    Array.isArray(answers) &&
    answers.length === item.questions.length &&
    answers.every((a) => typeof a === "string")
  );
}

function readDrafts(bank) {
  const result = {};
  for (const item of bank) {
    const draft = parse(draftKey(item.id));
    if (!validAnswers(item, draft?.answers)) continue;
    const step = Number.isInteger(draft.currentStep) ? draft.currentStep : 0;
    result[item.id] = {
      ...draft,
      currentStep: Math.max(0, Math.min(step, item.questions.length - 1)),
    };
  }
  return result;
}

export default function useProgress(bank = cases) {
  const [attempts, setAttempts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [storageError, setStorageError] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function sync() {
      try {
        setAttempts(readAttempts());
        setDrafts(readDrafts(bank));
      } catch {
        setStorageError(true);
      }
      setReady(true);
    }
    sync();
    function onStorage(event) {
      if (!event.key || event.key.startsWith("psy-trainer-")) sync();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [bank]);

  function saveDraft(id, draft) {
    setDrafts((prev) => {
      const next = { ...prev };
      if (draft) next[id] = draft;
      else delete next[id];
      return next;
    });
    try {
      if (draft) localStorage.setItem(draftKey(id), JSON.stringify(draft));
      else localStorage.removeItem(draftKey(id));
    } catch {
      setStorageError(true);
    }
  }
  function record(entry) {
    const next = [entry, ...attempts];
    setAttempts(next);
    try {
      localStorage.setItem(historyKey, JSON.stringify(next));
      saveDraft(entry.caseId, null);
    } catch {
      setStorageError(true);
    }
  }
  function clear() {
    try {
      localStorage.removeItem(legacyKey);
      localStorage.removeItem(historyKey);
      setAttempts([]);
      return true;
    } catch {
      setStorageError(true);
      return false;
    }
  }
  function annotate(id, patch) {
    const next = attempts.map((a) => (a.id === id ? { ...a, ...patch } : a));
    setAttempts(next);
    try {
      localStorage.setItem(historyKey, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  }
  return { annotate, attempts, drafts, saveDraft, record, clear, storageError, ready };
}
