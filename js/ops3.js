/* =====================================================================
   ОПЕРАЦИИ: экран выбора, запуск, кольца в небе, задание на стекле и итог.
   Что происходит в самой операции, решает ops.js.
   ===================================================================== */
import*as T from'three';
import{R,U,clamp,lerp,TAU,D2R,smooth}from'./util.js';
import{$,M,V,scene,fx,craft,extra}from'./world.js';
import{PIL,start as pilStart,stop as pilStop}from'./pilot3.js';
const{PL,FT,MS}=R,BED={КП:'room',Оператор:'room',Беркут:'jet',ПВО:'pvo'},OUT={hurt:'Ваш самолёт подбили.',fuel:'Топливо кончилось раньше, чем задание.',town:'Город остался без света.',vip:'Борт, который вы охраняли, сбит.',hij:'Захваченный рейс дошёл до города.',un:'Здание ООН не выдержало ударов.'};
const st=id=>(S.ops&&S.ops[id]||[0,0]),sum=()=>OPS.reduce((n,o)=>n+st(o.id)[0],0),stars=n=>`<span class="ost" role="img" aria-label="звёзд ${n} из 3">${[0,1,2].map(i=>`<i class="${i<n?'on':''}">${ICO.star}</i>`).join('')}</span>`,time=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
/* первые две открыты сразу, каждая следующая после любой новой пройденной */
const done=()=>OPS.filter(o=>st(o.id)[0]).length,open=i=>i<done()+2||adm();
export const label=()=>`${OPS.length} вылетов за штурвалом${sum()?`, звёзд ${sum()} из ${OPS.length*3}`:''}`;

const PAY3=[.7,1,1.4],pd=()=>S.set.pd==null?1:clamp(Math.round(S.set.pd),0,2);
export const setPd=v=>{S.set.pd=clamp(+v,0,2);save()};
/* ---------- экраны ---------- */
export function list(){
  if(G.mode!=='title')leave();enter('ops',list);const e=win('ops','Операции',`<p class="lead">Короткие боевые вылеты: вы сами ведёте истребитель. Самолёт дадут, а можно взять свой из ангара вместе с купленными улучшениями.</p><ol class="opl">${OPS.map((o,i)=>{const s=st(o.id),ok=open(i);return`<li><button data-a="opb" data-i="${i}" ${ok?'':'disabled'}><span class="im"></span><b>${o.n}</b>${stars(s[0])}<small>${ok?o.d:'Откроется, когда пройдёте ещё одну операцию.'}</small><em>${ok?`${ICO.coin}${num(s[0]?Math.round(o.pay*.35):o.pay)}${s[0]?`, лучшее время ${time(s[1])}`:''}`:''}</em></button></li>`}).join('')}</ol>`);
  e.querySelectorAll('.im').forEach((x,i)=>x.append(pic(OPS[i].pic,OPS[i].pic==='I96P'?'GOV':'',210)))}
export function brief(i,ty){
  i=+i;const o=OPS[i];if(!o)return;enter('opb',()=>brief(i,ty));ty=ty||o.ty;const own=[...new Set(S.fleet.map(f=>f.ty))].filter(k=>k!==o.ty).sort((a,b)=>FT[b].c-FT[a].c),s=st(o.id),row=k=>`<button data-a="opt" data-i="${i}" data-k="${k}" aria-pressed="${k===ty}"><span class="im"></span><b>${PL[k].s}</b><small>${k===o.ty?'дадут на вылет':'ваш'}, ${FT[k].ms+2*(S.up.rack||0)} ${MS[FT[k].mi].n}</small></button>`;
  const e=win('opb',o.n,`<div class="opv"><div class="big3"></div><div><p class="lead">${o.d}</p><p>${R.REG[o.r].n}, ${clockOf(o.clock)}. Награда ${num(o.pay)} монет за три звезды${s[0]?`, за повтор ${num(Math.round(o.pay*.35))}`:''}.</p>${s[0]?`<p>Ваш результат: ${stars(s[0])} за ${time(s[1])}</p>`:''}</div></div><h3>Сложность</h3><div class="opd">${PDIF.map((p,q)=>`<button data-a="oppd" data-v="${q}" data-i="${i}" data-k="${ty}" aria-pressed="${q===pd()}"><b>${p.n}</b><small>${p.d}</small><em>${PAY3[q]<1?'награда меньше':PAY3[q]>1?'награда больше':'обычная награда'}</em></button>`).join('')}</div><h3>На чём летим</h3><div class="opp">${[o.ty,...own].map(row).join('')}</div>`,{});
  const f=document.createElement('footer');f.innerHTML=`<button class="big" data-a="opgo" data-i="${i}" data-k="${ty}" data-first><b>На вылет</b></button>`;e.querySelector('.sheet').append(f);e.querySelector('.big3').append(pic(o.pic,o.pic==='I96P'?'GOV':'',420));e.querySelectorAll('.opp .im').forEach((x,k)=>x.append(pic([o.ty,...own][k],'',110)));f.querySelector('button').focus({preventScroll:true})}
export function go(i,ty,from=0){from=+from||0;
  i=+i;const D=OPS[i];Snd.start();if(G.mode!=='title')leave();const d=opDuty(i,ty||D.ty,S.up,0,from);d.o.ty3=ty||D.ty;begin(S.n,d);G.hp=null;G.B.hf=null;setT3(D.n);
  const w=()=>{if(G.d!==d||G.mode!=='play')return;if(G.B.busy||!M.world||M.world.d!==d){setTimeout(w,60);return}if(pilStart(d.F[0])){G.d.op.t=0}};G.pause=false;w()}
const setT3=n=>{const e=$('#shN');if(e)e.textContent=n};
/* ---------- события операции ---------- */
let tmR=0;
export function on(e){
  const o=G.d&&G.d.op;if(!o)return;if(e.key==='say'){Snd.say('O:'+e.id,{pr:e.pr||2.4,ttl:7,bed:BED[e.who]||'cab',key:'op'+e.who});log(e.who==='Беркут'?'Беркут, 07':e.who,e.s,e.pr>2.9?'bad':e.who==='КП'?'me':'');return}
  if(e.key==='ring'){const r=e.r;Snd.tone(784+o.n*70,0,.22,.09,'triangle');Snd.tone(1174+o.n*90,.07,.3,.07,'triangle');for(let i=0;i<26;i++){const a=i/26*TAU,n=dirOf(r),x=Math.cos(a)*r.r,y=Math.sin(a)*r.r;fx.add({x:r.x+n.z*x,y:r.y+y,z:r.z-n.x*x,vx:n.z*x*.9,vy:y*.9,vz:-n.x*x*.9,life:.7,s0:.09,s1:.02,c:[1,.86,.35],a:1,add:1,drag:2})}return}
  if(e.key==='end'){const d=G.d;clearTimeout(tmR);Snd.play(e.win?'win':'fail');if(!e.win)log('КП','Задание сорвано. Возвращайся, разберём ошибки.','bad'),Snd.say('O:x1',{pr:3,ttl:6,bed:'room'});tmR=setTimeout(()=>{if(G.d!==d||G.mode!=='play')return;const C=window.CINE,h=C.last();if(e.win&&C.RP.auto&&h)C.play(h,()=>{if(G.d===d&&G.mode==='play')result(o)});else result(o)},e.win?900:2300)}}
function result(o){
  const w=o.end===1,D=o.D,was=st(D.id),n=w?o.st:0,t=o.t;let pay=0,first=!was[0];if(w){const k=[.7,.85,1][n-1];pay=Math.round(D.pay*k*(first?1:.35));if(!first&&n>was[0])pay=Math.round(D.pay*(k-[.7,.85,1][was[0]-1])+D.pay*.35);pay=Math.round(pay*PAY3[pd()]);S.coins+=pay;S.ops=S.ops||{};S.ops[D.id]=[Math.max(was[0],n),Math.round((was[1]?Math.min(was[1],t):t)*10)/10];save()}
  const f=o.f,kl=f.kills;window.GOAL3.end(w,0,1);G.mode='over';G.menu=0;pilStop();G.hp=null;$('#toast').className='';rings([]);const nx=OPS.findIndex((x,i)=>i>o.k&&!st(x.id)[0]&&open(i)),show=()=>{enter('opr',show);win('res'+(w?'':' lose'),w?'Операция выполнена':'Операция сорвана',`<div class="opend">${w?stars(n):''}<h3>${D.n}</h3>${w?`<p class="lead">${n===3?'Чисто сработано.':n===2?'Хорошо, но можно лучше.':'Справились, хоть и на грани.'}</p><p class="ntk">${ICO.coin}<b>+${num(pay)}</b> ${plural(pay,'монета','монеты','монет')}</p>`:`<p class="lead">${OUT[o.why]||'Задание не выполнено.'}</p>`}<dl><div><dt>Время</dt><dd>${time(t)}</dd></div><div><dt>Сбито</dt><dd>${kl}</dd></div><div><dt>Осталось ракет</dt><dd>${f.ms}</dd></div>${f.xg?`<div><dt>Опыт Беркута</dt><dd>+${f.xg}</dd></div>`:''}${f.upd?`<div><dt>Новое звание</dt><dd>${window.JAM3.rank(f.xp).toLowerCase()}</dd></div>`:''}${was[1]?`<div><dt>Лучшее время</dt><dd>${time(Math.min(was[1],w?t:9999))}</dd></div>`:''}</dl></div><footer>${w&&nx>=0?`<button class="big" data-a="opb" data-i="${nx}" data-first><b>Дальше: ${OPS[nx].n}</b></button><button data-a="opgo" data-i="${o.k}" data-k="${G.d.o.ty3}">Ещё раз</button>`:!w&&o.cp>0?`<button class="big" data-a="opgo" data-i="${o.k}" data-k="${G.d.o.ty3}" data-f="${o.cp}" data-first><b>Продолжить с этого места</b></button><button data-a="opgo" data-i="${o.k}" data-k="${G.d.o.ty3}">С начала</button>`:`<button class="big" data-a="opgo" data-i="${o.k}" data-k="${G.d.o.ty3}" data-first><b>Ещё раз</b></button>`}${!w&&pd()>0?`<button data-a="opeasy" data-i="${o.k}" data-k="${G.d.o.ty3}" data-f="${o.cp||0}">Сделать легче и продолжить</button>`:''}<button data-a="ops">К операциям</button><button data-a="home3">На главную</button></footer>`,{b:' '})};show()}
/* пауза внутри операции */
export function menu(){if($('#om'))return;hold(true);const o=G.d.op,e=document.createElement('div');e.id='om';e.innerHTML=`<div class="box"><h2>${o.D.n}</h2><p>${o.goal}</p><button class="big" data-k="0"><b>Продолжить</b></button><button data-k="1">Начать заново</button><button data-k="2">Управление</button><button data-k="3">Выйти к операциям</button></div>`;document.body.append(e);const f=k=>{e.remove();if(k!==2)hold(false);if(k===1)go(o.k,G.d.o.ty3);else if(k===2){hold(false);window.PIL3.card()}else if(k===3){G.mode='over';pilStop();rings([]);list()}};e.onclick=x=>{const b=x.target.closest('button');if(b)f(+b.dataset.k)};e.go=()=>f(0);e.querySelector('button').focus()}

/* ---------- кольца ---------- */
const gr=new T.Group,RG=new Map,geo=new T.TorusGeometry(1,.035,10,56),mt=new T.MeshBasicMaterial({color:'#ffd84a',transparent:true,opacity:.95,toneMapped:false}),mt2=new T.MeshBasicMaterial({color:'#e8f6ff',transparent:true,opacity:.4,toneMapped:false,depthWrite:false});scene.add(gr);let RL=[];
const dirOf=r=>r.d||(r.d=new T.Vector3(0,0,-1));
function rings(L){if(L===RL&&L.length===RG.size)return;RL=L;const s=new Set(L);for(const[r,m]of RG)if(!s.has(r)){gr.remove(m);RG.delete(r)}let p=PIL.f?{x:PIL.f.x,z:PIL.f.y,y:.6}:null;L.forEach((r,i)=>{if(!RG.has(r)){const a=i?L[i-1]:p||L[1]||r,b=L[i+1]||r,d=new T.Vector3(b.x-a.x,(b.y-a.y)*.4,b.z-a.z);if(d.lengthSq()<1e-6)d.set(1,0,0);r.d=d.normalize();const m=new T.Mesh(geo,mt2);m.position.set(r.x,r.y,r.z);m.scale.setScalar(r.r);m.lookAt(r.x+d.x,r.y+d.y,r.z+d.z);gr.add(m);RG.set(r,m)}})}
export function tick(){const o=G.d&&G.d.op;rings(o&&!o.end?o.rings:[]);if(o&&o.rings[0]){const m=RG.get(o.rings[0]);for(const x of RG.values())x.material=mt2;if(m){m.material=mt;m.scale.setScalar(o.rings[0].r*(1+.05*Math.sin(U.t.value*6)))}}}

/* ---------- задание на стекле ---------- */
export function draw(c,W,H,k,tx,plate){
  const o=G.d.op,cx=W/2;if(!o)return;tx(o.goal,cx,80*k,19,'#fff','center',700);if(o.sub)tx(o.sub,cx,102*k,14,'#ffe9a8');let y=(o.sub?138:128)*k;
  if(o.tm!=null){const l=o.tm<15,s=`0:${String(Math.ceil(o.tm)).padStart(2,'0')}`;tx(o.tm>=60?time(Math.ceil(o.tm)):s,cx-(o.of?46*k:0),y,38,l&&U.t.value*4%1<.5?'#ff6a57':'#ffe04f','center',700);if(o.of)tx(`${o.n} из ${o.of}`,cx+52*k,y+2*k,22,'#fff','center',700);y+=34*k}else if(o.of){tx(`${o.n} из ${o.of}`,cx,y-4*k,25,'#ffe04f','center',700);y+=28*k}
  if(o.leak){tx(`прорвалось: ${o.leak}`,cx,y,14.5,'#ff9d8f');y+=22*k}
  const bar=(v,n,col)=>{const w=280*k,h=9*k,x=cx-w/2;tx(n,cx,y,13.5,'#dbe9f2');c.fillStyle='rgba(5,18,28,.66)';c.beginPath();c.roundRect(x-2,y+10*k,w+4,h+4,6);c.fill();c.fillStyle=col;c.beginPath();c.roundRect(x,y+12*k,Math.max(2,w*clamp(v,0,1)),h,4);c.fill();y+=36*k};
  if(o.bar!=null)bar(o.bar,'Держитесь перед ним','#ffe04f');if(o.vip&&o.vip.hp3!=null&&o.vip.st==='fly'&&o.bar==null&&(o.vip.hp3<100||o.D.id==='gov'))bar(o.vip.hp3/100,`${o.D.id==='gov'?'Борт номер один':'Рейс'}: ${Math.ceil(o.vip.hp3)} %`,o.vip.hp3>60?'#7fe8b4':o.vip.hp3>30?'#ffb65c':'#ff6a57')}
window.OP3={setPd,pd,PAY3,list,brief,go,on,menu,label,result,rings};
