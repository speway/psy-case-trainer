import { defaultFilters, directionOf, directions, matches } from "../lib/catalog";
import { Search, Options, Listing, Tags, CaseLabel } from "./Shared";
import Icon from "./Icons";

const statuses = { all: "Все", new: "Новые", draft: "С черновиком", passed: "Пройдены" };

export default function CatalogView({
  cases,
  filters,
  setFilters,
  progress,
  drafts,
  openCase,
  go,
}) {
  const { query, category, direction, status } = filters;
  const update = (patch) => setFilters({ ...filters, ...patch });
  const pool = cases.filter((c) => direction === "all" || directionOf(c) === direction);
  const categories = [...new Set(pool.map((c) => c.category))];
  const list = pool.filter((c) => {
    if (filters.source && !c.custom && filters.source === "custom") return false;
    if (filters.source === "builtin" && c.custom) return false;
    if (category && c.category !== category) return false;
    if (status === "new" && (progress.best.has(c.id) || drafts[c.id])) return false;
    if (status === "draft" && !drafts[c.id]) return false;
    if (status === "passed" && !progress.passed.has(c.id)) return false;
    return matches(query, c.title, c.summary, c.category, c.index, c.competencies, c.direction);
  });
  const reset = () => setFilters(defaultFilters);

  return (
    <>
      <div className="page-heading row">
        <div><span className="sector-eyebrow">Учебная практика</span><h1>Каталог кейсов</h1></div>
        <button className="link" onClick={() => go("guide")}>
          <Icon name="book" />
          Как работать с кейсом
        </button>
      </div>
      <div className="filters">
        <div className="row">
          <label className="topic">
            <select
              aria-label="Источник"
              value={filters.source || ""}
              onChange={(e) => update({ source: e.target.value })}
            >
              <option value="">Все источники</option>
              <option value="builtin">Встроенные</option>
              <option value="custom">Свои</option>
            </select>
            <Icon name="down" />
          </label>
          <Search
            value={query}
            onChange={(query) => update({ query })}
            label="Название, номер или навык"
          />
          <label className="topic">
            <select
              aria-label="Тема"
              value={category}
              onChange={(e) => update({ category: e.target.value })}
            >
              <option value="">Все темы</option>
              {categories.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <Icon name="down" />
          </label>
        </div>
        <div className="row">
          <Options
            label="Направление"
            value={direction}
            onChange={(direction) => update({ direction, category: "" })}
          />
          <Options
            label="Статус"
            options={statuses}
            value={status}
            onChange={(status) => update({ status })}
          />
        </div>
      </div>
      <div className="row listing">
        <Listing count={list.length} total={cases.length} reset={reset} />
        {!!list.length &&
          (filters.source || query || category || direction !== "all" || status !== "all") && (
            <button className="link" onClick={reset}>
              Сбросить фильтры <Icon name="close" size={16} />
            </button>
          )}
      </div>
      <div className="cards">
        {list.map((c) => {
          const best = progress.best.get(c.id);
          const draft = drafts[c.id];
          return (
            <article key={c.id} className="case-card panel">
              <CaseLabel item={c} />
              <p className="direction">{directions[directionOf(c)]} психология</p>
              <h2>{c.title}</h2>
              <p>{c.summary}</p>
              <Tags item={c} />
              <div className="row card-foot">
                <div className="status">
                  {draft && (
                    <span>
                      <Icon name="edit" size={15} />
                      Черновик
                    </span>
                  )}
                  {best !== undefined ? (
                    <span>
                      {c.custom
                        ? "Полнота"
                        : progress.passed.has(c.id)
                          ? "Пройден"
                          : "Лучшая попытка"}{" "}
                      · {best}/100
                    </span>
                  ) : (
                    !draft && "Новый"
                  )}
                </div>
                <button
                  className="link"
                  aria-label={"Открыть кейс " + c.index + " " + c.title}
                  onClick={() => openCase(c)}
                >
                  Открыть <Icon name="arrow" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
