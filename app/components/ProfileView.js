import { useStrokeEntrance } from "./Motion";
import { useState } from "react";
import { Scores } from "./Shared";
import Icon from "./Icons";

import { directionOf, directions } from "../lib/catalog";
const axes = [
  "Понимание ситуации",
  "Формулировка запроса",
  "Безопасность и риск",
  "Этика и границы",
  "Маршрутизация и план",
];
function axis(name) {
  if (/безопас|риск|триаж|кризис|качество оценки|полнота оценки|первичная оценка/i.test(name))
    return 2;
  if (/этик|границ|контакт|согласие|ролей|конфиденц|научн/i.test(name)) return 3;
  if (/план|маршрут|интервенц|линия поддержки/i.test(name)) return 4;
  if (/запрос|системн|интервью|история|дифференц/i.test(name)) return 1;
  return /понимание|анализ|мышление|данными|диагностика|распознавание/i.test(name) ? 0 : -1;
}
function averages(attempts) {
  const totals = axes.map((name) => ({ name, score: 0, max: 0 }));
  for (const entry of attempts) {
    if (String(entry.caseId).startsWith("custom-")) continue;
    for (const d of entry.dimensions) {
      const t = totals[axis(d?.name)];
      if (t && Number.isFinite(d.score) && Number.isFinite(d.max) && d.max > 0) {
        t.score += d.score;
        t.max += d.max;
      }
    }
  }
  return totals.map((d) => ({ ...d, percent: d.max ? Math.round((100 * d.score) / d.max) : null }));
}
function Radar({ dimensions }) {
  const ref = useStrokeEntrance("polygon, line", dimensions.map((d) => d.percent).join());
  function point(i, r) {
    const a = (i * 2 * Math.PI) / 5;
    return [150 + Math.sin(a) * r, 140 - Math.cos(a) * r];
  }
  const ring = (r) => dimensions.map((_, i) => point(i, r)).join(" ");
  return (
    <svg ref={ref}
      viewBox="0 0 300 280"
      role="img"
      aria-label="Пять компетенций. Значения в списке ниже"
      width="100%"
    >
      {[25, 50, 75, 100].map((r) => (
        <polygon key={r} points={ring(r)} stroke="currentColor" opacity=".32" fill="none" />
      ))}
      {dimensions.map((d, i) => {
        const [x, y] = point(i, 100);
        const [tx, ty] = point(i, 120);
        return (
          <g key={d.name}>
            <line x1="150" y1="140" x2={x} y2={y} stroke="currentColor" opacity=".4" />
            <text x={tx} y={ty} textAnchor="middle" fill="currentColor">
              {i + 1}
            </text>
          </g>
        );
      })}
      <polygon
        points={dimensions.map((d, i) => point(i, d.percent ?? 0)).join(" ")}
        fill="var(--green)"
        fillOpacity=".4"
        stroke="var(--green)"
        strokeWidth="2"
      />
    </svg>
  );
}
export default function ProfileView({ cases, openCase, attempts, go, clear, notify }) {
  const [confirm, setConfirm] = useState(false);
  const [limit, setLimit] = useState(30);
  const dimensions = averages(attempts);
  const weakest = dimensions.filter((d) => d.max).sort((a, b) => a.percent - b.percent)[0];
  const passed = new Set(attempts.filter((a) => a.passed).map((a) => a.caseId));
  const candidates = cases.filter(
    (c) => !c.custom && c.questions.some((q) => axis(q.dimension) === dimensions.indexOf(weakest)),
  );
  const next = weakest && (candidates.find((c) => !passed.has(c.id)) || candidates[0]);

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
            {cases.filter((c) => passed.has(c.id)).length} / {cases.length}
          </b>
        </div>
      </div>
      <div className="entries tracks">
        {["clin", "org"].map((id) => {
          const group = cases.filter((c) => directionOf(c) === id);
          return (
            <section key={id} className="panel">
              <b>{directions[id]} психология</b>
              <p>
                Пройдено {group.filter((c) => passed.has(c.id)).length} из {group.length}
              </p>
            </section>
          );
        })}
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
            const report =
              cases.some((c) => c.id === a.caseId) && Array.isArray(a.answers) && a.criticalFlags;
            return (
              <div className="attempt row" key={a.id + "-" + i}>
                <div>
                  <span className="note">
                    {a.date} {a.blindMode && "· Экзамен"} ·{" "}
                    {String(a.caseId).startsWith("custom-")
                      ? "Полнота текста"
                      : a.passed
                        ? "Пройден"
                        : "Доработать"}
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
          <Radar dimensions={dimensions} />
          <small>По встроенным кейсам. Прочерк означает, что оценок пока нет.</small>
          <Scores
            averages
            dimensions={dimensions.map((d, i) => ({ ...d, name: i + 1 + ". " + d.name }))}
          />
          {next && (
            <button className="link" onClick={() => openCase(next)}>
              Подобрать кейс под слабую ось →
            </button>
          )}
          {weakest ? (
            <>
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
