import { Step } from "./Motion";
import { useState } from "react";
import { tracks, priorities, limit, validatePack, validateCase } from "../lib/customCases";
import { Facts } from "./Shared";
import Icon from "./Icons";
const blank = () => ({ short: "", title: "", prompt: "", dimension: "", checklist: "" });
const fresh = () => ({
  title: "",
  direction: tracks[0],
  priority: priorities[2],
  level: "Базовый",
  time: "20 мин",
  category: "",
  facts: "",
  warning: "",
  quote: "",
  summary: "",
  focus: "",
  avoid: "",
  questions: [blank(), blank()],
});
const lines = (s) =>
  s
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
function download(custom) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(custom)], { type: "application/json" }));
  a.download = "seminar.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function StudioView({ custom, replace, openCase, bank }) {
  const [data, set] = useState(fresh);
  const [preview, show] = useState(null);
  const [step, move] = useState(0);
  const [message, tell] = useState("");
  const update = (patch) => set({ ...data, ...patch });
  function field(k, label, kind, i) {
    const value = (i === undefined ? data : data.questions[i])[k];
    const props = {
      value,
      required: !["quote", "warning"].includes(k),
      onChange: (e) => {
        const patch = { [k]: e.target.value };
        if (i === undefined) update(patch);
        else
          update({ questions: data.questions.map((q, j) => (j === i ? { ...q, ...patch } : q)) });
      },
    };
    return (
      <label>
        {label}
        {Array.isArray(kind) ? (
          <span className="select-wrap">
            <select {...props}>
              {kind.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <Icon name="down" size={18} />
          </span>
        ) : kind ? (
          <textarea {...props} rows={3} />
        ) : (
          <input {...props} />
        )}
      </label>
    );
  }
  function persist(next) {
    try {
      replace(next);
      tell("Сохранено в этом браузере");
      return true;
    } catch (e) {
      tell(e.message);
      return false;
    }
  }
  async function load(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > limit) throw Error("Размер файла до 1 МБ");
      const imported = validatePack(JSON.parse(await file.text()));
      persist([...custom, ...imported]);
    } catch (err) {
      tell(err instanceof SyntaxError ? "Некорректный JSON" : err.message);
    }
  }
  function next(e) {
    e.preventDefault();
    tell("");
    if (step === 0) return move(1);
    if (step === 1) {
      try {
        show(
          validateCase({
            ...data,
            id: "custom-" + crypto.randomUUID(),
            facts: lines(data.facts),
            questions: data.questions.map((q) => ({ ...q, checklist: lines(q.checklist) })),
          }),
        );
        move(2);
      } catch (e) {
        tell(e.message);
        return;
      }
    } else {
      if (!persist([...custom, preview])) return;
      set(fresh());
      move(0);
    }
    window.scrollTo(0, 0);
  }
  return (
    <div className="desk stack">
      <div><span className="sector-eyebrow">Авторская практика</span><h1>Конструктор кейсов</h1></div>
      <p>
        Используйте вымышленные данные. Кейсы хранятся только в этом браузере. Для обмена скачайте
        пакет без ответов.
      </p>
      <section className="panel stack">
        <h2>Свои кейсы · {custom.length}</h2>
        <div className="actions">
          <label className="file-import secondary-button">
            <span>Импорт пакета .json</span>
            <input type="file" accept=".json" className="sr-only" onChange={load} />
          </label>
        </div>
        {custom.map((c) => (
          <div className="row" key={c.id}>
            <button className="link" onClick={() => openCase(bank.find((x) => x.id === c.id))}>
              {c.title}
            </button>
            <button className="link red" onClick={() => persist(custom.filter((x) => x !== c))}>
              Удалить
            </button>
          </div>
        ))}
        {!!custom.length && (
          <div className="actions">
            <button className="secondary-button" onClick={() => download(custom)}>
              Скачать пакет .json
            </button>
            <button
              className="link red"
              onClick={() =>
                confirm(
                  "Удалить все свои кейсы? Для просмотра отчётов понадобится исходный пакет.",
                ) && persist([])
              }
            >
              Удалить все
            </button>
          </div>
        )}
      </section>
      <form className="panel stack" onSubmit={next}>
        <Step id={step} className="stack">
          <span className="kicker">Шаг {step + 1} из 3</span>
          {step === 0 ? (
            <>
              <h2>Досье</h2>
              {field("title", "Название")}
              {field("direction", "Направление", tracks)}
              {field("category", "Тема")}
              {field("level", "Уровень")}
              {field("time", "Время")}
              {field("priority", "Срочность для разминки", priorities)}
              {field("summary", "Краткая ситуация", true)}
              {field("facts", "Факты · 2–5 строк", true)}
              {field("quote", "Цитата (необязательно)")}
              {field("warning", "Предупреждение (необязательно)")}
            </>
          ) : step === 1 ? (
            <>
              <h2>Вопросы и критерии</h2>
              {data.questions.map((q, i) => (
                <section className="stack" key={i}>
                  <h3>Шаг {i + 1}</h3>
                  {field("short", "Короткое название", false, i)}
                  {field("title", "Вопрос", false, i)}
                  {field("prompt", "Задание", true, i)}
                  {field("dimension", "Компетенция", false, i)}
                  {field("checklist", "Критерии · 3–5 строк", true, i)}
                </section>
              ))}
              <div className="actions">
                {data.questions.length < 4 && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => update({ questions: [...data.questions, blank()] })}
                  >
                    Добавить вопрос
                  </button>
                )}
                {data.questions.length > 2 && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => update({ questions: data.questions.slice(0, -1) })}
                  >
                    Удалить последний
                  </button>
                )}
              </div>
              {field("focus", "Первый фокус", true)}
              {field("avoid", "Ловушка · одно ошибочное действие в утвердительной форме", true)}
            </>
          ) : (
            <>
              <h2>{preview.title}</h2>
              <p>{preview.summary}</p>
              {preview.warning && <p className="warning">{preview.warning}</p>}
              <Facts item={preview} />
              {preview.questions.map((q, i) => (
                <section key={i}>
                  <h3>
                    {q.title} · {q.max} б.
                  </h3>
                  <p>{q.prompt}</p>
                  <ul>
                    {q.checklist.map((x, j) => (
                      <li key={j}>{x}</li>
                    ))}
                  </ul>
                </section>
              ))}
              <p>Фокус · {preview.focus}</p>
              <p>Ловушка · {preview.avoid}</p>
            </>
          )}
          <div className="actions">
            {step > 0 && (
              <button
                type="button"
                className="link"
                onClick={() => {
                  move(step - 1);
                  tell("");
                }}
              >
                Назад
              </button>
            )}
            <button type="submit" className="primary-button">
              {["Далее", "Предпросмотр", "Сохранить кейс"][step]}
            </button>
          </div>
        </Step>
      </form>
      {message && (
        <p className="studio-status" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
