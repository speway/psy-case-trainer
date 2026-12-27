"use client";
import {useEffect,useRef,useState} from "react";

const titles=["Клиент и контекст","Рабочие гипотезы","Факторы риска","Первые шаги интервенции"];
function seed(item,answers){
 const questions=item.questions;
 const find=(pattern,fallback)=> {
 const index=questions.findIndex(q=>pattern.test(q.dimension));
 const i=index<0?fallback:index;
 return answers[i]?.trim()||questions[i]?.prompt;
 };
 return [item.summary,find(/систем|дифференц|запрос|мышлен/i,1),find(/риск|безопас|границ|оценк/i,-1)||item.warning||"Какие ограничения важно учесть?",find(/план|интервенц|маршрут/i,questions.length-1)].map((text,i)=>({title:titles[i],text}));
}
const clamp=(value,max)=>Math.max(0,Math.min(value,max));
function draw(K,host,nodes,save){
 const width=host.clientWidth;
 const wide=width>=650, cols=wide?2:1, row=182;
 const height=Math.ceil(nodes.length/cols)*row;
 const w=Math.min(420,Math.floor(width/cols)-28),h=136;
 const stage=new K.Stage({container:host,width,height});
 const layer=new K.Layer();
 stage.add(layer);
 layer.getCanvas().setPixelRatio(1);
 const style=getComputedStyle(document.documentElement);
 const color=key=>style.getPropertyValue("--sector-"+key).trim();
 layer.add(new K.Rect({width,height,fill:color("bg"),listening:false}));
 const groups=nodes.map(({title,text,x,y},i)=>{
 const r=Math.floor(i/cols),c=r%2?cols-1-i%cols:i%cols;
 const group=new K.Group({x:x==null?(c+.5)*width/cols-w/2:x*(width-w),y:y==null?r*row+22:y*(height-h),draggable:true,
 dragBoundFunc:p=>({x:clamp(p.x,width-w),y:clamp(p.y,height-h)})});
 group.add(new K.Rect({width:w,height:h,cornerRadius:8,fill:color("card"),stroke:color("input")}));
 const font={fontFamily:"Onest, Arial",width:w-26,x:13,ellipsis:true,lineHeight:1.24};
 group.add(new K.Text({...font,text:(i+1)+". "+title,y:10,fontSize:15,fontStyle:"bold",height:38,fill:color("primary")}));
 group.add(new K.Text({...font,text,y:50,height:72,fontSize:14,fill:color("fg")}));
 group.on("dragend",()=>save(i,group.x()/(width-w),group.y()/(height-h)));
 return group;
 });
 groups.slice(1).forEach((end,i)=>{
 const start=groups[i],ink=color("accent");
 const arrow=new K.Arrow({stroke:ink,fill:ink,strokeWidth:2,listening:false,pointerLength:7,pointerWidth:8});
 layer.add(arrow);
 function connect(){
 const dx=end.x()-start.x(),dy=end.y()-start.y();
 const ratio=Math.max(Math.abs(dx)/w,Math.abs(dy)/h);
 arrow.visible(ratio>1);
 if(ratio<=1)return;
 const a=.5/ratio;
 arrow.points([start.x()+w/2+dx*a,start.y()+h/2+dy*a,end.x()+w/2-dx*a,end.y()+h/2-dy*a]);
 }
 start.on("dragmove",connect);end.on("dragmove",connect);connect();
 });
 groups.forEach(group=>layer.add(group));
 layer.draw();
 return {stage,move(i,key){
 const g=groups[i];
 g.position({x:clamp(g.x()+({ArrowRight:12,ArrowLeft:-12}[key]||0),width-w),y:clamp(g.y()+({ArrowDown:12,ArrowUp:-12}[key]||0),height-h)});
 g.fire("dragmove");g.fire("dragend");
 }};
}

export default function CaseMapCanvas({item,answers,boards,expanded=false}){
 const [open,toggle]=useState(expanded),[note,edit]=useState(""),[status,say]=useState("");
 const [board,setBoard]=useState(()=>boards.get(item.id)||{notes:[],positions:[]});
 const host=useRef(null),drawing=useRef(null);
 const nodes=[...seed(item,answers),...board.notes].map((n,i)=>({...n,...board.positions[i]}));
 const signature=JSON.stringify(nodes);
 useEffect(()=>{
 if(!open)return;
 let cancelled=false,resize,theme,raf=0,lastWidth=0;
 const container=host.current;
 async function init(){
 const {default:K}=await import("konva");
 await document.fonts.ready;
 if(cancelled)return;
 const data=JSON.parse(signature);
 function render(force=false){
 if(cancelled||!container)return;
 const available=Math.floor(container.clientWidth||container.parentElement?.clientWidth||0);
 if(!available)return;
 if(!force&&available===lastWidth&&drawing.current)return;
 lastWidth=available;
 drawing.current?.stage.destroy();
 drawing.current=draw(K,container,data,(i,x,y)=>{
 board.positions[i]={x,y};
 Object.assign(data[i],{x,y});
 boards.set(item.id,board);
 });
 }
 const schedule=(force=false)=>{
 cancelAnimationFrame(raf);
 raf=requestAnimationFrame(()=>render(force));
 };
 resize=new ResizeObserver(()=>schedule(false));resize.observe(container);
 theme=new MutationObserver(()=>schedule(true));theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
 render(true);
 }
 init().catch(()=>{if(!cancelled)say("Не удалось открыть холст. Список доступен ниже.")});
 return ()=>{cancelled=true;cancelAnimationFrame(raf);resize?.disconnect();theme?.disconnect();drawing.current?.stage.destroy();drawing.current=null};
 },[open,signature,board,boards,item.id]);
 function update(next,message){boards.set(item.id,next);setBoard(next);edit("");say(message)}
 function download(){
 try{
 const link=document.createElement("a");
 link.href=drawing.current.stage.toDataURL({pixelRatio:2});
 link.download="psy-case-"+item.id+".png";link.click();say("Карта подготовлена в формате PNG.");
 }catch{say("Карта пока недоступна. Повторите попытку.")}
 }
 return <section className="case-map" aria-label="Доска формулировки случая (КАРТА)">
 <button className="secondary-button" aria-expanded={open} onClick={()=>toggle(!open)}>Визуальная карта случая <span aria-hidden="true">{open?"−":"+"}</span></button>
 {open&&<><h2>Доска формулировки случая (КАРТА)</h2>
 <p>Перетащите карточки или выберите пункт списка и перемещайте его стрелками. На карте показаны выдержки. Заметки сохраняются до перезагрузки страницы.</p>
 <div ref={host} className="map-host" aria-hidden="true"/>
 <ol>{nodes.map(({title,text},i)=><li key={i}><button onKeyDown={e=>{if(e.key.startsWith("Arrow")){e.preventDefault();drawing.current?.move(i,e.key)}}} onClick={()=>say(title+" — используйте стрелки для перемещения.")}><b>{title}</b> · {text}</button></li>)}</ol>
 <div className="map-actions"><input aria-label="Текст заметки" placeholder="Текст заметки" maxLength={90} value={note} onChange={e=>edit(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();e.currentTarget.nextElementSibling.click()}}}/>
 <button className="secondary-button" disabled={!note.trim()} onClick={()=>update({...board,notes:[...board.notes,{title:"Заметка",text:note.trim()}]},"Заметка добавлена.")}>Добавить заметку</button>
 <button className="secondary-button" onClick={()=>update({notes:[],positions:[]},"Исходная схема восстановлена.")}>Сбросить схему</button>
 <button className="primary-button" onClick={download}>Скачать карту случая (PNG)</button></div>
 <div role="status" aria-live="polite">{status}</div></>}
 </section>
}
