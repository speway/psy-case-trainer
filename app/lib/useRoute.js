import { useEffect, useState } from "react";

const tabs = [
  "home",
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
      const hash = location.hash.slice(1);
      const tab = tabs.includes(hash) ? hash : "home";
      const saved = history.state?.trainer;
      setRoute((previous) => {
        if (saved?.tab === tab) return saved;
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
    history.pushState({ trainer: next }, "", "#" + tab);
    setRoute(next);
  }

  return [route, go];
}
