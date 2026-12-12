import Icon from "./Icons";
const projects = [
  ["Материалы ТФ МГУ", "https://psy-msutf.vercel.app/ru"],
  ["StatLab — статанализ", "https://psy-stat-lab.vercel.app"],
  ["Экзаменариум ГОС", "https://gosy-vak-trainer.vercel.app"],
  ["Telegram-канал", "https://t.me/psy_msutf"],
];
export default function Footer({ go, showDirection }) {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <h2>Тренажёр для психологов</h2>
            <p>
              Учебный практикум Научного сектора психологии ТФ МГУ. Попытки и черновики хранятся в
              вашем браузере.
            </p>
          </div>
          <div>
            <h3>Практика</h3>
            <button onClick={() => showDirection("org")}>Оргпсихология</button>
            <button onClick={() => showDirection("clin")}>Клиническая помощь</button>
            <button onClick={() => go("profile")}>Личный профиль</button>
          </div>
          <div>
            <h3>Материалы</h3>
            <button onClick={() => go("guide")}>Методика КАРТА</button>
            <button onClick={() => go("knowledge")}>База знаний</button>
            <button onClick={() => go("sources")}>Реестр источников</button>
          </div>
          <div>
            <h3>Проекты и контакты</h3>
            {projects.map(([title, url]) => (
              <a key={url} href={url} target="_blank" rel="noreferrer">
                {title}
                <Icon name="external" size={14} />
              </a>
            ))}
          </div>
        </div>
        <div className="row credits">
          <span>© 2026 · ТФ МГУ</span>
          <a href="https://t.me/speway" target="_blank" rel="noreferrer">
            by spw <Icon name="external" size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
