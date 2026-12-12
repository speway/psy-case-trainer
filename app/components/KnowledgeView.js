import { useState } from "react";
import { cases } from "../data/cases";
import { benchmarks } from "../data/benchmarks";
import { directionOf, matches } from "../lib/catalog";
import { Guidance, CaseLabel, Options, Search, Listing } from "./Shared";
import Icon from "./Icons";

export default function KnowledgeView({ openCase, go }) {
  const [direction, setDirection] = useState("all");
  const [query, setQuery] = useState("");
  const list = cases.filter((c) => {
    const b = benchmarks[c.id];
    return (
      b &&
      (direction === "all" || directionOf(c) === direction) &&
      matches(query, c.index, c.title, c.category, b.focus, b.terms, b.logic, b.avoid)
    );
  });
  return (
    <>
      <div className="page-heading row">
        <h1>База знаний</h1>
        <button className="link" onClick={() => go("sources")}>
          Реестр источников
          <Icon name="arrow" />
        </button>
      </div>
      <div className="row filters">
        <Search value={query} onChange={setQuery} label="Поиск по теме или понятию" />
        <Options label="Направление" value={direction} onChange={setDirection} />
      </div>
      <Listing
        count={list.length}
        total={cases.length}
        reset={() => {
          setQuery("");
          setDirection("all");
        }}
      />
      <div className="knowledge">
        {list.map((c) => (
          <article className="panel" key={c.id}>
            <CaseLabel item={c} />
            <h2>{c.title}</h2>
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
