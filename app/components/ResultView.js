import { cases } from "../data/cases";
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

export default function ResultView({ item, result, revise, openCase, go, notify }) {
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
  const flags = result.criticalFlags;
  return (
    <>
      <section className="result-hero dark row">
        <div>
          <p className="meta">
            Кейс {item.index} · {result.date}
          </p>
          <h1>{result.passed ? "Кейс пройден" : "Нужна доработка"}</h1>
          <p>{item.title}</p>
        </div>
        <div className="points">
          <b>{result.score}</b> / 100
        </div>
      </section>
      <div className="columns result">
        <div>
          <p>
            Для зачёта нужны минимум 65 баллов и выполнение всех критических условий. Автопроверка
            ищет ключевые выражения и может упустить смысл ответа.
          </p>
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
          <div className="notes">
            <Notes
              title="Сильные стороны"
              lines={result.score ? result.strengths : ["Пока нет отмеченных элементов ответа."]}
            />
            <Notes title="Зоны роста" lines={result.gaps} />
          </div>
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
