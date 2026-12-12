"use client";

import { useEffect, useMemo, useState } from "react";
import { cases } from "./data/cases";
import { defaultFilters, summarize } from "./lib/catalog";
import { evaluate } from "./lib/evaluator";
import useProgress, { validAnswers } from "./lib/useProgress";
import useRoute from "./lib/useRoute";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomeView from "./components/HomeView";
import CatalogView from "./components/CatalogView";
import CaseIntroView from "./components/CaseIntroView";
import PracticeView from "./components/PracticeView";
import ResultView from "./components/ResultView";
import ProfileView from "./components/ProfileView";
import KnowledgeView from "./components/KnowledgeView";
import SourcesView from "./components/SourcesView";
import GuideView from "./components/GuideView";

export default function Page() {
  const [route, go] = useRoute();
  const { tab, caseId, attemptId } = route;
  const { attempts, drafts, record, saveDraft, clear, ready, storageError } = useProgress();
  const progress = useMemo(() => summarize(attempts), [attempts]);
  const [filters, setFilters] = useState(defaultFilters);
  const [toast, notify] = useState("");
  useEffect(() => {
    if (!toast) return;
    const handle = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(handle);
  }, [toast]);

  const report = attempts.find(
    (a) =>
      (attemptId == null || a.id === attemptId) &&
      (!caseId || a.caseId === caseId) &&
      a.answers &&
      a.criticalFlags &&
      a.strengths &&
      a.gaps,
  );
  const item =
    cases.find((c) => c.id === (caseId ?? (tab === "result" ? report?.caseId : null))) ?? cases[0];
  const draft = drafts[item.id];
  const result = validAnswers(item, report?.answers) ? report : null;

  function openCase(c) {
    go("case", { caseId: c.id });
  }
  function showDirection(direction) {
    setFilters(direction === "all" ? defaultFilters : { ...defaultFilters, direction });
    go("catalog");
  }
  function start(c, resume = true) {
    go("practice", { caseId: c.id, startedAt: Date.now(), fresh: !resume });
  }
  function submit(answers) {
    const entry = evaluate(item, answers);
    record(entry);
    go("result", { caseId: item.id, attemptId: entry.id });
  }
  function initialWork() {
    if (draft && (!route.fresh || draft.savedAt >= route.startedAt)) return draft;
    if (result && (attemptId != null || result.id >= route.startedAt)) {
      return { answers: result.answers, currentStep: 0 };
    }
    return null;
  }
  function revise() {
    go("practice", { caseId: item.id, attemptId: result.id, startedAt: Date.now(), fresh: true });
  }

  return (
    <>
      <Header
        tab={tab}
        solved={progress.passed.size}
        showAll={() => showDirection("all")}
        go={(target) => (target === "case" ? openCase(item) : go(target))}
      />
      <main className="wrap" tabIndex={-1}>
        {storageError && (
          <p role="alert" className="warning">
            Не удалось сохранить или загрузить прогресс в браузере. Скачайте ответы перед выходом.
          </p>
        )}
        {tab === "home" && (
          <HomeView {...{ go, showDirection, openCase, progress, drafts }} resume={start} />
        )}
        {tab === "catalog" && (
          <CatalogView {...{ filters, setFilters, progress, drafts, openCase, go }} />
        )}
        {tab === "case" && <CaseIntroView {...{ item, draft, start, go }} />}
        {tab === "practice" && ready && (
          <PracticeView
            key={item.id}
            initial={initialWork()}
            {...{ item, saveDraft, submit, notify, storageError }}
          />
        )}
        {tab === "result" && <ResultView {...{ item, result, revise, openCase, go, notify }} />}
        {tab === "profile" && (
          <ProfileView {...{ attempts, go, clear, notify }} solved={progress.passed.size} />
        )}
        {tab === "guide" && <GuideView navigateTo={go} />}
        {tab === "knowledge" && <KnowledgeView {...{ openCase, go }} />}
        {tab === "sources" && <SourcesView />}
      </main>
      {tab !== "practice" && <Footer {...{ go, showDirection }} />}
      <div role="status" className="toast">
        {toast}
      </div>
    </>
  );
}
