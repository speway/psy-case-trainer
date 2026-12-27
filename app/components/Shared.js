import { Indicator, Readout } from "./Motion";
import { useId } from "react";
import { amount, directions, directionOf, references } from "../lib/catalog";
import { benchmarks } from "../data/benchmarks";
import Icon from "./Icons";

export function Search({ value, onChange, label }) {
  return (
    <label className="search">
      <Icon name="search" size={21} />
      <input
        type="search"
        value={value}
        aria-label={label}
        placeholder={label}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Options({ label, options = directions, value, onChange }) {
  const group = useId();
  return (
    <div className="options" role="group" aria-label={label}>
      {Object.entries(options).map(([id, text]) => (
        <button key={id} aria-pressed={value === id} onClick={() => onChange(id)}>
          {value === id && <Indicator id={group} />}
          {text}
        </button>
      ))}
    </div>
  );
}
export function Listing({ count, total, reset }) {
  return (
    <>
      <p role="status" className="meta found">
        Найдено {count} из {total}
      </p>
      {!count && (
        <div className="empty">
          <h2>Совпадений нет</h2>
          <p>Попробуйте другой запрос или измените фильтры.</p>
          <button className="primary-button" onClick={reset}>
            <Icon name="restart" />
            Сбросить фильтры
          </button>
        </div>
      )}
    </>
  );
}
export function CaseLabel({ item }) {
  return (
    <div className={"case-label " + directionOf(item)}>
      <span>№ {item.index}</span>
      {item.category}
    </div>
  );
}
export function Tags({ item }) {
  return (
    <div className="tags">
      <span>
        <Icon name="chart" size={15} />
        {item.level}
      </span>
      <span>
        <Icon name="clock" size={15} />
        {item.time}
      </span>
      <span>
        <Icon name="list" size={15} />
        {amount(item.questions.length, "задание", "задания", "заданий")}
      </span>
    </div>
  );
}
export function Facts({ item }) {
  return (
    <div className="facts">
      <p>{item.facts[0]}</p>
      {item.quote && <blockquote>«{item.quote}»</blockquote>}
      {item.facts.slice(1).map((fact, i) => (
        <p key={i}>{fact}</p>
      ))}
    </div>
  );
}
export function SourceLinks({ item }) {
  const linked = item.sourceIds?.map((id) => references.find((s) => s.id === id)).filter(Boolean);
  if (!linked?.length) return null;
  return (
    <section className="reference-links">
      <h2>Источники кейса</h2>
      {linked.map((s) => (
        <a key={s.id} href={s.url} target="_blank" rel="noreferrer">
          <span>
            <b>
              {s.org} · {s.year} · {s.language}
            </b>
            {s.title}
          </span>
          <Icon name="external" />
        </a>
      ))}
    </section>
  );
}
export function Guidance({ item, compact = false }) {
  const bm = benchmarks[item.id];
  if (!bm) return null;
  const content = (
    <>
      <h3>
        <Icon name="compass" />
        Логика рассуждения
      </h3>
      <p>{bm.logic}</p>
      {!compact && (
        <>
          <h3>
            <Icon name="warning" />
            Чего избегать
          </h3>
          <p>{bm.avoid}</p>
        </>
      )}
      <h3>
        <Icon name="book" />
        Ключевые понятия
      </h3>
      <div className="tags">
        {bm.terms.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </>
  );
  return (
    <div className="guidance">
      {!compact && (
        <h3>
          <Icon name="target" />
          Что важно заметить
        </h3>
      )}
      <p>{bm.focus}</p>
      {compact ? (
        <details>
          <summary>Логика разбора и понятия</summary>
          {content}
        </details>
      ) : (
        content
      )}
    </div>
  );
}
export function Scores({ dimensions, averages = false }) {
  return (
    <div className="scores">
      {dimensions.map((d, i) => (
        <div key={i}>
          <div className="row">
            <span>{d.name}</span>
            <b>
              {averages ? (d.percent == null ? "—" : <><Readout value={d.percent} />%</>) : d.score + " / " + d.max}
            </b>
          </div>
          <progress aria-label={d.name} max="100" value={d.percent ?? 0} />
        </div>
      ))}
    </div>
  );
}
