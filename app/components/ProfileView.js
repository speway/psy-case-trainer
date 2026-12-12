import { useState } from "react";
import { cases } from "../data/cases";
import { Scores } from "./Shared";
import Icon from "./Icons";

function averages(attempts) {
  const map = new Map();
  for (const attempt of attempts) {
    for (const d of attempt.dimensions) {
      if (!d?.name || !Number.isFinite(d.score) || !d.max) continue;
      const total = map.get(d.name) ?? { score: 0, max: 0 };
      map.set(d.name, { score: total.score + d.score, max: total.max + d.max });
    }
  }
  return Array.from(map, ([name, d]) => ({
    name,
    percent: Math.round((100 * d.score) / d.max),
  })).sort((a, b) => b.percent - a.percent);
}

export default function ProfileView({ attempts, solved, go, clear, notify }) {
  const [confirm, setConfirm] = useState(false);
  const [limit, setLimit] = useState(30);
  const dimensions = averages(attempts);
  const weakest = dimensions.at(-1);
  return (
    <>
      <div className="page-heading">
        <h1>Профиль компетенций</h1>
        <p>
          История попыток хранится в этом браузере. Сравнивайте результаты и выбирайте навыки для
          следующей тренировки.
        </p>
      </div>
      <div className="stats">
        <div>
          Попыток<b>{attempts.length}</b>
        </div>
        <div>
          Лучший балл
          <b>{attempts.length ? attempts.reduce((best, a) => Math.max(best, a.score), 0) : "—"}</b>
        </div>
        <div>
          Пройдено
          <b>
            {solved} / {cases.length}
          </b>
        </div>
      </div>
      <div className="columns">
        <section className="history">
          <div className="row">
            <h2>История попыток</h2>
            {!!attempts.length && !confirm && (
              <button className="link red" onClick={() => setConfirm(true)}>
                Очистить
              </button>
            )}
          </div>
          {confirm && (
            <div className="warning">
              <div>
                <b>Удалить всю историю попыток?</b>
                <p>Восстановить отчёты будет невозможно. Черновики сохранятся.</p>
                <div className="actions">
                  <button className="secondary-button" autoFocus onClick={() => setConfirm(false)}>
                    Отмена
                  </button>
                  <button
                    className="link red"
                    onClick={() => {
                      setConfirm(false);
                      notify(clear() ? "История очищена" : "Не удалось удалить историю");
                    }}
                  >
                    Подтвердить удаление
                  </button>
                </div>
              </div>
            </div>
          )}
          {attempts.slice(0, limit).map((a, i) => {
            const report = Array.isArray(a.answers) && a.criticalFlags;
            return (
              <div className="attempt row" key={a.id + "-" + i}>
                <div>
                  <span className="note">
                    {a.date} · {a.passed ? "Пройден" : "Доработать"}
                  </span>
                  {report ? (
                    <button
                      className="link"
                      onClick={() => go("result", { caseId: a.caseId, attemptId: a.id })}
                    >
                      {a.caseTitle}
                      <Icon name="arrow" />
                    </button>
                  ) : (
                    <b>{a.caseTitle}</b>
                  )}
                </div>
                <strong>{a.score} / 100</strong>
              </div>
            );
          })}
          {attempts.length > limit && (
            <button className="link" onClick={() => setLimit(limit + 30)}>
              Показать ещё
            </button>
          )}
          {!attempts.length && (
            <div className="empty">
              <p>Здесь появятся результаты после первой проверки.</p>
              <button className="primary-button" onClick={() => go("catalog")}>
                Выбрать кейс <Icon name="arrow" />
              </button>
            </div>
          )}
        </section>
        <aside className="competency-card dark">
          <h2>Средние результаты</h2>
          {weakest ? (
            <>
              <Scores averages dimensions={dimensions} />
              <p>
                Зона роста — {weakest.name.toLowerCase()} ({weakest.percent}%).
              </p>
            </>
          ) : (
            <p>Здесь появится ваш результат по каждой компетенции.</p>
          )}
          <button className="link" onClick={() => go("catalog")}>
            Перейти к практике <Icon name="arrow" />
          </button>
        </aside>
      </div>
    </>
  );
}
