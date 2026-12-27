"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { cases } from "./data/cases";
import { defaultFilters, summarize } from "./lib/catalog";
import { evaluate } from "./lib/evaluator";
import useProgress, { validAnswers } from "./lib/useProgress";
import useRoute from "./lib/useRoute";
import useCustomCases from "./lib/useCustomCases";
import StudioView from "./components/StudioView";
import WarmupView from "./components/WarmupView";
import SessionSimulator from "./components/SessionSimulator";
import ClinicalToolbox from "./components/ClinicalToolbox";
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
  const [boards] = useState(() => new Map());
  const [route, go] = useRoute();
  const { tab, caseId, attemptId } = route;
  const studio = useCustomCases();
  const bank = studio.bank;
  const { annotate, attempts, drafts, record, saveDraft, clear, ready, storageError } =
    useProgress(bank);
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
    bank.find((c) => c.id === (caseId ?? (tab === "result" ? report?.caseId : null))) ?? cases[0];
  const draft = drafts[item.id];
  const missingCase = caseId && item.id !== caseId && ["practice", "case", "result"].includes(tab);
  const result = report?.caseId === item.id && validAnswers(item, report?.answers) ? report : null;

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
  function submit(answers, options) {
    const entry = evaluate(item, answers);
    record({ ...entry, ...options });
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
    <MotionConfig reducedMotion="user">
      <Header
        tab={tab}
        solved={progress.passed.size}
        showAll={() => showDirection("all")}
        go={(target) => (target === "case" ? openCase(item) : go(target))}
      />
      <main id="main-content" className="wrap" tabIndex={-1}>
        {storageError && (
          <p role="alert" className="warning">
            Не удалось сохранить или загрузить прогресс в браузере. Скачайте ответы перед выходом.
          </p>
        )}
        {studio.error && <p role="alert">Не удалось прочитать свои кейсы.</p>}
        {tab === "dialogue" && <SessionSimulator notify={notify} />}
        {tab === "toolbox" && <ClinicalToolbox notify={notify} />}
        {tab === "studio" && <StudioView {...studio} openCase={openCase} />}
        {tab === "warmup" && <WarmupView bank={bank} openCase={openCase} />}
        {tab === "home" && (
          <HomeView
            cases={bank}
            {...{ go, showDirection, openCase, progress, drafts }}
            resume={start}
          />
        )}
        {tab === "catalog" && (
          <CatalogView cases={bank} {...{ filters, setFilters, progress, drafts, openCase, go }} />
        )}
        {missingCase && ready && (
          <p>Кейс недоступен. Проверьте адрес или импортируйте пакет в конструкторе.</p>
        )}
        {!missingCase && tab === "case" && <CaseIntroView {...{ item, draft, start, go }} />}
        {!missingCase && tab === "practice" && ready && (
          <PracticeView boards={boards}
            key={item.id}
            initial={initialWork()}
            {...{ item, saveDraft, submit, notify, storageError }}
          />
        )}
        {!missingCase && tab === "result" && (
          <ResultView boards={boards}
            cases={bank}
            annotate={annotate}
            {...{ item, result, revise, openCase, go, notify }}
          />
        )}
        {tab === "profile" && (
          <ProfileView cases={bank} openCase={openCase} {...{ attempts, go, clear, notify }} />
        )}
        {tab === "guide" && <GuideView navigateTo={go} />}
        {tab === "knowledge" && <KnowledgeView {...{ openCase, go }} />}
        {tab === "sources" && <SourcesView />}
      </main>
      {tab !== "practice" && <Footer {...{ go, showDirection }} />}
      <div role="status" className="toast">
        {toast}
      </div>
    </MotionConfig>
  );
}
