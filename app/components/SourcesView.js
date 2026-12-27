import { useState } from "react";
import { references, matches } from "../lib/catalog";
import { Options, Search, Listing } from "./Shared";
import Icon from "./Icons";

export default function SourcesView() {
  const [language, setLanguage] = useState("all");
  const [query, setQuery] = useState("");
  const list = references.filter(
    (s) =>
      (language === "all" || s.language === language) &&
      matches(query, s.org, s.year, s.title, s.focus, s.kind),
  );
  return (
    <>
      <div className="page-heading">
        <div><span className="sector-eyebrow">Библиография</span><h1>Реестр источников</h1></div>
        <p>Руководства, стандарты и публикации, на которые опираются учебные кейсы.</p>
      </div>
      <div className="row filters">
        <Search value={query} onChange={setQuery} label="Название, год или тема" />
        <Options
          label="Язык"
          options={{ all: "Все", RU: "RU", EN: "EN" }}
          value={language}
          onChange={setLanguage}
        />
      </div>
      <Listing
        count={list.length}
        total={references.length}
        reset={() => {
          setQuery("");
          setLanguage("all");
        }}
      />
      {list.map((s) => (
        <article className="source" key={s.id}>
          <div>
            <span className="tag">{s.language}</span>
            <b>{s.org}</b>
            <span className="note">{s.year}</span>
          </div>
          <div>
            <h2>
              <a href={s.url} target="_blank" rel="noreferrer" lang={s.language.toLowerCase()}>
                {s.title}
                <Icon name="external" size={21} />
              </a>
            </h2>
            <p>{s.focus}</p>
          </div>
        </article>
      ))}
    </>
  );
}
