import { kartaSteps, guideTips } from "../lib/method";
import { cases } from "../data/cases";
import Icon from "./Icons";

const counts = cases.map((c) => c.questions.length);

export default function GuideView({ navigateTo }) {
  return (
    <section>
      <div className="guide-hero">
        <p className="sector-eyebrow">Методика и правила</p>
        <h1>Как работать с кейсом</h1>
        <p>
          Не ищите одну «правильную» фразу. Покажите порядок мышления, границы имеющихся данных и
          условия, при которых решение потребуется пересмотреть.
        </p>
      </div>

      <section className="method-section" aria-labelledby="assessment-title">
        <div className="method-title">
          <p className="kicker">Как устроена проверка</p>
          <h2 id="assessment-title">Как получить зачёт</h2>
        </div>
        <div>
          <p>
            Для зачёта нужно набрать от 65 баллов и выполнить все критические условия. Тренажёр ищет
            в тексте ключевые слова и сочетания. Он может пропустить точную мысль, если вы выразили
            её иначе.
          </p>
          <div className="method-steps">
            <div>
              <span>01</span>
              <b>
                {Math.min(...counts)}–{Math.max(...counts)} заданий в кейсе
              </b>
              <p>Каждое задание проверяет отдельную профессиональную компетенцию.</p>
            </div>
            <div>
              <span>02</span>
              <b>100‑балльная рубрика</b>
              <p>Баллы показывают, сколько элементов ответа распознала система.</p>
            </div>
            <div>
              <span>03</span>
              <b>Критические условия</b>
              <p>Если пропустить обязательную оценку риска, даже высокий балл не даст зачёта.</p>
            </div>
            <div>
              <span>04</span>
              <b>Подробный разбор</b>
              <p>
                После попытки открываются сильные стороны, пробелы, ориентир решения и источники.
              </p>
            </div>
          </div>
          <div className="demo-notice">
            <b>Важно понимать</b>
            <span>
              Автоматизированная рубрика предназначена для тренировки. Она не заменяет
              преподавателя, супервизию, очную оценку клиента или клиническое решение.
            </span>
          </div>
        </div>
      </section>

      <div className="karta-board">
        <div className="karta-title">
          <div>
            <p className="kicker">Базовая схема</p>
            <h2>Метод КАРТА</h2>
          </div>
        </div>
        <div className="karta-grid">
          {kartaSteps.map((e, i) => (
            <article key={`${e.letter}-${i}`}>
              <b>{e.letter}</b>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="guide-columns">
        <section className="guide-card">
          <p className="kicker">Перед отправкой</p>
          <h2>Чек-лист сильного ответа</h2>
          <ol>
            <li>
              <span>01</span>
              <p>
                <b>Факты отделены от гипотез.</b> Видно, кто именно сообщил каждый значимый факт.
              </p>
            </li>
            <li>
              <span>02</span>
              <p>
                <b>Есть альтернативы.</b> Вы не влюбились в первую диагностическую идею.
              </p>
            </li>
            <li>
              <span>03</span>
              <p>
                <b>Риски названы конкретно.</b> Указаны прямые вопросы и срочные развилки.
              </p>
            </li>
            <li>
              <span>04</span>
              <p>
                <b>Рамка понятна.</b> Определены клиент, запрос, согласие, конфиденциальность и
                компетентность.
              </p>
            </li>
            <li>
              <span>05</span>
              <p>
                <b>План имеет порядок.</b> Первый шаг не перепутан с десятой техникой.
              </p>
            </li>
          </ol>
        </section>

        <section className="guide-card">
          <p className="kicker">Частые ошибки</p>
          <h2>Частые ошибки в решении</h2>
          <ul>
            <li>
              <b>Диагноз по трём строчкам</b>
              <span>Категоричный вывод без очной оценки и дифференциальных гипотез.</span>
            </li>
            <li>
              <b>«Оценить риск» без вопросов</b>
              <span>
                Красиво, но непроверяемо. Нужны мысли, намерение, план, средства, история и защита.
              </span>
            </li>
            <li>
              <b>Техника раньше контакта</b>
              <span>
                Домашнее задание и экспозиция не заменяют рамку, согласие и понимание запроса.
              </span>
            </li>
            <li>
              <b>Спор с клиентом</b>
              <span>
                Давление, морализация и попытка победить сопротивление обычно ухудшают рабочий
                контакт.
              </span>
            </li>
            <li>
              <b>Перенаправление «на всякий случай»</b>
              <span>
                Называйте причину, срочность, роль другого специалиста и что вы продолжаете делать
                сами.
              </span>
            </li>
          </ul>
        </section>
      </div>

      <section className="tips-section">
        <div>
          <p className="kicker">Практические приёмы</p>
          <h2>Детали, по которым виден профессионал</h2>
        </div>
        <div className="tips-grid">
          {guideTips.map((tip, i) => (
            <article key={i}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <p>{tip}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="answer-comparison">
        <div>
          <p className="kicker">Короткий пример</p>
          <h2>Слабый и профессиональный варианты</h2>
        </div>
        <article>
          <span>Слабая формулировка</span>
          <p>«У клиента депрессия. Нужно направить к психиатру и начать КПТ».</p>
        </article>
        <article className="strong-answer">
          <span>Профессиональная формулировка</span>
          <p>
            «Данные позволяют предположить депрессивную симптоматику, но сначала нужно прямо оценить
            суицидальный риск, уточнить длительность, прошлые периоды повышенной активности,
            вещества и медицинские причины. Маршрут помощи зависит от результатов этой оценки».
          </p>
        </article>
      </section>

      <div className="guide-cta">
        <div>
          <p className="kicker">Теперь в практику</p>
          <h2>Выберите кейс и примените КАРТУ</h2>
        </div>
        <button type="button" className="primary-button" onClick={() => navigateTo("catalog")}>
          Открыть каталог <Icon name="arrow" />
        </button>
      </div>
    </section>
  );
}
