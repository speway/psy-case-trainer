import { useMemo, useState, useEffect } from "react";
import { cases } from "../data/cases";
import { validatePack, enrich } from "./customCases";
const key = "psy-trainer-custom-cases-v1";
export default function useCustomCases() {
  const [custom, set] = useState([]);
  const [error, fail] = useState(false);
  useEffect(() => {
    function read() {
      try {
        const raw = localStorage.getItem(key);
        set(raw ? validatePack(JSON.parse(raw)) : []);
        fail(false);
      } catch {
        fail(true);
      }
    }
    read();
    function sync(e) {
      if (!e.key || e.key === key) read();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function replace(next) {
    if (error) throw Error("Хранилище недоступно или повреждено");
    const valid = next.length ? validatePack(next) : [];
    if (valid.length) localStorage.setItem(key, JSON.stringify(valid));
    else localStorage.removeItem(key);
    set(valid);
  }
  const bank = useMemo(() => [...cases, ...custom.map(enrich)], [custom]);
  return { bank, custom, replace, error };
}
