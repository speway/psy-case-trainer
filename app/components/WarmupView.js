import { Step } from "./Motion";
import { useMemo, useState, useEffect } from "react";
import { complete, drills, today } from "../lib/warmup";
import { priorities } from "../lib/customCases";
import { Options } from "./Shared";
const key = "psy-trainer-warmup-v1";
function Countdown({ duration }) {
  const [seconds, tick] = useState(duration);
  useEffect(() => {
    const end = Date.now() + duration * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      tick(left);
      if (!left) clearInterval(id);
    }, 300);
    return () => clearInterval(id);
  }, [duration]);
  return (
    <span className="tag" role="timer">
      {seconds ? seconds + " с" : "Можно закончить без спешки"}
    </span>
  );
}
function Card({ card, openCase, advance, save }) {
  const [choice, pick] = useState([]);
  const [priority, rate] = useState("");
  const { item, mode, correct, choices, focus, logic, avoid, terms } = card;
  const triage = mode === "triage";
  const done = triage ? !!priority && choice.length === 1 : choice.length === 2;
  const right = triage
    ? priority === card.priority && choice.includes(focus)
    : !choice.includes(correct);
  function select(next, p) {
    if (done) return;
    pick(next);
    rate(p);
    if (triage ? p && next.length === 1 : next.length === 2) save();
  }
  function buttons(values, urgency = false) {
    return values.map((v, i) => (
      <button
        key={i}
        className="choice"
        disabled={done}
        aria-pressed={urgency ? priority === v : choice.includes(v)}
        onClick={() =>
          urgency
            ? select(choice, v)
            : select(
                triage ? [v] : choice.includes(v) ? choice.filter((a) => a !== v) : [...choice, v],
                priority,
              )
        }
      >
        {done && (
          <strong>
            {(urgency ? v === card.priority : triage ? v === focus : v !== correct) ? "✓ " : ""}
          </strong>
        )}
        {v}
      </button>
    ));
  }
  return (
    <article className="panel stack">
      <div className="row">
        <span className="kicker">{item.category}</span>
        {!done && <Countdown duration={triage ? 30 : 20} />}
      </div>
      <h2>{item.title}</h2>
      <p>{item.summary}</p>
      <i>«{item.quote || item.facts[0]}»</i>
      {triage && (
        <>
          <h3>Уровень срочности</h3>
          {buttons(priorities, true)}
        </>
      )}
      <h3>{triage ? "Главный первый фокус" : "Какие два действия могут навредить?"}</h3>
      {buttons(choices)}
      {done && (
        <section className="feedback stack" role="status">
          <h2>{right ? "Верно" : "Сверьте решение"}</h2>
          {triage && <b>{card.priority}</b>}
          <p>{focus}</p>
          <p>{logic}</p>
          {item.warning && <p>{item.warning}</p>}
          {item.criticalRules?.length > 0 && (
            <small>Критические условия · {item.criticalRules.length}</small>
          )}
          <p>
            <b>Ловушка · </b>
            {avoid}
          </p>
          <small>{terms.join(" · ")}</small>
          <div className="actions">
            <button className="primary-button" onClick={advance}>
              Следующая карточка
            </button>
            <button className="link" onClick={() => openCase(item)}>
              Перейти к полному разбору этого кейса →
            </button>
          </div>
        </section>
      )}
    </article>
  );
}
export default function WarmupView({ bank, openCase }) {
  const [mode, setMode] = useState("triage");
  const [index, setIndex] = useState(() => today() % bank.length);
  const [stats, setStats] = useState({});
  const [error, fail] = useState(false);
  useEffect(() => {
    try {
      setStats(JSON.parse(localStorage.getItem(key)) || {});
    } catch {
      fail(true);
    }
  }, []);
  function save() {
    const next = complete(stats);
    setStats(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      fail(true);
    }
  }
  const deck = useMemo(() => {
    const all = drills(bank).filter((d) => d.mode === mode);
    return mode === "trap"
      ? [...all.filter((_, i) => i % 2 === 0), ...all.filter((_, i) => i % 2)]
      : all;
  }, [bank, mode]);
  const card = deck[index % deck.length];
  return (
    <div className="desk stack">
      <div><span className="sector-eyebrow">Подготовка к разбору</span><h1>Быстрая разминка</h1></div>
      <p>
        Сегодня · {stats.day === today() ? stats.daily : 0} карточек　 Серия ·{" "}
        {stats.day >= today() - 1 ? stats.streak : 0} дн.　 Всего · {stats.count || 0}
      </p>
      {error && <p role="alert">Статистика недоступна</p>}
      <Options
        label="Упражнение"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setIndex(today() % bank.length);
        }}
        options={{ triage: "Триаж за 30 секунд", trap: "Поймай главную ловушку" }}
      />
      <label>
        Ситуация{" "}
        <select
          value={(index % deck.length) % bank.length}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {bank.map((c, i) => (
            <option key={c.id} value={i}>
              {c.title}
            </option>
          ))}
        </select>
      </label>
      <Step id={mode + index + card.item.id}>
        <Card
          card={card}
          openCase={openCase}
          save={save}
          advance={() => {
            setIndex(index + 1);
            window.scrollTo(0, 0);
          }}
        />
      </Step>
    </div>
  );
}
