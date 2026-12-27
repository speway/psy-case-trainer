import { useEffect, useState } from "react";

const tabs = [
  "home",
  "dialogue",
  "toolbox",
  "studio",
  "warmup",
  "catalog",
  "case",
  "practice",
  "result",
  "profile",
  "guide",
  "knowledge",
  "sources",
];

export default function useRoute() {
  const [route, setRoute] = useState({ tab: "home" });
  useEffect(() => {
    function sync() {
      const [hash, id] = location.hash.slice(1).split("/");
      const tab = tabs.includes(hash) ? hash : "home";
      const saved = history.state?.trainer;
      setRoute((previous) => {
        if (saved?.tab === tab && (!id || id === String(saved.caseId))) return saved;
        if (id && ["case", "practice", "result"].includes(tab)) return { tab, caseId: id };
        // A manually edited hash has no history payload.
        if (["case", "practice", "result"].includes(tab)) return { tab, caseId: previous.caseId };
        return { tab };
      });
    }
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (route.tab !== "home" || location.hash)
      document.querySelector("main")?.focus({ preventScroll: true });
  }, [route]);

  function go(tab, state = {}) {
    const next = { tab, ...state };
    history.pushState({ trainer: next }, "", "#" + tab + (state.caseId ? "/" + state.caseId : ""));
    setRoute(next);
  }

  return [route, go];
}
