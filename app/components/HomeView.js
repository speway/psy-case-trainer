import Frontispiece from "./Frontispiece";
const entries = [
  [
    "07 мин · новинка",
    "Живая первая сессия",
    "Ветвящийся диалог с клиентом или заказчиком: следите за альянсом, безопасностью и границами на каждом ходу.",
    "dialogue",
    "Начать диалог",
  ],
  [
    "03 мин",
    "Быстрая разминка",
    "За 30 секунд выберите первый фокус или найдите две ловушки в короткой ситуации.",
    "warmup",
    "Начать разминку",
  ],
  [
    "20 мин",
    "Полный разбор кейса",
    "Решайте по одному вопросу за раз. Досье всегда рядом, а ответы сохраняются автоматически.",
    "catalog",
    "Выбрать кейс",
  ],
  [
    "Инструменты",
    "Скрининг и SOAP-заметка",
    "Калькулятор PHQ-9, GAD-7, PSS-4 с проверкой риска и конструктор анонимизированного протокола сессии.",
    "toolbox",
    "Открыть инструменты",
  ],
  [
    "Справочник",
    "База ловушек и конструктор",
    "Повторите ориентиры супервизора или соберите свой кейс для семинара.",
    "knowledge",
    "База ловушек",
  ],
];
export default function HomeView({ cases, drafts, resume, go, showDirection }) {
  const latest = cases
    .filter((c) => drafts[c.id])
    .sort((a, b) => drafts[b.id].savedAt - drafts[a.id].savedAt)[0];
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="sector-eyebrow">Практикум по психологии · {cases.length} кейсов</span>
          <h1>
            Разбор кейсов <em>в своём темпе</em>
          </h1>
          <p className="lead">Сколько времени у вас есть сегодня?</p>
          {latest && (
            <button className="panel resume" onClick={() => resume(latest)}>
              Продолжить · Шаг {drafts[latest.id].currentStep + 1} →<br />
              {latest.title}
            </button>
          )}
        </div>
        <Frontispiece />
      </section>
      <section className="entries">
        {entries.map(([time, title, body, target, label]) => (
          <article className="panel stack" key={target}>
            <span className="kicker">{time}</span>
            <h2>{title}</h2>
            <p>{body}</p>
            <div className="actions">
              <button
                className="link"
                onClick={() => (target === "catalog" ? showDirection("all") : go(target))}
              >
                {label} →
              </button>
              {target === "knowledge" && (
                <button className="link" onClick={() => go("studio")}>
                  Конструктор →
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
