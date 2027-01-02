import { ArrowUpRight } from "lucide-react";
import CurrentYear from "./CurrentYear";
const projects=[
 ["Научный сектор","https://psy-msutf.vercel.app/ru"],
 ["СтатЛаб","https://psy-stat-lab.vercel.app"],
 ["Тренажёр кейсов","https://psy-case-trainer.vercel.app"],
 ["Конструктор исследования","https://research-constructor.vercel.app"],
 ["Экзаменариум ГОСы","https://gosy-vak-trainer.vercel.app"]
];
export default function Footer({go,showDirection}){
 return <footer className="sector-footer"><div className="sector-container sector-footer-shell">
 <span className="sector-footer-mark" aria-hidden="true">◈</span>
 <div className="sector-footer-top"><div><h2>Тренажёр кейсов</h2><p>Практикум клинических и организационных разборов: 37 ситуаций, метод КАРТА и личный профиль компетенций.</p></div><span className="sector-footer-edition">ATELIER / <CurrentYear /></span></div>
 <div className="sector-footer-grid">
 <div><h3>Практика</h3>
 <ul>
 <li><button onClick={()=>go("dialogue")}>Симулятор диалога</button></li>
 <li><button onClick={()=>go("toolbox")}>Скрининг и SOAP</button></li>
 <li><button onClick={()=>showDirection("org")}>Оргпсихология</button></li>
 <li><button onClick={()=>showDirection("clin")}>Клиническая помощь</button></li>
 <li><button onClick={()=>go("profile")}>Личный профиль</button></li>
 </ul></div>
 <div><h3>Материалы</h3>
 <ul>
 <li><button onClick={()=>go("guide")}>Методика КАРТА</button></li>
 <li><button onClick={()=>go("knowledge")}>База знаний</button></li>
 <li><button onClick={()=>go("sources")}>Реестр источников</button></li>
 </ul></div>
 <div><h3>Учебные лаборатории</h3><ul>{projects.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title}<ArrowUpRight aria-hidden="true"/></a></li>)}</ul></div>
 <div className="sector-footer-contact"><h3>Контакты</h3><p>Попытки и черновики хранятся локально в браузере.</p>
 <ul><li><a href="mailto:info@msu.uz">info@msu.uz</a></li><li><a href="https://t.me/psy_msutf" target="_blank" rel="noreferrer">Telegram · @psy_msutf<ArrowUpRight aria-hidden="true"/></a></li></ul></div></div>
 <div className="sector-footer-bottom"><span>© <CurrentYear /> · Тренажёр кейсов</span><a href="https://t.me/speway" target="_blank" rel="noreferrer">spw · @speway<ArrowUpRight aria-hidden="true"/></a></div>
 </div></footer>
}
