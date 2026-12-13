import { Facts, Guidance, SourceLinks, Tags, CaseLabel } from "./Shared";
import Icon from "./Icons";

export default function CaseIntroView({ item, draft, start, go }) {
  const actions = (
    <div className="start-actions">
      <button className="primary-button" onClick={() => start(item, !!draft)}>
        {draft ? "Продолжить черновик" : "Начать разбор"}
        <Icon name="arrow" />
      </button>
      {draft && (
        <button className="link" onClick={() => start(item, false)}>
          Начать заново
        </button>
      )}
    </div>
  );
  return (
    <>
      <button className="link back" onClick={() => go("catalog")}>
        <Icon name="back" />
        Каталог кейсов
      </button>
      <div className="columns intro">
        <div>
          <CaseLabel item={item} />
          <p className="direction">{item.direction}</p>
          <h1>{item.title}</h1>
          <Tags item={item} />
          {item.warning && (
            <p className="warning">
              <Icon name="warning" />
              {item.warning}
            </p>
          )}
          <div className="mobile-start">{actions}</div>
          <h2>Вводные данные</h2>
          <Facts item={item} />
          <section className="panel">
            <h2>Методические ориентиры</h2>
            {item.custom && (
              <p>
                Баллы показывают только полноту текста. Содержание вы проверите сами по критериям
                автора.
              </p>
            )}
            <Guidance item={item} />
          </section>
          <SourceLinks item={item} />
        </div>
        <aside className="panel sticky rubric">
          <h2>Матрица оценки</h2>
          <ol>
            {item.questions.map((q, i) => (
              <li key={i}>
                <span>{q.dimension || q.short}</span>
                <b>{q.max} б.</b>
              </li>
            ))}
          </ol>
          {actions}
          <h3>Компетенции</h3>
          <div className="tags">
            {item.competencies.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p className="note">
            Черновик и результаты сохраняются на этом устройстве в вашем браузере.
          </p>
        </aside>
      </div>
    </>
  );
}
