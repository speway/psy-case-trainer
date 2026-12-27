import CaseMapCanvas from "./CaseMapCanvas";
import { Step } from "./Motion";
import { useEffect, useRef, useState } from "react";
import { Facts } from "./Shared";
import ExportActions from "./ExportActions";
import Icon from "./Icons";

const full = (text) => text.trim().length >= 40;

function Timer({ auto }) {
  const [seconds, setSeconds] = useState(1500);
  const [end, setEnd] = useState(() => (auto ? Date.now() + 1500000 : null));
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

export default function PracticeView({ boards, item, initial, saveDraft, submit, notify, storageError }) {
  const [answers, setAnswers] = useState(() => initial?.answers ?? item.questions.map(() => ""));
  const [step, setStep] = useState(initial?.currentStep ?? 0);
  const [blindMode, blind] = useState(initial?.blindMode ?? false);
  const [triageTags, tag] = useState(initial?.triageTags ?? []);
  const [edited, setEdited] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const media = matchMedia("(min-width:1024px)");
    function sync() {
      setWide(media.matches);
    }
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const focusNext = useRef(false);
  const question = item.questions[step];
  const done = answers.filter(full).length;
  const last = step === answers.length - 1;
  const hasText = answers.some((a) => a.trim());
  const missing = answers.flatMap((a, i) => (full(a) ? [] : [i]));

  function persist(values, currentStep, patch = {}) {
    const draft = values.some((a) => a.trim())
      ? { blindMode, triageTags, ...patch, answers: values, currentStep, savedAt: Date.now() }
      : null;
    saveDraft(item.id, draft);
    setEdited(true);
  }

  function move(i) {
    if (i !== step) {
      focusNext.current = true;
      setStep(i);
      if (hasText) persist(answers, i);
    }
    window.scrollTo(0, 0);
  }

  const exportsBlock = <ExportActions item={item} answers={answers} notify={notify} />;
  return (
    <div className="practice">
      <aside className="sidebar">
        <div className="side-title">
          <span className="sector-eyebrow">Кейс {item.index}</span>
          <h2>{item.title}</h2>
        </div>
        <details open={wide}>
          <summary>{wide ? "Досье кейса" : "Вводные кейса"}</summary>
          {item.warning && <p className="warning">{item.warning}</p>}
          <Facts item={item} />
        </details>
        {exportsBlock}
      </aside>
      <div className="workspace">
        <CaseMapCanvas {...{item,answers,boards}} />
        <div className="row completion">
          <label>
            <input
              type="checkbox"
              checked={blindMode}
              onChange={(e) => {
                blind(e.target.checked);
                if (hasText) persist(answers, step, { blindMode: e.target.checked });
              }}
            />{" "}
            Режим слепого экзамена
          </label>
          <b>
            Заполнено {done} из {answers.length}
          </b>
          <Timer key={String(blindMode)} auto={blindMode} />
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

        <Step id={step}>
          <div className="row">
            <span className="kicker">
              Шаг {step + 1} из {answers.length}
            </span>
            <span className="tag">{question.max} б.</span>
          </div>
          <h1 ref={(node) => {
            if (node && focusNext.current) {
              focusNext.current = false;
              node.focus({ preventScroll: true });
            }
          }} tabIndex={-1}>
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
            placeholder={blindMode ? undefined : question.placeholder}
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
          {!blindMode && (
            <details key={step} className="hint">
              <summary>Подсказка</summary>
              <p>{question.hint || question.checklist?.join(" · ")}</p>
            </details>
          )}
          {last && (
            <section className="stack">
              <b>Триаж красных флагов · по желанию</b>
              <div className="actions">
                {["Риск", "Конфиденциальность", "Границы роли"].map((t) => (
                  <label key={t}>
                    <input
                      type="checkbox"
                      checked={triageTags.includes(t)}
                      onChange={(e) => {
                        const next = e.target.checked
                          ? [...triageTags, t]
                          : triageTags.filter((x) => x !== t);
                        tag(next);
                        if (hasText) persist(answers, step, { triageTags: next });
                      }}
                    />
                    {t}
                  </label>
                ))}
              </div>
            </section>
          )}
        </Step>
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
              onClick={() => (last ? submit(answers, { blindMode, triageTags }) : move(step + 1))}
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
