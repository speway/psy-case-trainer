import { useState } from "react";
import { cases } from "../data/cases";
import { benchmarks } from "../data/benchmarks";
import { directionOf, matches } from "../lib/catalog";
import { Guidance, CaseLabel, Options, Search, Listing } from "./Shared";
import Icon from "./Icons";

export default function KnowledgeView({ openCase, go }) {
  const key = "psy-trainer-recall-v1";
  const [recall, setRecall] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || {};
    } catch {
      return {};
    }
  });
  const [only, filter] = useState(false);
  const [error, fail] = useState(false);
  const [direction, setDirection] = useState("all");
  const [query, setQuery] = useState("");
  const list = cases.filter((c) => {
    const b = benchmarks[c.id];
    return (
      b &&
      (!only || recall[c.id] === "repeat") &&
      (direction === "all" || directionOf(c) === direction) &&
      matches(query, c.index, c.title, c.category, b.focus, b.terms, b.logic, b.avoid)
    );
  });
  return (
    <>
      <div className="page-heading row">
        <div><span className="sector-eyebrow">Справочные материалы</span><h1>База знаний</h1></div>
        <button className="link" onClick={() => go("sources")}>
          Реестр источников
          <Icon name="arrow" />
        </button>
      </div>
      <div className="row filters">
        <Search value={query} onChange={setQuery} label="Поиск по теме или понятию" />
        <Options label="Направление" value={direction} onChange={setDirection} />
      </div>
      <label>
        <input type="checkbox" checked={only} onChange={(e) => filter(e.target.checked)} /> Только
        на повторение
      </label>
      {error && <p role="alert">Не удалось сохранить отметку</p>}
      <Listing
        count={list.length}
        total={cases.length}
        reset={() => {
          filter(false);
          setQuery("");
          setDirection("all");
        }}
      />
      <div className="knowledge">
        {list.map((c) => (
          <article className="panel" key={c.id}>
            <CaseLabel item={c} />
            <h2>{c.title}</h2>
            <p>
              <b>Ловушка · </b>
              {benchmarks[c.id].avoid}
            </p>
            <Options
              label="Повторение"
              options={{ known: "Запомнил", repeat: "Повторить" }}
              value={recall[c.id]}
              onChange={(v) => {
                const next = { ...recall, [c.id]: v };
                setRecall(next);
                try {
                  localStorage.setItem(key, JSON.stringify(next));
                } catch {
                  fail(true);
                }
              }}
            />
            <Guidance item={c} compact />
            <button className="link" onClick={() => openCase(c)}>
              Перейти к кейсу
              <Icon name="arrow" />
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
