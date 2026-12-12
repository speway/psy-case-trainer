import { useEffect, useRef, useState } from "react";
import { kartaSteps } from "../lib/method";
import { Facts } from "./Shared";
import ExportActions from "./ExportActions";
import Icon from "./Icons";

const full = (text) => text.trim().length >= 40;

function Timer() {
  const [seconds, setSeconds] = useState(1500);
  const [end, setEnd] = useState(null);
  useEffect(() => {
    if (!end) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(remaining);
      if (!remaining) setEnd(null);
    }, 500);
    return () => clearInterval(interval);
  }, [end]);
  const time = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <div className="timer">
      <span role="timer" className={seconds < 300 ? "red" : ""}>
        <Icon name="clock" size={16} />
        {time}
      </span>
      <button onClick={() => setEnd(end ? null : Date.now() + seconds * 1000)} disabled={!seconds}>
        {end ? "Пауза" : "Старт"}
      </button>
      <button
        aria-label="Сбросить таймер на 25 минут"
        onClick={() => {
          setEnd(null);
          setSeconds(1500);
        }}
      >
        <Icon name="restart" size={16} />
      </button>
    </div>
  );
}

export default function PracticeView({ item, initial, saveDraft, submit, notify, storageError }) {
  const [answers, setAnswers] = useState(() => initial?.answers ?? item.questions.map(() => ""));
  const [step, setStep] = useState(initial?.currentStep ?? 0);
  const [panel, setPanel] = useState(null);
  const [edited, setEdited] = useState(false);
  const controls = useRef(null);
  const heading = useRef(null);
  const question = item.questions[step];
  const done = answers.filter(full).length;
  const last = step === answers.length - 1;
  const hasText = answers.some((a) => a.trim());
  const missing = answers.flatMap((a, i) => (full(a) ? [] : [i]));

  function persist(values, currentStep) {
    const draft = values.some((a) => a.trim())
      ? { answers: values, currentStep, savedAt: Date.now() }
      : null;
    saveDraft(item.id, draft);
    setEdited(true);
  }

  useEffect(() => {
    if (!panel) return;
    function escape(e) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        controls.current.querySelector('[aria-expanded="true"]')?.focus();
        setPanel(null);
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [panel]);

  function move(i) {
    if (i !== step) {
      setStep(i);
      if (hasText) persist(answers, i);
    }
    heading.current.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  const exportsBlock = <ExportActions item={item} answers={answers} notify={notify} />;
  return (
    <div className="practice">
      <aside className="sidebar">
        <div className="side-title">
          <span className="meta">Кейс {item.index}</span>
          <h2>{item.title}</h2>
        </div>
        <div className="row completion">
          <b>
            Заполнено {done} из {answers.length}
          </b>
          <Timer />
        </div>
        <progress max={answers.length} value={done} aria-label="Заполнено заданий" />
        <ol className="steps" aria-label="Задания">
          {item.questions.map((q, i) => (
            <li key={i}>
              <button
                aria-current={i === step ? "step" : undefined}
                className={full(answers[i]) ? "done" : ""}
                onClick={() => move(i)}
                aria-label={`Задание ${i + 1}. ${q.short}. ${full(answers[i]) ? "Заполнено" : answers[i].trim() ? "Начато" : "Пусто"}`}
              >
                <span>{i + 1}</span>
                <b>{q.short}</b>
                {full(answers[i]) && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ol>
        <div className="tools" ref={controls}>
          <button
            type="button"
            className="context-panel-header"
            aria-expanded={panel === "facts"}
            aria-controls="context"
            onClick={() => setPanel(panel === "facts" ? null : "facts")}
          >
            <Icon name="book" />
            Факты кейса
          </button>
          <button
            type="button"
            aria-expanded={panel === "method"}
            aria-controls="context"
            onClick={() => setPanel(panel === "method" ? null : "method")}
          >
            <Icon name="compass" />
            КАРТА
          </button>
        </div>
        <div
          id="context"
          hidden={!panel}
          className="context"
          tabIndex={0}
          role="region"
          aria-label={panel === "facts" ? "Факты кейса" : "Метод КАРТА"}
        >
          {panel === "facts" && <Facts item={item} />}
          {panel === "method" &&
            kartaSteps.map((s) => (
              <p key={s.title}>
                <b>{s.title}</b>
                {s.text}
              </p>
            ))}
        </div>
        {exportsBlock}
      </aside>
      <div className="workspace">
        <div className="row">
          <span className="kicker">
            Задание {step + 1} из {answers.length}
          </span>
          <span className="tag">{question.max} б.</span>
        </div>
        <h1 ref={heading} tabIndex={-1}>
          {question.title.endsWith("…") ? question.dimension : question.title}
        </h1>
        <p className="prompt">{question.prompt}</p>
        <div className="row answer-label">
          <label htmlFor="answer">Ваш ответ</label>
          <span className="note">{answers[step].length} симв.</span>
        </div>
        <textarea
          key={step}
          id="answer"
          value={answers[step]}
          rows={8}
          placeholder={question.placeholder}
          aria-describedby="answer-note"
          onChange={(e) => {
            const next = answers.slice();
            next[step] = e.target.value;
            setAnswers(next);
            persist(next, step);
          }}
        />
        <div id="answer-note" className="row note">
          <span>От 40 символов — шаг заполнен</span>
          {hasText && !storageError && (edited || initial?.savedAt) && (
            <span className="saved">
              <Icon name="check" size={16} />
              Черновик сохранён
            </span>
          )}
        </div>
        <div className="hint">
          <b>Методический фокус</b>
          <p>{question.hint}</p>
        </div>
        <div className="question-actions">
          {last && !!missing.length && (
            <div className="unfinished" role="status">
              <span>
                <Icon name="warning" size={16} /> Менее 40 симв.
              </span>
              {missing.map((i) => (
                <button
                  key={i}
                  aria-label={"Задание " + (i + 1)}
                  onClick={() => (i === step ? document.getElementById("answer").focus() : move(i))}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
          <div className="row">
            <button className="secondary-button" disabled={!step} onClick={() => move(step - 1)}>
              <Icon name="back" />
              Назад
            </button>
            <button
              className="primary-button"
              onClick={() => (last ? submit(answers) : move(step + 1))}
            >
              {last ? "Проверить кейс" : "Далее"}
              <Icon name={last ? "check" : "arrow"} />
            </button>
          </div>
        </div>
        {exportsBlock}
      </div>
    </div>
  );
}
