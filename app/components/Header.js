import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Sun, Moon, Contrast, Check, Menu, X, ArrowUp, ArrowUpRight, ChevronDown } from "lucide-react";

const links = {dialogue:"Диалог",toolbox:"Инструменты",warmup:"Разминка",catalog:"Кейсы",studio:"Конструктор",knowledge:"База знаний",profile:"Профиль"};
const mobileLinks = {home:"Главная",dialogue:"Диалог",toolbox:"Инструменты",warmup:"Разминка",catalog:"Кейсы",studio:"Конструктор",guide:"Как работать",knowledge:"База знаний",sources:"Источники",profile:"Профиль"};
const themes = {atelier:["Светлая",Sun],supervision:["Ночная",Moon],"high-contrast":["Высокий контраст",Contrast]};

export default function Header({tab,go,showAll,solved}){
 const [open,setOpen]=useState(false), [list,setList]=useState(false), [top,setTop]=useState(false);
 const [theme,setTheme]=useState("atelier");
 const burger=useRef(null),drawer=useRef(null),picker=useRef(null);
 const active=["case","practice","result"].includes(tab)?"catalog":tab;
 const [label,Symbol]=themes[theme];
 useEffect(()=>{
 setTheme(document.documentElement.dataset.theme || "atelier");
 const wide=matchMedia("(min-width:1240px)");
 const close=()=>{setOpen(false);setList(false)};
 const scroll=()=>setTop(window.scrollY>500);
 const outside=e=>{if(!picker.current.contains(e.target))setList(false)};
 scroll();
 wide.addEventListener("change",close);
 window.addEventListener("scroll",scroll);
 document.addEventListener("pointerdown",outside);
 return ()=>{wide.removeEventListener("change",close);window.removeEventListener("scroll",scroll);document.removeEventListener("pointerdown",outside)};
 },[]);
 useEffect(()=>{setOpen(false);setList(false)},[tab]);
 useEffect(()=>{
 if(!open)return;
 const root=document.documentElement, previous=root.style.overflow;
 root.style.overflow="hidden";
 const background=[...document.querySelectorAll("main,footer")].filter(el=>!el.inert);
 background.forEach(el=>el.inert=true);
 const trigger=burger.current;
 drawer.current.querySelector("button").focus();
 function trap(e){
 if(e.key==="Escape"){e.preventDefault();setOpen(false)}
 if(e.key!=="Tab")return;
 const buttons=[trigger,...drawer.current.querySelectorAll("button")];
 const i=buttons.indexOf(document.activeElement);
 e.preventDefault();
 buttons[(i+buttons.length+(e.shiftKey?-1:1))%buttons.length].focus();
 }
 document.addEventListener("keydown",trap);
 return ()=>{document.removeEventListener("keydown",trap);root.style.overflow=previous;background.forEach(el=>el.inert=false);trigger.focus({preventScroll:true})};
 },[open]);
 function navigate(id){setOpen(false);setList(false);go(id)}
 const nav=mobile=><nav aria-label="Основная навигация" className={mobile?"sector-drawer-links":"sector-nav"}>
 {Object.entries(mobile?mobileLinks:links).map(([id,text])=>
 <button key={id} className={mobile?undefined:"sector-nav-link"} aria-current={active===id?"page":undefined} onClick={()=>navigate(id)}>
 {text}{id==="profile"&&solved>0&&<small aria-label={"Пройдено: "+solved}>{solved}</small>}
 {!mobile&&active===id&&<motion.span className="sector-nav-indicator" layoutId="case-nav"/>}</button>)}</nav>;
 const choices=mobile=>Object.entries(themes).map(([id,[name,Icon]])=>
 <button key={id} className={mobile?undefined:"sector-dropdown-item"} aria-pressed={theme===id} onClick={()=>{
 document.documentElement.dataset.theme=id;setTheme(id);
 try{localStorage.setItem("psy-trainer-theme",id)}catch{}
 if(!mobile){setList(false);picker.current.firstElementChild.focus()}
 }}><Icon size={17}/>{name}{!mobile&&theme===id&&<Check size={16}/>}</button>);
 const action=<button className="sector-chip-cta" onClick={()=>{setOpen(false);tab==="practice"?go("case"):showAll()}}>{tab==="practice"?"Выйти из кейса":tab==="home"?"Начать практику":"Все кейсы"}<ArrowUpRight size={16}/></button>;
 return <>
 <a href="#main-content" className="sector-skip-link" onClick={e=>{e.preventDefault();const main=document.getElementById("main-content");main.focus();main.scrollIntoView()}}>Перейти к содержимому</a>
 <header className="sector-header">
 <div className="sector-container sector-header-inner">
 <button className="sector-brand" onClick={()=>navigate("home")} aria-current={tab==="home"?"page":undefined}>
 <span className="sector-brand-mark" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="11" height="14" rx="2.5" fill="currentColor" opacity="0.35" transform="rotate(-7 8.5 12)"/><rect x="9.5" y="4.5" width="11.5" height="14.5" rx="2.5" stroke="currentColor" strokeWidth="1.9" fill="none" transform="rotate(6 15.2 11.7)"/><path d="M12.5 9.8h5.5M12.5 13h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg></span><span className="sector-brand-copy"><span className="sector-brand-title">Тренажёр кейсов</span><span className="sector-brand-subtitle">Кейс-практикум</span></span></button>
 {nav(false)}
 <div className="sector-desktop-utils">
 <div className="sector-theme-wrap" ref={picker} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setList(false)}} onKeyDown={e=>{if(e.key==="Escape"){setList(false);picker.current.firstElementChild.focus()}}}>
 <button className="sector-dropdown-trigger" aria-label={"Тема оформления: "+label} aria-expanded={list} onClick={()=>setList(!list)}><Symbol size={19}/><ChevronDown size={14}/></button>
 {list&&<div className="sector-dropdown-panel" role="group" aria-label="Тема оформления">{choices(false)}</div>}
 </div>{action}</div>
 <button className="sector-burger-btn" ref={burger} aria-label={open?"Закрыть меню":"Открыть меню"} aria-expanded={open} aria-controls="menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 </div>
 {open&&<><div className="sector-drawer-overlay" onClick={()=>setOpen(false)}/><div id="menu" className="sector-drawer" ref={drawer} role="dialog" aria-label="Меню">
 {nav(true)}<div className="sector-drawer-controls">Тема оформления<div className="sector-drawer-theme-row">{choices(true)}</div></div>{action}</div></>}
 </header>
 {top&&!open&&<button className="sector-back-top" aria-label="Наверх" onClick={()=>{document.querySelector(".sector-brand").focus({preventScroll:true});window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}}><ArrowUp/></button>}
 </>
}
