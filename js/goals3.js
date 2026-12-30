/* =====================================================================
   ЦЕЛИ ИГРОКА: приказы дня на главном экране, медали, асы, серия над
   картой, условия перед сменой и подсказка «что дальше» после неё.
   ===================================================================== */
import{R,clamp}from'./util.js';
import{$,setT}from'./world.js';
import{PIL}from'./pilot3.js';
const{PL,FT}=R,st=()=>S.st||(S.st={}),val=s=>s==='aces'?ACES.filter(a=>S.aces&&S.aces[a.id]).length:s==='ops'?OPS.filter(o=>S.ops&&S.ops[o.id]&&S.ops[o.id][0]).length:st()[s]||0;
/* приказы: новый день, новые три. Невыполненные просто сменяются, наказания нет */
function day(){const k=dayKey();if(!S.day||S.day[0]!==k)S.day=[k,0,0,0,0];return S.day}
const orders=()=>ordersOf(day()[0]);
let q=[],busy=0;
/* награды показываем по одной, чтобы успеть прочитать */
function pop(cls,a,b){q.push([cls,a,b]);if(!busy)show()}
function show(){const x=q.shift(),e=$('#gl3');if(!x||!e){busy=0;if(e)e.className='';return}busy=1;e.innerHTML=`<i>${x[0]==='md'?ICO.star:ICO.coin}</i><b>${x[1]}</b><span>${x[2]}</span>`;e.className='on '+x[0];Snd.play('star');setTimeout(()=>{e.className='';setTimeout(show,260)},3600)}
/* счётчик вырос: проверяем приказы и медали */
export function add(s,n=1,max){
  if(!S)return;const t=st();if(max)t[s]=Math.max(t[s]||0,n);else t[s]=(t[s]||0)+n;const d=day();
  orders().forEach((o,i)=>{if(o[0]!==s||d[i+1]<0)return;d[i+1]=max?Math.max(d[i+1],n):d[i+1]+n;if(d[i+1]>=o[1]){d[i+1]=-1;S.coins+=o[3];t.ord=(t.ord||0)+1;pop('or',`Приказ выполнен: +${o[3]}`,o[2]);if(d[1]<0&&d[2]<0&&d[3]<0&&!d[4]){d[4]=1;S.coins+=300;pop('or','Все приказы дня: ещё +300','Завтра будут новые')}}});medals();save()}
export function medals(){S.md=S.md||{};for(const m of MEDALS)if(!S.md[m[0]]&&val(m[3])>=m[4]){S.md[m[0]]=1;S.coins+=m[5];pop('md',`Медаль «${m[1]}»`,`Награда: +${num(m[5])}`)}}

/* ---------- события ---------- */
export function on(e){
  if(G.mode!=='play')return e.k==='goal3'||e.k==='ace3'||e.k==='egg3';const d=G.d;
  if(e.k==='egg3'){add('egg');return true}
  if(e.k==='goal3'){if(d.o.net)return true;if(e.key==='st')add(e.s);else if(e.key==='ser'){chip(e.n,e.k);if(SERIES.some(s=>s[0]===e.n)){Snd.play('good');G.B.fx.push({k:'pop',x:0,y:0,s:`Серия ${e.n}: монеты ×${String(e.k).replace('.',',')}`,ok:1,a:0,l:2.4})}add('ser',e.n,1)}else if(e.key==='break'){chip(0,1);toast(`Серия из ${e.n} прервана.`,'bad',2200)}return true}
  if(e.k==='ace3'){const t=e.t;if(e.key==='in'){Snd.play('warn');toast(`Ас «${t.nm3}» в небе, ${PL[t.ty].s}. Награда ${t.bn3}. ${ACES.find(a=>a.id===t.ac3).d}`,'bad',6500);log('Радар',`Узнаю почерк. Это «${t.nm3}».`,'bad')}else if(e.key==='kill'){S.aces=S.aces||{};S.aces[t.ac3]=(S.aces[t.ac3]||0)+1;pop('md',`Ас «${t.nm3}» сбит`,`Награда ${t.bn3}`);add('ace')}else if(e.key==='gone')log('Радар',`«${t.nm3}» ушёл. Он ещё вернётся.`,'bad');return true}
  if(e.k==='stunt'&&e.f&&(e.ok||e.near)&&!d.o.net)add('dodge');if(e.k==='man'&&e.key==='kill'&&e.gun)add('gun');if(e.k==='man'&&e.key==='top'&&e.t)add('top');if(e.k==='h'&&e.key==='go')add('save');return false}
/* конец смены и операции */
export function end(win,bad,op){if(!win){medals();return}if(op)add('op');else{add('shift');if(!bad)add('perf')}}
/* серия над картой */
let ct=0;function chip(n,k){const e=$('#sr3');if(!e)return;const nx=SERIES.find(s=>s[0]>n);e.hidden=n<2;setT(e.children[0],`Серия ${n}`);setT(e.children[1],k>1?`монеты ×${String(k).replace('.',',')}`:nx?`ещё ${nx[0]-n} до ×${String(nx[1]).replace('.',',')}`:'');e.className=k>1?'hot':'';clearTimeout(ct)}
export const reset=()=>{const e=$('#sr3');if(e)e.hidden=true};

/* ---------- экраны ---------- */
const bar=(v,n)=>`<i class="xb"><i style="width:${Math.round(clamp(v/n,0,1)*100)}%"></i></i>`;
export function dayH(){const d=day();return`<div id="day3"><h3>Приказы дня</h3><ul>${orders().map((o,i)=>{const v=d[i+1],ok=v<0;return`<li class="${ok?'ok':''}"><span>${o[2]}</span><em>${ok?'выполнен':`${v} из ${o[1]}`}</em>${bar(ok?1:v,ok?1:o[1])}<small>${ICO.coin}${o[3]}</small></li>`}).join('')}</ul><p>${d[4]?'Все три выполнены, приходите завтра за новыми.':'За все три ещё 300 монет. Завтра приказы сменятся.'}</p></div>`}
export function list(){if(G.mode!=='title')leave();enter('md3',list);const got=MEDALS.filter(m=>S.md&&S.md[m[0]]).length;win('md3','Медали и асы',`<p class="lead">Медалей ${got} из ${MEDALS.length}. За каждую платят один раз.</p><ol class="mdl">${MEDALS.map(m=>{const ok=S.md&&S.md[m[0]],v=val(m[3]);return`<li class="${ok?'ok':''}"><i>${ICO.star}</i><div><b>${m[1]}</b><span>${m[2]}</span>${ok?'<small>получена</small>':`${bar(v,m[4])}<small>${v} из ${m[4]}, награда ${num(m[5])}</small>`}</div></li>`}).join('')}</ol><h3>Чужие асы</h3><ol class="mdl ac">${ACES.map(a=>{const n=S.aces&&S.aces[a.id]||0;return`<li class="${n?'ok':''}"><span class="im"></span><div><b>${n||S.n>=a.f?a.n:'Неизвестный'}</b><span>${n||S.n>=a.f?a.d:`Впервые прилетит после смены ${a.f}.`}</span><small>${n?`сбит ${n} ${plural(n,'раз','раза','раз')}`:'ещё летает'}, награда ${a.b}</small></div></li>`}).join('')}</ol>`).querySelectorAll('.ac .im').forEach((e,i)=>e.append(pic(ACES[i].ty,'',130)))}
/* время суток: в смене можно оставить её собственное, в бесконечном режиме по умолчанию день. Запоминается отдельно для каждой карты */
export const timeB=(inf,r)=>{const t=r==='a'?-1:tmOf(r,inf);return(inf?[]:[[0,'как в смене']]).concat([[1,'день'],[2,'закат'],[3,'ночь']]).map(([v,n])=>`<button data-a="tm3" data-v="${inf?'te':'tm'},${r},${v}" aria-pressed="${(inf&&!t?1:t)===v}">${n}</button>`).join('')};
export const timeH=(inf,r)=>`<div class="seg2 lv"><span>Время</span>${timeB(inf,r)}<small class="tmn">только для карты «${R.REG[r].n}»</small></div>`;
/* нажали кнопку времени: в окне смены, в бесконечном режиме или в настройках */
export function setTime(s){const[k,r,v]=s.split(','),L=r==='a'?R.REG.map((_,i)=>i):[+r];for(const i of L){S.set[k+i]=+v;if(r==='a')S.set['te'+i]=+v||1}save();Snd.play('ui');if($('.st3')){SET3.again();return}const o=G.next&&G.next.o;if(o&&o.inf)infB(G.next.def.r);else brief(o&&o.idx!=null?o.idx:S.n,1)}
/* условия перед сменой */
export function condH(){const b=S.set.cn||0,s=COND.reduce((a,c,i)=>a+(b>>i&1?c.b:0),0);return`<h3>Условия смены ${s?`<em class="cnb">монет на ${Math.round(s*100)} % больше</em>`:'<em>по желанию, за них платят больше</em>'}</h3><div class="cnd">${COND.map((c,i)=>`<button data-a="cn3" data-v="${i}" aria-pressed="${!!(b>>i&1)}"><b>${c.n}</b><small>${c.d}</small><em>+${Math.round(c.b*100)} %</em></button>`).join('')}</div>`}
/* что дальше: ближайшая покупка, звание лётчика и медаль, до которой рукой подать */
export function next(){const L=[],own=new Set(S.fleet.map(f=>f.ty)),f=Object.keys(FT).filter(k=>!own.has(k)&&!FT[k].uq&&FT[k].c>S.coins).sort((a,b)=>FT[a].c-FT[b].c)[0];if(f)L.push([PL[f].s,S.coins,FT[f].c,`ещё ${num(FT[f].c-S.coins)} монет`]);
  const m=MEDALS.filter(m=>!(S.md&&S.md[m[0]])).map(m=>[m,val(m[3])/m[4]]).sort((a,b)=>b[1]-a[1])[0];if(m)L.push([`Медаль «${m[0][1]}»`,val(m[0][3]),m[0][4],`${val(m[0][3])} из ${m[0][4]}`]);const d=day(),i=orders().findIndex((o,i)=>d[i+1]>=0);if(i>=0){const o=orders()[i];L.push(['Приказ дня',d[i+1],o[1],o[2]])}
  return L.length?`<div class="nx3"><h3>Что дальше</h3>${L.map(x=>`<div><b>${x[0]}</b><span>${x[3]}</span>${bar(x[1],x[2])}</div>`).join('')}</div>`:''}
window.GOAL3={timeH,timeB,setTime,on,add,end,dayH,list,condH,next,reset,medals,day,orders};
