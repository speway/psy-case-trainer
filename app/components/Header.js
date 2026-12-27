import { Indicator } from "./Motion";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icons";

const links = {
  warmup: "Разминка",
  studio: "Конструктор",
  catalog: "Кейсы",
  guide: "Как работать",
  knowledge: "База знаний",
  sources: "Источники",
  profile: "Профиль",
};

export default function Header({ tab, go, solved, showAll }) {
  const drawer = useRef(null);
  const [open, setOpen] = useState(false);
  const active = ["case", "practice", "result"].includes(tab) ? "catalog" : tab;
  const practice = tab === "practice";
  useEffect(() => {
    const wide = matchMedia("(min-width: 1200px)");
    const close = () => drawer.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);
  useEffect(() => {
    drawer.current.close();
  }, [tab]);

  function navigate(target) {
    drawer.current.close();
    go(target);
  }
  const nav = (desktop) => (
    <nav aria-label="Основная навигация">
      {Object.entries(links).map(([id, label]) => (
        <button
          key={id}
          aria-current={active === id ? "page" : undefined}
          onClick={() => navigate(id)}
        >
          {id === "profile" && <Icon name="profile" size={16} />}
          {desktop && active === id && <Indicator id="desktop-nav" />}
          {label}
          {id === "profile" && (
            <span className="badge" aria-label={"Пройдено кейсов: " + solved}>
              {solved}
            </span>
          )}
        </button>
      ))}
    </nav>
  );

  return (
    <header className="site-header">
      <button className="skip" onClick={() => document.querySelector("main").focus()}>
        К содержанию
      </button>
      <div className="wrap header-inner">
        <button
          className="brand"
          onClick={() => navigate("home")}
          aria-label="Тренажёр для психологов, на главную"
          aria-current={tab === "home" ? "page" : undefined}
        >
          <span aria-hidden="true">Ψ</span>
          <b>
            Тренажёр
            <br />
            для психологов
          </b>
        </button>
        {nav(true)}
        <button
          className="theme"
          aria-label="Переключить светлую и тёмную тему"
          onClick={() => {
            const root = document.documentElement;
            root.dataset.theme = root.dataset.theme === "supervision" ? "atelier" : "supervision";
            try {
              localStorage.setItem("psy-trainer-theme", root.dataset.theme);
            } catch {}
          }}
        >
          <span aria-hidden="true">◐</span>
        </button>
        <button
          className="primary-button header-cta"
          onClick={() => (practice ? go("case") : showAll())}
        >
          <span>
            {practice ? "Выйти из кейса" : tab === "home" ? "Начать практику" : "Все кейсы"}
          </span>
          <span>{practice ? "Выйти" : "Кейсы"}</span>
          <Icon name="arrow" size={16} />
        </button>
        <button
          className="menu-toggle"
          aria-label="Открыть меню"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => {
            drawer.current.showModal();
            setOpen(true);
          }}
        >
          <Icon name="menu" size={24} />
        </button>
      </div>
      <dialog
        id="menu"
        aria-label="Меню"
        ref={drawer}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === drawer.current) drawer.current.close();
        }}
      >
        <div className="sheet">
          <div className="row">
            <h2>Меню</h2>
            <button aria-label="Закрыть меню" onClick={() => drawer.current.close()}>
              <Icon name="close" size={24} />
            </button>
          </div>
          <button
            onClick={() => navigate("home")}
            aria-current={tab === "home" ? "page" : undefined}
          >
            Главная
          </button>
          {nav(false)}
        </div>
      </dialog>
    </header>
  );
}
