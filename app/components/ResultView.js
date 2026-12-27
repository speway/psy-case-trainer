import CaseMapCanvas from "./CaseMapCanvas";
import DecisionTrace from "./DecisionTrace";
import { Readout } from "./Motion";
import { benchmarks } from "../data/benchmarks";
import { supervision } from "../lib/customCases";
import Icon from "./Icons";
import { Guidance, Scores, SourceLinks } from "./Shared";
import ExportActions from "./ExportActions";

function Notes({ title, lines }) {
  return (
    <section>
      <h2>{title}</h2>
      <ul>
        {[...new Set(lines)].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>
  );
}

export default function ResultView({ boards,
  cases,
  annotate,
  item,
  result,
  revise,
  openCase,
  go,
  notify,
}) {
  if (!result)
    return (
      <div className="empty">
        <h1>Здесь появится разбор</h1>
        <p>Проверьте решение или откройте сохранённый отчёт в профиле.</p>
        <button className="primary-button" onClick={() => go("profile")}>
          Открыть профиль
        </button>
      </div>
    );
  const next = cases[cases.indexOf(item) + 1];
  const checked = result.checklistChecked || [];
  const criteria = supervision(item, benchmarks[item.id] || item);
  const flags = result.criticalFlags;
  return (
    <>
      <section className="result-hero dark row">
        <div>
          <p className="sector-eyebrow">
            Кейс {item.index} · {result.date}{" "}
            {result.blindMode && <span className="tag">Экзамен</span>}
          </p>
          <h1>
            {item.custom ? "Полнота ответа" : result.passed ? "Кейс пройден" : "Нужна доработка"}
          </h1>
          <p>{item.title}</p>
        </div>
        <div className="points">
          <b><Readout value={result.score} /></b> / 100
        </div>
      </section>
      <DecisionTrace key={result.id} result={result} count={criteria.length} custom={item.custom}/>
      <CaseMapCanvas key={item.id} item={item} answers={result.answers} boards={boards} expanded/>
      <div className="columns result">
        <div>
          {item.custom ? (
            <p>Предварительная оценка объёма и структуры. Содержание проверьте самостоятельно.</p>
          ) : (
            <p>
              Для зачёта нужны минимум 65 баллов и выполнение всех критических условий. Автопроверка
              ищет ключевые выражения и может упустить смысл ответа.
            </p>
          )}
          <section className="panel stack review">
            <h2>Чек-лист самосупервизора</h2>
            {result.triageTags?.length > 0 && <p>Триаж · {result.triageTags.join(", ")}</p>}
            {criteria.map((line, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={checked.includes(i)}
                  onChange={(e) =>
                    annotate(result.id, {
                      checklistChecked: e.target.checked
                        ? [...checked, i]
                        : checked.filter((n) => n !== i),
                    })
                  }
                />{" "}
                {line}
              </label>
            ))}
            <label>
              Личный вывод (1–2 строки)
              <textarea
                maxLength={400}
                rows={2}
                value={result.selfReflection || ""}
                onChange={(e) => annotate(result.id, { selfReflection: e.target.value })}
              />
            </label>
            <small>Отметки и вывод сохраняются отдельно и не меняют баллы.</small>
          </section>
          {!item.custom && (
            <section className="panel stack review">
              <h2>Что распознала автопроверка</h2>
              <small>✓ Найдено　− Не найдено · показаны фрагменты поисковых шаблонов</small>
              {item.questions.map((q, i) => (
                <div key={i}>
                  <h3>{q.short}</h3>
                  <div className="signals">
                    {q.signals?.map((s, j) => {
                      const found = s.test(result.answers[i].toLowerCase());
                      return (
                        <span key={j} className={found ? "hit" : ""}>
                          {found ? "✓ " : "− "}
                          {s.source.replace(/\.\{0,\d+\}/g, "…").replaceAll("|", " / ")}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </section>
          )}
          {!!flags.length && (
            <div className="warning">
              <Icon name="warning" />
              <Notes title="Критические пропуски" lines={flags} />
            </div>
          )}
          <div className="panel">
            <h2>Баллы по критериям</h2>
            <Scores dimensions={result.dimensions} />
          </div>
          {!item.custom && (
            <div className="notes">
              <Notes
                title="Сильные стороны"
                lines={result.score ? result.strengths : ["Пока нет отмеченных элементов ответа."]}
              />
              <Notes title="Зоны роста" lines={result.gaps} />
            </div>
          )}
          <section className="expert">
            <h2>Экспертный разбор</h2>
            <div className="comparison">
              <details>
                <summary>Сравнить со своим ответом</summary>
                {item.questions.map((q, i) => (
                  <div key={i}>
                    <h3>
                      {i + 1}. {q.short}
                    </h3>
                    <p>{result.answers[i] || "Ответ не заполнен"}</p>
                  </div>
                ))}
              </details>
              <div>
                {item.model?.map((m) => (
                  <div key={m.title}>
                    <h3>{m.title}</h3>
                    <p>{m.body}</p>
                  </div>
                ))}
                <Guidance item={item} />
              </div>
            </div>
          </section>
          <SourceLinks item={item} />
        </div>
        <aside className="panel sticky result-actions">
          <button className="primary-button" onClick={revise}>
            <Icon name="edit" />
            Доработать решение
          </button>
          {next && (
            <button className="secondary-button" onClick={() => openCase(next)}>
              Следующий кейс
              <Icon name="arrow" />
            </button>
          )}
          <ExportActions item={item} answers={result.answers} result={result} notify={notify} />
          <button className="link" onClick={() => go("profile")}>
            Открыть профиль
          </button>
          <button className="link" onClick={() => go("catalog")}>
            Вернуться в каталог
          </button>
        </aside>
      </div>
    </>
  );
}
