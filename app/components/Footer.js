import { ArrowUpRight } from "lucide-react";
const projects=[
 ["Научный сектор","https://psy-msutf.vercel.app/ru"],
 ["Статистическая лаборатория","https://psy-stat-lab.vercel.app"],
 ["Тренажёр кейсов","https://psy-case-trainer.vercel.app"],
 ["Конструктор исследования","https://research-constructor.vercel.app"],
 ["Экзаменариум ГОС","https://gosy-vak-trainer.vercel.app"]
];
export default function Footer({go,showDirection}){
 return <footer className="sector-footer"><div className="sector-container sector-footer-shell">
 <span className="sector-footer-mark" aria-hidden="true">Ψ</span>
 <div className="sector-footer-top"><div><h2>Тренажёр кейсов</h2><p>Научный сектор психологии ТФ МГУ</p></div><span className="sector-footer-edition">TF MSU / 2026</span></div>
 <div className="sector-footer-grid">
 <div><h3>Практика</h3>
 <button onClick={()=>showDirection("org")}>Оргпсихология</button>
 <button onClick={()=>showDirection("clin")}>Клиническая помощь</button>
 <button onClick={()=>go("profile")}>Личный профиль</button></div>
 <div><h3>Материалы</h3>
 <button onClick={()=>go("guide")}>Методика КАРТА</button>
 <button onClick={()=>go("knowledge")}>База знаний</button>
 <button onClick={()=>go("sources")}>Реестр источников</button></div>
 <div><h3>Учебные лаборатории</h3><ul>{projects.map(([title,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{title}<ArrowUpRight/></a></li>)}</ul></div>
 <div className="sector-footer-contact"><h3>Контакты ТФ МГУ</h3><p>Филиал МГУ имени М. В. Ломоносова в Ташкенте</p>
 <a href="mailto:info@msu.uz">info@msu.uz</a><br/><a href="https://t.me/psy_msutf">Telegram · @psy_msutf<ArrowUpRight/></a></div></div>
 <div className="sector-footer-bottom"><span>© 2026 · Научный сектор психологии ТФ МГУ</span><a href="https://t.me/speway">spw · @speway<ArrowUpRight/></a></div>
 </div></footer>
}
