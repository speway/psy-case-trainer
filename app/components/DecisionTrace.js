"use client";
import {useEffect,useRef} from "react";
import {useReducedMotion} from "motion/react";
import seal from "../lib/caseLottie";

const stages=["Рамка и контекст","Гипотезы","Риски и ограничения","Тактика интервенции","Самосупервизия"];
function category(name,index){
 if(/план|маршрут|поддержк|интервенц|алгоритм/i.test(name))return 3;
 if(/безопас|триаж|риск|этик|границ|оценк|конфиденц|согласие|ролей|компетент/i.test(name))return 2;
 if(/гипотез|систем|запрос|дифференц|интервью|мышление|научн/i.test(name))return 1;
 if(/рамк|контакт|понимание|диагност|анализ|истори|данными|распозна/i.test(name))return 0;
 return Math.min(index,3);
}
function Delta({score,max}){
 const ref=useRef(null);
 const reduced=useReducedMotion();
 useEffect(()=>{
 const el=ref.current;
 el.textContent=score;
 if(reduced||!score)return;
 let stopped=false,frame;
 import("ola").then(({default:Ola})=>{
 if(stopped)return;
 const value=Ola({points:0},720);
 value.set({points:score});
 const start=performance.now();
 function tick(now){
 if(now-start>=750){el.textContent=score;return}
 el.textContent=Math.round(value.points);
 frame=requestAnimationFrame(tick);
 }
 frame=requestAnimationFrame(tick);
 }).catch(()=>{if(!stopped)el.textContent=score});
 return ()=>{stopped=true;cancelAnimationFrame(frame)};
 },[score,reduced]);
 return <strong>+<span ref={ref}>{score}</span> / {max}</strong>
}
function Seal(){
 const ref=useRef(null);
 const reduced=useReducedMotion();
 useEffect(()=>{
 let stopped=false,animation;
 import("lottie-web").then(({default:lottie})=>{
 if(stopped)return;
 animation=lottie.loadAnimation({container:ref.current,renderer:"svg",loop:false,autoplay:!reduced,animationData:structuredClone(seal)});
 if(reduced)animation.goToAndStop(31,true);
 }).catch(()=>{if(!stopped)ref.current.textContent="✓"});
 return ()=>{stopped=true;animation?.destroy()};
 },[reduced]);
 return <span className="trace-seal" aria-hidden="true" ref={ref}/>
}
export default function DecisionTrace({result,count,custom}){
 const groups=stages.map(()=>[]);
 result.dimensions.forEach((d,i)=>groups[category(d.name,i)].push(d));
 const done=result.checklistChecked?.filter(i=>i>=0&&i<count).length||0;
 return <section className="trace-section"><div className="row"><h2>Трасса разбора решения</h2><Seal/></div>
 <p>{custom?"Баллы отражают полноту ответа. ":""}Самосупервизия не влияет на итоговый балл.</p>
 <div className="sector-trace">{stages.map((name,i)=>{
 const dims=groups[i],last=i===4;
 const score=dims.reduce((n,d)=>n+d.score,0),max=dims.reduce((n,d)=>n+d.max,0);
 const flagged=i===2&&result.criticalFlags.length>0;
 const state=last?(done===count?"pass":"active"):flagged?"warn":!max?"active":score>=max*.65?"pass":"warn";
 return <div className="sector-trace-node" data-state={state} key={name}>
 <span className="sector-trace-dot">0{i+1}</span>
 <div><b>{name}</b><small>{last?"Отмечено пунктов: "+done+" из "+count:dims.map(d=>d.name).join(" · ")||"Отдельной оценки нет"}</small>
 {flagged&&<small>Есть критические замечания</small>}</div>
 <div className="trace-value"><span>{{pass:"Выполнено",warn:"Проверить",active:last?"В работе":"Обсудить"}[state]}</span>{max>0&&<Delta score={score} max={max}/>}</div>
 </div>})}</div></section>
}
