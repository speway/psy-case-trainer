"use client";

import { useState } from "react";

const PHQ9_ITEMS = [
  "Сниженный интерес или удовольствие от привычных дел",
  "Подавленное настроение, чувство тоски или безнадёжности",
  "Трудности с засыпанием, прерывистый сон или чрезмерная сонливость",
  "Усталость или ощущение нехватки сил",
  "Сниженный аппетит или переедание",
  "Негативные мысли о себе (чувство неудачи, разочарование в себе)",
  "Трудности с концентрацией внимания (чтение, учёба, работа)",
  "Заторможенность движений и речи либо, наоборот, суетливость и беспокойство",
  "Мысли о том, что лучше было бы умереть, или мысли о причинении себе вреда",
];

const GAD7_ITEMS = [
  "Ощущение нервозности, тревоги или внутреннего напряжения",
  "Невозможность остановить или контролировать беспокойство",
  "Чрезмерное переживание по разным поводам",
  "Трудности с расслаблением",
  "Сильное внутреннее беспокойство, при котором трудно усидеть на месте",
  "Лёгкая раздражительность или вспыльчивость",
  "Предчувствие, что может случиться что-то плохое",
];

const PSS4_ITEMS = [
  { text: "Как часто за последний месяц вы чувствовали, что не контролируете важные события в своей жизни?", reverse: false },
  { text: "Как часто вы чувствовали уверенность в своей способности справляться с личными трудностями?", reverse: true },
  { text: "Как часто вы чувствовали, что события складываются в вашу пользу?", reverse: true },
  { text: "Как часто вам казалось, что трудности накапливаются так быстро, что с ними не справиться?", reverse: false },
];

const FREQ_0_3 = ["0 · Совсем нет", "1 · Несколько дней", "2 · Более половины дней", "3 · Почти каждый день"];
const FREQ_0_4 = ["0 · Никогда", "1 · Почти никогда", "2 · Иногда", "3 · Довольно часто", "4 · Очень часто"];

function interpretPHQ9(score) {
  if (score <= 4) return { band: "Минимальные проявления (0–4)", tone: "ok", action: "Динамическое наблюдение, поддерживающая беседа." };
  if (score <= 9) return { band: "Лёгкий уровень (5–9)", tone: "mild", action: "Уточнить длительность симптомов, психообразование, наблюдение в динамике." };
  if (score <= 14) return { band: "Умеренный уровень (10–14)", tone: "warn", action: "Показана структурированная психотерапия и обсуждение очной консультации врача." };
  if (score <= 19) return { band: "Умеренно выраженный уровень (15–19)", tone: "high", action: "Рекомендовать совместное ведение с врачом-психиатром/психотерапевтом и регулярный мониторинг." };
  return { band: "Выраженный уровень (20–27)", tone: "high", action: "Приоритетная оценка безопасности и маршрутизация к врачу-психиатру." };
}

function interpretGAD7(score) {
  if (score <= 4) return { band: "Минимальная тревога (0–4)", tone: "ok", action: "Проявления в пределах ситуативной нормы." };
  if (score <= 9) return { band: "Лёгкая тревога (5–9)", tone: "mild", action: "Оценить триггеры, режим сна и копинг-стратегии." };
  if (score <= 14) return { band: "Умеренная тревога (10–14)", tone: "warn", action: "Провести клиническое интервью, рассмотреть КПТ-протокол и исключение соматических причин." };
  return { band: "Выраженная тревога (15–21)", tone: "high", action: "Высокий уровень дистресса: структурированная помощь и рекомендация консультации врача." };
}

function interpretPSS4(score) {
  if (score <= 5) return { band: "Низкий воспринимаемый стресс (0–5)", tone: "ok", action: "Ресурсы совладания в целом покрывают текущую нагрузку." };
  if (score <= 9) return { band: "Умеренный стресс (6–9)", tone: "mild", action: "Проверить баланс нагрузки, восстановления и социальной поддержки." };
  return { band: "Высокий воспринимаемый стресс (10–16)", tone: "warn", action: "Выраженное ощущение потери контроля: приоритетно снижать перегрузку и укреплять опоры." };
}

const SOAP_CHIPS = {
  s: [
    "Клиент сообщает о нарастающем истощении и нарушениях сна в течение последних 3 недель.",
    "Основной запрос сформулирован как снижение тревоги перед оцениванием и восстановление работоспособности.",
    "Отмечает трудности в обозначении границ в общении с близкими/руководством.",
  ],
  o: [
    "Контакт установлен, аффект конгруэнтен содержанию беседы, речь связная.",
    "При обсуждении темы неудачи заметно телесное напряжение и ускорение темпа речи.",
    "Когнитивная сохранность и ориентация без видимых нарушений; активного суицидального риска не выявлено.",
  ],
  a: [
    "Первичная гипотеза: цикл избегания и перфекционистских убеждений поддерживает вторичную тревогу.",
    "Требуется дифференцировать ситуативный стресс от клинически выраженного депрессивного эпизода.",
    "Рабочий альянс сформирован; клиент мотивирован на регулярные встречи.",
  ],
  p: [
    "Согласован контракт: частота встреч 1 раз в неделю, рамки конфиденциальности и правила переноса.",
    "Между встречами: дневник автоматических мыслей и фиксация эпизодов ухудшения сна.",
    "На следующей сессии: уточнить цели терапии и обсудить результаты скрининга / консультации врача.",
  ],
};

export default function ClinicalToolbox({ notify }) {
  const [tool, setTool] = useState("scales");
  const [scale, setScale] = useState("phq9");
  const [phq, setPhq] = useState(() => PHQ9_ITEMS.map(() => 0));
  const [gad, setGad] = useState(() => GAD7_ITEMS.map(() => 0));
  const [pss, setPss] = useState(() => PSS4_ITEMS.map(() => 0));

  const [noteFormat, setNoteFormat] = useState("SOAP");
  const [clientCode, setClientCode] = useState("К-042");
  const [sessionNo, setSessionNo] = useState("1");
  const [fields, setFields] = useState({ s: "", o: "", a: "", p: "" });
  const [anonChecked, setAnonChecked] = useState(true);
  const [status, setStatus] = useState("");

  const phqScore = phq.reduce((sum, v) => sum + v, 0);
  const gadScore = gad.reduce((sum, v) => sum + v, 0);
  const pssScore = pss.reduce((sum, v, i) => sum + (PSS4_ITEMS[i].reverse ? 4 - v : v), 0);
  const phqRisk = phq[8] > 0;

  const activeScore = scale === "phq9" ? phqScore : scale === "gad7" ? gadScore : pssScore;
  const activeMax = scale === "phq9" ? 27 : scale === "gad7" ? 21 : 16;
  const activeInfo =
    scale === "phq9"
      ? interpretPHQ9(phqScore)
      : scale === "gad7"
        ? interpretGAD7(gadScore)
        : interpretPSS4(pssScore);

  function resetScale() {
    if (scale === "phq9") setPhq(PHQ9_ITEMS.map(() => 0));
    else if (scale === "gad7") setGad(GAD7_ITEMS.map(() => 0));
    else setPss(PSS4_ITEMS.map(() => 0));
    setStatus("Баллы шкалы сброшены.");
  }

  async function copyScreening() {
    const label = scale === "phq9" ? "PHQ-9" : scale === "gad7" ? "GAD-7" : "PSS-4";
    const line = [
      `Учебный скрининг ${label}: ${activeScore} из ${activeMax} — ${activeInfo.band}.`,
      scale === "phq9" ? `Пункт 9 (риск самоповреждения): ${phq[8]}/3${phqRisk ? " — ТРЕБУЕТСЯ ОЦЕНКА БЕЗОПАСНОСТИ" : " (отрицательно)"}.` : "",
      `Ориентир: ${activeInfo.action}`,
      "Примечание: шкала является скрининговым инструментом и не заменяет клиническую диагностику врача.",
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(line);
      notify?.("Результат скрининга скопирован");
      setStatus("Строка скрининга скопирована в буфер обмена.");
    } catch {
      setStatus("Не удалось скопировать автоматически.");
    }
  }

  function appendChip(key, text) {
    setFields((prev) => ({
      ...prev,
      [key]: prev[key] ? `${prev[key].trim()} ${text}` : text,
    }));
  }

  function formatNoteText() {
    const today = new Date().toLocaleDateString("ru-RU");
    const header = `Протокол сессии (${noteFormat}) · Код клиента: ${clientCode || "без кода"} · Встреча № ${sessionNo || "1"} · ${today}`;
    if (noteFormat === "DAP") {
      const dataPart = [fields.s, fields.o].filter(Boolean).join("\n");
      return [
        header,
        "",
        "D (Данные — жалобы и наблюдения):",
        dataPart || "—",
        "",
        "A (Оценка и рабочая гипотеза):",
        fields.a || "—",
        "",
        "P (План и договорённости):",
        fields.p || "—",
      ].join("\n");
    }
    return [
      header,
      "",
      "S (Субъективно — слова и запрос клиента):",
      fields.s || "—",
      "",
      "O (Объективно — поведение, аффект, скрининг):",
      fields.o || "—",
      "",
      "A (Оценка — формулировка гипотезы и риски):",
      fields.a || "—",
      "",
      "P (План — контракт, задания, маршрутизация):",
      fields.p || "—",
    ].join("\n");
  }

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(formatNoteText());
      notify?.(`Заметка ${noteFormat} скопирована`);
      setStatus(`Заметка ${noteFormat} скопирована в буфер обмена.`);
    } catch {
      setStatus("Не удалось скопировать заметку.");
    }
  }

  function downloadNote() {
    const blob = new Blob([formatNoteText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${noteFormat.toLowerCase()}-${(clientCode || "session").replace(/[^a-zA-Z0-9а-яА-Я_-]/g, "")}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setStatus("Текстовый файл протокола сохранён.");
  }

  return (
    <section className="toolbox-lab">
      <div className="dialogue-head">
        <span className="sector-eyebrow">Инструменты практика · локально в браузере</span>
        <h1>
          Скрининг и <em>супервизорская заметка</em>
        </h1>
        <p>
          Быстрый расчёт стандартных шкал самоотчёта (PHQ-9, GAD-7, PSS-4) и конструктор анонимизированного
          протокола сессии SOAP / DAP для практики и супервизии.
        </p>
      </div>

      <div className="toolbox-tabs" role="tablist" aria-label="Разделы инструментов практика">
        <button
          type="button"
          role="tab"
          aria-selected={tool === "scales"}
          className={tool === "scales" ? "primary-button" : "secondary-button"}
          onClick={() => setTool("scales")}
        >
          Калькулятор шкал (PHQ-9 · GAD-7 · PSS-4)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tool === "soap"}
          className={tool === "soap" ? "primary-button" : "secondary-button"}
          onClick={() => setTool("soap")}
        >
          Конструктор протокола (SOAP / DAP)
        </button>
      </div>

      {tool === "scales" ? (
        <div className="dialogue-layout">
          <div className="panel stack">
            <div className="toolbox-scale-switch" role="group" aria-label="Выбор скрининговой шкалы">
              {[
                ["phq9", "PHQ-9 · Депрессия (9)"],
                ["gad7", "GAD-7 · Тревога (7)"],
                ["pss4", "PSS-4 · Стресс (4)"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className="toolbox-pill"
                  aria-pressed={scale === id}
                  onClick={() => setScale(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="note">
              {scale === "pss4"
                ? "Оцените частоту состояний за последний месяц (пункты 2 и 3 пересчитываются с обратным ключом автоматически)."
                : "Как часто за последние 2 недели беспокоили перечисленные проявления?"}
            </p>

            <ol className="scale-list">
              {(scale === "phq9" ? PHQ9_ITEMS : scale === "gad7" ? GAD7_ITEMS : PSS4_ITEMS).map((item, idx) => {
                const text = typeof item === "string" ? item : item.text;
                const val = scale === "phq9" ? phq[idx] : scale === "gad7" ? gad[idx] : pss[idx];
                const choices = scale === "pss4" ? FREQ_0_4 : FREQ_0_3;
                return (
                  <li key={text} className={`scale-item ${scale === "phq9" && idx === 8 ? "is-safety" : ""}`}>
                    <div className="scale-item-q">
                      <strong>{idx + 1}.</strong> {text}
                      {typeof item !== "string" && item.reverse && <span className="tag">обратный ключ</span>}
                    </div>
                    <div className="scale-options" role="radiogroup" aria-label={`Вопрос ${idx + 1}`}>
                      {choices.map((label, scoreVal) => (
                        <button
                          key={scoreVal}
                          type="button"
                          role="radio"
                          aria-checked={val === scoreVal}
                          className="scale-opt"
                          onClick={() => {
                            if (scale === "phq9") setPhq((prev) => prev.map((v, i) => (i === idx ? scoreVal : v)));
                            else if (scale === "gad7") setGad((prev) => prev.map((v, i) => (i === idx ? scoreVal : v)));
                            else setPss((prev) => prev.map((v, i) => (i === idx ? scoreVal : v)));
                          }}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <aside className="panel dialogue-telemetry stack" aria-live="polite">
            <span className="kicker">Результат скрининга</span>
            <div className="toolbox-score-display">
              <strong>{activeScore}</strong>
              <span>из {activeMax} баллов</span>
            </div>
            <div className="meter-track" aria-hidden="true">
              <div
                className="meter-fill"
                style={{
                  width: `${Math.round((activeScore / activeMax) * 100)}%`,
                  background:
                    activeInfo.tone === "ok"
                      ? "var(--sector-primary)"
                      : activeInfo.tone === "mild" || activeInfo.tone === "warn"
                        ? "var(--sector-gold)"
                        : "var(--sector-accent)",
                }}
              />
            </div>
            <h3>{activeInfo.band}</h3>
            <p>{activeInfo.action}</p>

            {scale === "phq9" && phqRisk && (
              <div className="warning" role="alert" style={{ marginBlock: 4 }}>
                <p>
                  <strong>Красный флаг безопасности (п. 9 PHQ-9 = {phq[8]}):</strong> необходимо спокойно и прямо
                  провести структурированную оценку суицидального риска, согласовать план безопасности и при
                  высоком риске обеспечить немедленную медицинскую помощь.
                </p>
              </div>
            )}

            <p className="note">
              Учебный и скрининговый инструмент: балл помогает структурировать интервью, но сам по себе не
              является медицинским диагнозом.
            </p>
            <div className="actions">
              <button type="button" className="primary-button" onClick={copyScreening}>
                Скопировать строку скрининга
              </button>
              <button type="button" className="secondary-button" onClick={resetScale}>
                Сбросить
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="dialogue-layout">
          <div className="panel stack">
            <div className="toolbox-meta-row">
              <div className="toolbox-scale-switch" role="group" aria-label="Формат записи">
                {["SOAP", "DAP"].map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    className="toolbox-pill"
                    aria-pressed={noteFormat === fmt}
                    onClick={() => setNoteFormat(fmt)}
                  >
                    Формат {fmt}
                  </button>
                ))}
              </div>
              <label className="toolbox-mini-field">
                Код клиента (без ФИО)
                <input value={clientCode} onChange={(e) => setClientCode(e.target.value)} maxLength={24} />
              </label>
              <label className="toolbox-mini-field">
                Встреча №
                <input value={sessionNo} onChange={(e) => setSessionNo(e.target.value)} maxLength={6} />
              </label>
            </div>

            <label className="toolbox-anon-check">
              <input type="checkbox" checked={anonChecked} onChange={(e) => setAnonChecked(e.target.checked)} />
              <span>
                Проверено: в тексте нет ФИО, телефонов, адресов, места работы и других идентифицирующих данных.
              </span>
            </label>

            {[
              ["s", noteFormat === "SOAP" ? "S · Субъективно (слова и запрос клиента)" : "D1 · Субъективные жалобы и контекст"],
              ["o", noteFormat === "SOAP" ? "O · Объективно (наблюдения, аффект, шкалы)" : "D2 · Наблюдаемое поведение и результаты шкал"],
              ["a", "A · Оценка, формулировка гипотезы и риски"],
              ["p", "P · План, контракт и шаги до следующей встречи"],
            ].map(([key, label]) => (
              <div className="toolbox-field-group" key={key}>
                <label>
                  <strong>{label}</strong>
                  <textarea
                    rows={3}
                    value={fields[key]}
                    onChange={(e) => setFields((prev) => ({ ...prev, [key]: e.target.value }))}
                    placeholder="Краткие фактические формулировки без оценочных ярлыков…"
                  />
                </label>
                <div className="toolbox-chips">
                  {SOAP_CHIPS[key].map((chip) => (
                    <button key={chip} type="button" className="toolbox-chip-btn" onClick={() => appendChip(key, chip)}>
                      + {chip.slice(0, 56)}…
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <aside className="panel dialogue-telemetry stack">
            <span className="kicker">Готовый черновик ({noteFormat})</span>
            <pre className="toolbox-preview">{formatNoteText()}</pre>
            <div className="actions">
              <button type="button" className="primary-button" disabled={!anonChecked} onClick={copyNote}>
                Скопировать протокол
              </button>
              <button type="button" className="secondary-button" disabled={!anonChecked} onClick={downloadNote}>
                Скачать .txt
              </button>
            </div>
            {!anonChecked && (
              <p className="note">Подтвердите чек-лист анонимизации, чтобы экспортировать запись.</p>
            )}
          </aside>
        </div>
      )}

      <p role="status" aria-live="polite" className="note">
        {status}
      </p>
    </section>
  );
}
