import { cases } from "../data/cases";
import { sources } from "../data/sources";
import { orgCount, clinCount, caseCount, amount } from "../lib/catalog";
import Icon from "./Icons";
import Frontispiece, { DirectionArt } from "./Frontispiece";

const tracks = [
  [
    "org",
    "Организационная психология",
    orgCount,
    "Управление изменениями, выгорание, культура команды и оценка лидеров.",
  ],
  [
    "clin",
    "Клиническое консультирование",
    clinCount,
    "Кризисная помощь, оценка рисков, этика и границы консультирования.",
  ],
];

export default function HomeView({ go, showDirection, openCase, resume, progress, drafts }) {
  const latest = cases
    .filter((c) => drafts[c.id])
    .sort((a, b) => (drafts[b.id].savedAt || 0) - (drafts[a.id].savedAt || 0))[0];
  const next =
    cases.find((c) => !progress.best.has(c.id)) ?? cases.find((c) => !progress.passed.has(c.id));
  const ongoing = latest || progress.best.size > 0;
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="kicker">Практикум решения кейсов</p>
          <h1>
            Тренажёр для <em>психологов</em>
          </h1>
          <p className="lead">
            Разбирайте ситуации из практики, формулируйте гипотезы и сравнивайте свои решения с
            экспертным разбором.
          </p>
          <div className="actions">
            <button className="primary-button" onClick={() => showDirection("all")}>
              Выбрать кейс <Icon name="arrow" />
            </button>
            <button className="link" onClick={() => go("guide")}>
              <Icon name="book" />С чего начать
            </button>
          </div>
        </div>
        <Frontispiece />
      </section>
      {ongoing && (
        <section className="continue row">
          <div>
            <p className="meta">
              {latest
                ? "Последний черновик"
                : "Пройдено " + progress.passed.size + " из " + cases.length}
            </p>
            <h2>
              {latest?.title ?? (next ? "Следующий кейс — " + next.title : "Все кейсы пройдены")}
            </h2>
          </div>
          <button
            className="primary-button"
            onClick={() => (latest ? resume(latest) : next ? openCase(next) : go("profile"))}
          >
            {latest ? "Продолжить черновик" : next ? "Открыть кейс" : "Открыть профиль"}{" "}
            <Icon name="arrow" />
          </button>
        </section>
      )}
      <section className="tracks">
        <div className="row">
          <h2>Направления практики</h2>
          <button className="link" onClick={() => showDirection("all")}>
            Все кейсы <span className="badge">{cases.length}</span>
            <Icon name="arrow" />
          </button>
        </div>
        <div className="section-hub">
          {tracks.map(([id, title, count, desc]) => (
            <button key={id} className={"track " + id} onClick={() => showDirection(id)}>
              <span className="row">
                <span className="tag">{caseCount(count)}</span>
                <Icon name="external" size={24} />
              </span>
              <span className="track-body">
                <span>
                  <b>{title}</b>
                  <span>{desc}</span>
                </span>
                <DirectionArt org={id === "org"} />
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="home-links" aria-label="Учебные материалы">
        <button onClick={() => go("guide")}>
          <Icon name="compass" size={28} />
          <span>
            <b>Метод КАРТА</b>Пять шагов для разбора ситуации
          </span>
          <Icon name="arrow" />
        </button>
        <button onClick={() => go("sources")}>
          <Icon name="book" size={28} />
          <span>
            <b>Источники и стандарты</b>
            {amount(sources.length, "документ", "документа", "документов")} в реестре
          </span>
          <Icon name="arrow" />
        </button>
      </section>
    </>
  );
}
