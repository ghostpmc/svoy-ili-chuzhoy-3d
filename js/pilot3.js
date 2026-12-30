/* =====================================================================
   ЗА ШТУРВАЛ: камера за хвостом или в кабине, прицел, приборы, мышь,
   клавиши и звук. Как самолёт летает и стреляет, решает pilot.js.
   ===================================================================== */
import*as T from'three';
import{R,U,clamp,lerp,TAU,D2R,smooth}from'./util.js';
import{$,setT,M,V,scene,cam,fx,craft,extra,fov,shift}from'./world.js';
import{C,near,chase,home}from'./board3.js';import{draw as opDraw,tick as opTick,menu as opMenu}from'./ops3.js';import{noise as jamNoise,press as jamPress,rank as rank3}from'./jam3.js';
const{PL,KIND,MS,STUNT,dAng,brg,dst,n360}=R,v0=new T.Vector3,v1=new T.Vector3,v2=new T.Vector3,F3=new T.Vector3,Q3=new T.Quaternion;
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
/* cm: камера. 0 спокойная (горизонт не кренится, нет тряски, края темнеют на вираже), 1 обычная, 2 живая */
export const PIL={on:0,f:null,d:null,cab:0,z:1,inv:LS('sic3d-inv')==='1'?1:0,cm:/^[012]$/.test(LS('sic3d-cam')||'')?+LS('sic3d-cam'):0};
const CM=[{r:0,rc:.3,sh:0,f:[54,56],y:4.4,p:.72,mx:78,z:1.22},{r:.1,rc:.7,sh:.4,f:[56,60],y:5.6,p:.84,mx:150,z:1.05},{r:.2,rc:1.05,sh:1,f:[56,63],y:6.5,p:.9,mx:999,z:1}];
const K={k:new Set,mx:0,my:0,key:0,gun:0,look:0},S3={h:0,p:0,sh:0,t:0,msg:null,hit:0,pop:null,gt:0,vp:0,rw:0,lk:0,au:0,sl:0,arm:0};
const HUD='#d5ffe8',RED='#ff6a57',YEL='#ffe04f',BLU='#8fd4ff',DK='rgba(5,18,28,.62)';
const km=d=>{const v=d*10;return(v<10?v.toFixed(1).replace('.',','):String(Math.round(v)))+' км'},mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const say=(id,pr=2.7,ttl=1.6)=>{if(window.VP&&VP.idx||typeof VP!=='undefined'&&VP.idx)Snd.say('R0:'+id,{pr,radio:false,ttl,key:'rita'})};
const msg=(s,col=YEL,t=2.4)=>{S3.msg={s,col,t,t0:t}};

/* ---------- сесть и встать ---------- */
export function start(f){
  const d=G.d;if(!d||G.mode!=='play'||PIL.on)return false;const no=s=>{Snd.play('no');toast(s,'bad');return false};
  if(G.tut)return no('Сначала закончите обучение: за штурвал можно со следующей смены.');const er=d.manGo(f);if(er)return no(`Борт ${f.no}: ${er}.`);
  const L=M.world.land,cl=(v,m)=>clamp(v,-m,m);d.gnd3=(x,y,h,far)=>{const s=Math.sin(h*D2R),c=-Math.cos(h*D2R);let m=L.over(x,y,h,far)||0;for(let i=0;i<5;i++){const q=far*i/4,v=L.G(cl(x+s*q,34),cl(y+c*q,19));if(v>m)m=v}return m};
  if(f.st==='start')craft.kill('f'+f.i);Object.assign(PIL,{on:1,f,d,z:1});Object.assign(S3,{h:-f.h*D2R,p:0,msg:null,hit:0,pop:null,t:0,sl:0,arm:0,n0:f.ms});K.k.clear();K.mx=V.W/2;K.my=V.H/2;K.key=K.gun=K.look=0;
  C.mode='pilot';C.o3=f;C.site=null;C.look=null;S3.pos=cam.position.clone();S3.mix=1;document.body.classList.remove('chase','touring');document.body.classList.add('pilot');$('#cine').hidden=true;const pk=$('#pk');if(pk)pk.remove();shift(0,0);
  if(G.spd!==1)speed(1);G.fly=null;if(!d.o.auto&&!d.op)G.dep=new Deputy(d,d.o.net?{react:3.4,raid:0}:{});
  Snd.start();eng.on(f.ty);if(G.sel&&!G.sel.site&&!G.sel.B&&d.live(G.sel)&&!G.sel.esc)d.manAim(f,G.sel);drain();if(!LS('sic3d-pil')){LS('sic3d-pil','1');card(1)}else if(f.st==='air')msg('Управление у вас',HUD,2.6);return true}
export function stop(){
  if(!PIL.on)return;const f=PIL.f,d=PIL.d,live=G.mode==='play'&&d===G.d;PIL.on=0;PIL.f=null;if(f&&f.ctl)d.manOff(f,'');document.body.classList.remove('pilot','cab');eng.off();K.k.clear();G.dep=null;if(S3.sl){G.slow=1;S3.sl=0}const q=$('#ph');if(q)q.remove();fov(42);C.mode='map';C.fly=0;C.look=null;
  if(!live){home();G.B.fit();return}G.B.fit();const e=craft.of(f);if(e){C.x=e.x;C.z=e.z;C.y=e.y}if(e&&f.st==='air'){C.sw=1;chase(f);C.sw=0}else{C.tx=C.x;C.tz=C.z;C.td=12;C.dist=6;G.B.lim()}drain();G.dirty=1;hud(1)}
/* выбор самолёта */
export function pick(){
  if(PIL.on){stop();return}const o=$('#pk');if(o){o.remove();return}const d=G.d;if(!d||G.mode!=='play'||G.menu)return;Snd.play('ui');
  if(C.mode==='chase'&&C.o3&&C.o3.S&&C.o3.no&&d.F.includes(C.o3)&&(C.o3.st==='air'||C.o3.st==='ready')){start(C.o3);return}
  if(!d.F.length){toast('У вас пока нет истребителей. Купите первый в ангаре.','bad');return}
  const ok=f=>!f.ctl&&!f.hurt&&!f.fire&&!f.g&&(f.st==='ready'&&!(f.b.rw>0)||f.st==='air'||f.st==='start'||f.st==='roll'),rank=f=>(ok(f)?0:100)+(f.st==='air'?f.t?0:1:f.st==='ready'?2:3)-(G.sel&&f.t===G.sel?5:0),L=d.F.slice().sort((a,b)=>rank(a)-rank(b));
  const e=document.createElement('div');e.id='pk';e.innerHTML=`<div class="box"><header><h2>За штурвал</h2><button class="tb">Закрыть</button></header><p>Выберите истребитель. Пока вы летите, за пультом сидит сменщик: он разбирает остальные цели и берёт за них половину монет. Лично сбитая цель стоит в полтора раза дороже.</p><div class="pkl"></div></div>`;const w=e.querySelector('.pkl');
  for(const f of L){const b=document.createElement('button');b.disabled=!ok(f);b.innerHTML=`<span class="im"></span><b>${PL[f.ty].s}</b><span class="no">${f.no}</span><small>${f.st==='ready'&&!(f.b.rw>0)?'взлетит с базы «'+f.b.n+'»':STF(f,false)}</small><small>${f.cs}, ${rank3(f.xp).toLowerCase()}</small><small class="k">${MS[f.S.mi].n}: ${f.ms}, до ${num(Math.round(f.vm/15*36000/10)*10)} км/ч</small>`;b.querySelector('.im').append(pic(f.ty,'',120));b.onclick=()=>{e.remove();start(f)};w.append(b)}
  e.querySelector('.tb').onclick=()=>e.remove();e.onclick=x=>{if(x.target===e)e.remove()};document.body.append(e);const b=w.querySelector('button:not(:disabled)');if(b)b.focus()}
/* что делает каждая фигура */
export const FIGT={boc:'бросок вбок, в ту сторону, куда ведёте мышь',mav:'кувырок на месте: ракета мимо, враг с хвоста впереди',cob:'тормоз: враг с хвоста проскочит вперёд. От ракеты не спасёт',kul:'переворот через хвост с броском вверх',pet:'большая петля вверх',kol:'свеча, зависание и соскальзывание вниз',hrb:'быстрый разворот назад. От ракеты не спасёт',lst:'плоское вращение с броском вниз',chk:'петля почти на месте с уходом вверх'};
const figH=(ty,r)=>{let h='';for(const w of[0,1])for(const q of'ZXCVBN'){const k=figOf(ty,q,w);if(k&&(!w||k!==figOf(ty,q,0)))h+=r(w?['W',q]:[q],`<b>${STUNT[k].n}</b>: ${FIGT[k]}`)}return h};
/* памятка по управлению */
export function card(first){
  if($('#ph'))return;const p=!G.pause&&!G.d.o.net;if(p)hold(true);const e=document.createElement('div');e.id='ph';const r=(k,t)=>`<div><dt>${k.map(x=>`<kbd>${x}</kbd>`).join('')}</dt><dd>${t}</dd></div>`;
  e.innerHTML=`<div class="box"><h2>За штурвалом</h2><p>Самолёт летит туда, куда вы ведёте мышь. Наведите нос на цель, дождитесь захвата и пускайте ракету.</p><dl>${r(['Мышь'],'курс и высота, можно и стрелками')}${r(['W'],'форсаж: быстрее, но топливо уходит вдвое скорее')}${r(['S'],'тормозной щиток')}${r(['Правая кнопка','Пробел'],'пуск ракеты, когда цель захвачена')}${r(['Левая кнопка'],'пушка, вблизи и точно по цели')}${r(['Q'],'ловушки против ракеты, которая идёт за вами')}${figH(PIL.f?PIL.f.ty:'SU57',r)}${r(['E'],'любая фигура: лётчик выберет сам, а уйдёт туда, куда ведёте мышь')}${r(['R'],'погоня: самолёт сам идёт за целью, вы только стреляете')}${r(['Tab'],'следующая цель')}${r(['G'],'посмотреть на цель, пока держите')}${r(['L'],'приказать чужому идти за вами на посадку')}${G.d.up.jam?r(['J'],'включить станцию помех над городами'):''}${r(['K'],'вид из кабины')}${r(['Esc'],'отдать управление лётчику и вернуться за пульт')}</dl><p class="sm">Своих и неопознанных сбивать нельзя: подойдите ближе, и лётчик рассмотрит борт. Памятку откроет клавиша H, повтор попадания Y, снимок O.</p><button class="big"><b>${first?'Полетели':'Дальше'}</b></button></div>`;
  const go=()=>{e.remove();if(p)hold(false);Snd.start();if(PIL.f&&!eng.n)eng.on(PIL.f.ty)};e.querySelector('button').onclick=go;e.go=go;document.body.append(e);e.querySelector('button').focus()}

/* ---------- мышь и клавиши ---------- */
const own=e=>PIL.on&&!(e.target&&e.target.closest&&e.target.closest('#ph,#pk,#om,#screen'));
const O={capture:true};
addEventListener('pointermove',e=>{if(!own(e))return;if(Math.hypot(e.clientX-K.mx,e.clientY-K.my)>2)K.key=0;K.mx=e.clientX;K.my=e.clientY;e.stopImmediatePropagation()},O);
addEventListener('pointerdown',e=>{if(!own(e))return;e.preventDefault();e.stopImmediatePropagation();if(G.pause)return;if(e.button===0)K.gun=1;else if(e.button===2)shoot();else if(e.button===1)K.look=1},O);
addEventListener('pointerup',e=>{if(!PIL.on)return;if(e.button===0)K.gun=0;if(e.button===1)K.look=0;if(own(e))e.stopImmediatePropagation()},O);
for(const n of['dblclick','click','auxclick'])addEventListener(n,e=>{if(own(e)){e.preventDefault();e.stopImmediatePropagation()}},O);
addEventListener('contextmenu',e=>{if(PIL.on)e.preventDefault()},O);
addEventListener('wheel',e=>{if(!own(e))return;e.preventDefault();e.stopImmediatePropagation();PIL.z=clamp(PIL.z*Math.exp(e.deltaY*.001),.55,3.2)},{capture:true,passive:false});
addEventListener('blur',()=>{K.k.clear();K.gun=K.look=0});
addEventListener('keyup',e=>{if(!PIL.on)return;K.k.delete(e.code);if(e.code==='KeyG')K.look=0;e.stopImmediatePropagation()},O);
addEventListener('keydown',e=>{
  if(!PIL.on||e.ctrlKey||e.altKey||e.metaKey)return;const k=e.code,h=$('#ph')||$('#om');e.stopImmediatePropagation();if(!/^F\d/.test(k))e.preventDefault();
  if(h){if(k==='Escape'||k==='KeyH'||h.id==='ph'&&(k==='Enter'||k==='Space'))h.go();else if(k==='Enter'||k==='Space'){const b=document.activeElement;if(b&&h.contains(b))b.click();else h.go()}else if(k==='Tab'||/^Arrow/.test(k)){const L=[...h.querySelectorAll('button')],i=L.indexOf(document.activeElement);L[(i+(e.shiftKey||k==='ArrowUp'||k==='ArrowLeft'?-1:1)+L.length)%L.length].focus()}return}if(e.repeat)return;
  if(G.pause){if(k==='Escape'&&!PIL.d.op){hold(false);stop()}else if(k==='KeyP'||k==='Space'||k==='Enter')hold(false);return}
  K.k.add(k);if(/^(Arrow|KeyA|KeyD)/.test(k))K.key=1;
  if(k==='Escape'){PIL.d.op?opMenu():stop()}else if(k==='Space'||k==='Enter')shoot();else if(k==='KeyQ')flare();else if(k==='KeyE')stunt();else if(/^Key[ZXCVBN]$/.test(k))figKey(k[3]);else if(k==='KeyR')follow3();else if(k==='Tab'||k==='KeyT')next(e.shiftKey?-1:1);else if(k==='KeyG')K.look=1;else if(k==='KeyL')lead();else if(k==='KeyJ')jamPress();else if(k==='KeyK'){PIL.cab^=1;document.body.classList.toggle('cab',!!PIL.cab)}else if(k==='KeyP')hold(true);else if(k==='KeyH')card()},O);
function shoot(){const f=PIL.f,d=PIL.d;if(!f||!f.ctl)return;const r=d.manFire(f);if(!r){S3.sh=Math.max(S3.sh,.22);drain();return}
  if(r==='не опознан'){msg('Цель не опознана. Нажмите ещё раз, если уверены',YEL,3);Snd.play('lid')}else if(r==='там люди'){msg('Там люди, стрелять нельзя',RED);Snd.play('no')}else if(r==='нет ракет'){msg('Ракеты кончились. Осталась пушка',RED);Snd.play('no');say('ammo')}else if(r==='нет захвата'){const q=f.ctl.q;msg(q&&q.d>d.manR(f)?`Далеко: захват с ${Math.round(d.manR(f)*10)} км`:'Держите цель в центре, идёт захват',YEL,1.6);Snd.play('no')}else if(r==='нет цели'){next(1);if(!f.ctl.t)msg('Целей рядом нет',HUD,1.6)}}
function flare(){if(PIL.d.manFlare(PIL.f))drain();else drain()}
function stunt(){const f=PIL.f;if(PIL.d.manStunt(f)){S3.sh=.3;drain()}else if(f.st==='air')msg(`Фигура будет готова через ${Math.ceil(f.ctl.sc)} с`,HUD,1)}
/* фигуры: у каждой своя клавиша, с зажатой W у V, B и N другая */
const wKey=()=>K.k.has('KeyW')||K.k.has('ShiftLeft')||K.k.has('ShiftRight')?1:0;
function figKey(q){if(q==='X'){top3();return}const f=PIL.f,[er,k]=PIL.d.manFig(f,q,wKey());drain();if(er){if(f.st==='air'){msg(`${STUNT[k].n}: ${er}`,YEL,1.8);Snd.play('no')}}else S3.sh=.3}
function top3(){const r=PIL.d.manTop(PIL.f);drain();if(r){msg(r==='сзади никого нет'?'«Топ Ган» нужен, когда враг рядом':'«Топ Ган»: '+r,YEL,2);Snd.play('no')}}
function follow3(v){const m=PIL.f&&PIL.f.ctl;if(!m)return;m.as=v==null?m.as?0:1:v;m.hand=0;K.ax=K.mx;K.ay=K.my;msg(m.as?'Погоня: самолёт сам идёт за целью':'Управление у вас',HUD,2);Snd.play('ui')}
function lead(){const r=PIL.d.manLead(PIL.f);drain();if(r){msg(r[0].toUpperCase()+r.slice(1),YEL,2);Snd.play('no')}else msg('Идёт за вами на посадку',BLU,2.4)}
/* цели по важности: сначала чужие рядом и по курсу, потом неопознанные, свои не нужны */
function order(){const f=PIL.f,d=PIL.d;if(!f||!f.ctl)return[];return d.T.filter(t=>t.st==='fly'&&!t.dep&&!t.esc&&t.k!=='rid'&&t.k!=='bal'&&!(t.verdict==='pass'&&!foe(t))&&!(t.seen&&KIND[t.k].fr&&!t.br)&&!(t.seen&&KIND[t.k].ha)&&!(t.k==='gov')).map(t=>{const q=d.nose(f,t);return[t,q.d*(1+Math.abs(q.az)/110)*(foe(t)?.45:t.known?2:1)+(t.by&&t.by!==f?3:0)]}).sort((a,b)=>a[1]-b[1]).map(a=>a[0])}
function next(k){const L=order(),m=PIL.f.ctl;if(!L.length){if(m)PIL.d.manAim(PIL.f,null);return}const i=L.indexOf(m.t);PIL.d.manAim(PIL.f,L[i<0?0:(i+k+L.length)%L.length]);Snd.play('ui');S3.au=0}

/* ---------- события правил ---------- */
export function on(e){
  const f=PIL.f;if(e.k!=='man'){if(PIL.on&&f){
      if(e.k==='hit'&&e.f===f){S3.hit=.5;const q=dst(f,e);if(q<3.4&&!PIL.d.o.net&&!CALM&&!S3.sl){S3.sl=.85;G.slow=.34}S3.pop={s:'Есть попадание!',col:YEL,t:1.8,t0:1.8}}
      else if(e.k==='efire'&&e.f===f){S3.rw=0;say('msl',2.9,2);msg('По нам пуск!',RED,2)}
      else if(e.k==='eflare'){const o=craft.of(e.t);if(o){G.B.flares(e.t);if(o.d<5)Snd.play('flares')}if(e.f===f&&e.ok)msg('Ловушки увели ракету',YEL,1.8)}
      else if(e.k==='score'&&/лично$/.test(e.text||''))S3.pop={s:`Цель сбита, +${e.co}`,col:'#a8f3b6',t:2.6,t0:2.6};
      else if(e.k==='stunt'&&e.f===f&&!e.top)S3.pop={s:STUNT[e.fig].n+'!',col:HUD,t:1.5,t0:1.5};
      else if(e.k==='hurt'&&e.f===f){S3.sh=1;G.B.flash=1}}return}
  if(e.f!==f&&e.key!=='off')return;const k=e.key;
  if(k==='dmg'){S3.sh=e.gun?.25:.8;S3.hurt=e.gun?.5:1;if(!e.gun){G.B.flash=.7;Snd.play('hit');msg(`Попадание! Прочность ${Math.ceil(e.hp)} %`,RED,2.4)}}
  else if(k==='top'){S3.pop={s:'«Топ Ган»!',col:YEL,t:2.2,t0:2.2};if(!PIL.d.o.net&&!CALM&&(e.t||e.r)){S3.sl=S3.s0=3.6}Snd.burner(f.i,f.ty,0)}else if(k==='cob')msg('Он проскочил вперёд. Огонь!',YEL,2.4);else if(k==='self')msg('Лётчик вывернулся сам!',YEL,2.4);else if(k==='top2'){if(f.ctl&&f.ctl.t)msg('Он перед вами. Огонь!',YEL,2)}
  else if(k==='ammo'){msg('Ракеты кончились. Осталась пушка',YEL,2.6);say('ammo')}else if(k==='noflr'){msg('Ловушек больше нет. Спасёт фигура: '+[...'ZXVBN'].filter(q=>figOf(f.ty,q,0)&&figOf(f.ty,q,0)!=='hrb').join(' '),RED,2.2);Snd.play('no')}else if(k==='tough'){msg('Попали, но он держится. Ещё одну!',YEL,2.6)}else if(k==='slip'){msg('Увернулись виражом!','#a8f3b6',2.2)}else if(k==='own'){msg('Прекратить огонь, это свои!',RED,3);Snd.play('alarm')}
  else if(k==='off'){if(e.why==='hurt'||e.why==='burn'){G.B.flash=1;toast(`Борт ${e.f.no} подбит. Лётчик тянет на базу.`,'bad',5000)}else if(e.why==='fuel')toast(`У борта ${e.f.no} кончается топливо, лётчик уводит его на базу.`,'bad',4500)}}

/* ---------- кадр: ввод, камера, звук ---------- */
function input(rd){
  const m=PIL.f.ctl,H=V.H;let x=0,y=0;const kx=(K.k.has('ArrowRight')||K.k.has('KeyD')?1:0)-(K.k.has('ArrowLeft')||K.k.has('KeyA')?1:0),ky=(K.k.has('ArrowUp')?1:0)-(K.k.has('ArrowDown')?1:0);
  // нос идёт туда, куда смотрит луч через курсор: навёл на цель, и самолёт сам на неё выйдет
  // пока камера подлетает от карты, луч мыши ещё ни на что не указывает: летим прямо
  if(S3.mix>.12&&!kx&&!ky){m.ix*=.9;m.iy+=(.04-m.iy)*.2;m.burn=m.brk=m.gun=0;return}
  // погоня: курс ведёт самолёт, за игроком газ и оружие. Резкое движение мыши возвращает управление
  if(m.as){if(kx||ky||Math.hypot(K.mx-K.ax,K.my-K.ay)>110)follow3(0);else{const w=K.k.has('KeyW')||K.k.has('ShiftLeft'),s=K.k.has('KeyS');m.hand=w||s?1:0;if(m.hand){m.burn=w?1:0;m.brk=s?1:0}m.gun=K.gun||K.k.has('KeyF')?1:0;return}}
  if(!K.key){let X=K.mx-V.W/2,Y=K.my-H/2;const l=Math.hypot(X,Y),R_=H*.4,q=l<H*.016?0:l>R_?R_/l:1;X*=q;Y*=PIL.inv?-q:q;v0.set((V.W/2+X)/V.W*2-1,1-(H/2+Y)/H*2,.5).unproject(cam).sub(cam.position).normalize();x=clamp(dAng(PIL.f.h,Math.atan2(v0.x,-v0.z)/D2R)/24,-1,1);y=clamp(Math.asin(clamp(v0.y,-1,1))/PMAX,-1,1)}else y=m.p/PMAX*.9;
  if(kx)x=kx;if(ky)y=ky*.75;const k=1-Math.exp(-rd*(K.key?7:22));m.ix+=(x-m.ix)*k;m.iy+=(y-m.iy)*k;m.burn=K.k.has('KeyW')||K.k.has('ShiftLeft')||K.k.has('ShiftRight')?1:0;m.brk=K.k.has('KeyS')?1:0;m.gun=K.gun||K.k.has('KeyF')?1:0}
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
/* возвращает false, если режим кончился: тогда камеру ведёт карта */
export function camera(B,rd){
  const f=PIL.f;if(!f||!f.ctl||G.mode!=='play'||G.d!==PIL.d||'serv ready taxi land'.includes(f.st)){stop();return false}const e=craft.of(f);if(!e)return true;const m=f.ctl,air=f.st==='air'&&!!m.go,on=!G.pause;S3.t+=rd;if(on)input(rd);
  if(S3.sl>0){S3.sl-=rd;if(S3.sl<=0){S3.sl=0;G.slow=1;S3.s0=0}else if(S3.s0){const k=Math.min(smooth(0,.8,S3.sl),smooth(0,.25,S3.s0-S3.sl));G.slow=lerp(1,.5,k)}}
  // цель выбирается сама, если прежней уже нет
  if(on&&air&&m.t&&m.t.seen&&!foe(m.t)&&!(PIL.d.op&&PIL.d.op.mark===m.t)){S3.fr=(S3.fr||0)+rd;if(S3.fr>2.6){S3.fr=0;PIL.d.manAim(f,null)}}else S3.fr=0;
  if(on&&air&&!m.t){S3.au+=rd;if(S3.au>.7){S3.au=0;const o=PIL.d.op,L=o&&o.mark&&o.mark.st==='fly'?[o.mark]:order().filter(t=>foe(t)||!o&&PIL.d.nose(f,t).d<6);if(L[0])PIL.d.manAim(f,L[0])}}
  const cm=CM[PIL.cm],S=e.len*Math.max(1,e.ls||1),h=-f.h*D2R,kh=1-Math.exp(-rd*(air?cm.y:3.4)),lm=cm.mx*D2R*rd,oh=S3.h;S3.h+=clamp(wrap(h-S3.h)*kh,-lm,lm);S3.p+=clamp((lerp(S3.p,air?m.p:.05,1-Math.exp(-rd*(PIL.cm?5.5:3.6)))-S3.p),-lm,lm);S3.vr=lerp(S3.vr||0,rd>0?Math.abs(wrap(S3.h-oh))/rd/D2R:0,1-Math.exp(-rd*5));
  let yaw=S3.h,pit=S3.p*cm.p;const g=v2.set(lerp(e.x,e.g.position.x,e.mo?.6:1),lerp(e.y,e.g.position.y,e.mo?.6:1),lerp(e.z,e.g.position.z,e.mo?.6:1));
  if(K.look&&m.t){const q=craft.of(m.t);if(q){const dx=q.x-g.x,dz=q.z-g.z,dy=q.y-g.y;S3.ly=wrap(Math.atan2(-dx,-dz)-yaw);S3.lp=Math.atan2(dy,Math.hypot(dx,dz))-pit}}else S3.ly=S3.lp=0;
  S3.lx=lerp(S3.lx||0,S3.ly||0,1-Math.exp(-rd*6));S3.lq=lerp(S3.lq||0,S3.lp||0,1-Math.exp(-rd*6));yaw+=S3.lx;pit+=S3.lq;const tv=m.mv&&m.mv.w==='top'?m.mv:null;if(tv)S3.ts=Math.sign(tv.sd)||1;S3.tz=lerp(S3.tz||0,tv&&tv.u<.86?1:0,1-Math.exp(-rd*(tv?3.4:2.2)));if(!K.look)yaw+=(S3.ts||1)*S3.tz*[.1,.3,.5][PIL.cm];
  F3.set(-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit));const cab=PIL.cab&&air,D=cab?0:S*2.3*PIL.z*cm.z*(1+S3.tz*.42+(f.burn?.12*PIL.cm/2:0)),up=cab?S*.075:S*.6*Math.sqrt(PIL.z);
  if(cab)v1.copy(g).addScaledVector(F3,S*.12);else v1.copy(g).addScaledVector(F3,-D);v1.y+=up;const L=M.world.land,gr=L.G(clamp(v1.x,-34,34),clamp(v1.z,-19,19))+.05;if(v1.y<gr)v1.y=gr;
  // первые мгновения камера подлетает от прежнего места
  if(S3.mix>0){S3.mix=Math.max(0,S3.mix-rd/1.1);const k=smooth(0,1,S3.mix);v1.lerp(S3.pos,k)}
  if(S3.sh>0)S3.sh=Math.max(0,S3.sh-rd*.9);const q=(CALM?0:cm.sh)*S*((f.burn?.0035:.001)+S3.sh*.035+(m.fg?.006:0));v1.x+=(Math.random()-.5)*q;v1.y+=(Math.random()-.5)*q;v1.z+=(Math.random()-.5)*q;
  cam.position.copy(v1);v0.copy(v1).addScaledVector(F3,9);if(S3.tz>.01&&!cab)v0.lerp(v2,S3.tz*.7);if(S3.mix>0)v0.lerp(g,smooth(0,1,S3.mix));cam.lookAt(v0);if(air)cam.rotateZ(clamp(-m.w/PIL.d.manW(f),-1,1)*(cab?cm.rc:cm.r));if(!PIL.cm)G.shake=0;
  fov(lerp(cam.fov,air?cm.f[f.burn?1:0]-(K.look?8:0):50,1-Math.exp(-rd*2.6)));C.x=g.x;C.z=g.z;C.y=g.y;C.dist=Math.max(.6,cam.position.distanceTo(g));near(cab?.012:D*.12);if(on)sound(f,m,rd);return true}
/* после того как машины расставлены: в кабине свой самолёт не виден, очередь и пар с крыльев */
export function after(g,rd){
  const f=PIL.f,e=f&&craft.of(f);if(!e||!f.ctl)return;if(g>0)for(const t of PIL.d.T)if(t.fg3>0){t.fg3-=g;const q=craft.of(t);if(q){const a=t.h*D2R,s=()=>(Math.random()-.5)*.6;for(let i=0;i<2;i++)fx.add({x:q.x+Math.sin(a)*q.len*.5,y:q.y,z:q.z-Math.cos(a)*q.len*.5,vx:Math.sin(a)*10+s(),vy:(e.y-q.y)*8+s(),vz:-Math.cos(a)*10+s(),life:.12,s0:.026,s1:.02,c:[1,.45,.3],a:1,add:1})}}const m=f.ctl;opTick();if(PIL.cab&&m.go)e.g.visible=false;if(G.pause||g<=0||f.st!=='air')return;const S=e.len*(e.ls||1),p=e.g.position;Q3.copy(e.g.quaternion);F3.set(0,0,-1).applyQuaternion(Q3);
  if(m.fg){S3.gt-=rd;while(S3.gt<=0){S3.gt+=.034;const o=v0.set(S*.05,-S*.01,-S*.45).applyQuaternion(Q3),s=()=>(Math.random()-.5)*.5;fx.add({x:p.x+o.x,y:p.y+o.y,z:p.z+o.z,vx:F3.x*11+s(),vy:F3.y*11+s(),vz:F3.z*11+s(),life:.13,s0:.026,s1:.02,c:[1,.82,.42],a:1,add:1});if(Math.random()<.5)fx.add({x:p.x+o.x,y:p.y+o.y,z:p.z+o.z,vx:F3.x*f.v,vy:F3.y*f.v,vz:F3.z*f.v,life:.07,s0:.06,s1:.02,c:[1,.7,.3],a:.9,add:1})}
    const t=m.hitT,q=t&&craft.of(t);if(q){S3.hit=.12;for(let i=0;i<2;i++)fx.add({x:q.x+(Math.random()-.5)*q.len*.5,y:q.y+(Math.random()-.5)*.03,z:q.z+(Math.random()-.5)*q.len*.5,vx:(Math.random()-.5)*.9,vy:Math.random()*.6,vz:(Math.random()-.5)*.9,life:.22,s0:.05,s1:.01,c:[1,.72,.3],a:1,add:1});fx.add({x:q.x,y:q.y,z:q.z,vx:0,vy:.03,vz:0,life:1.1,s0:.03,s1:.16,c:[.3,.3,.32],a:.4})}}
  // на крутом вираже с крыльев срывается пар
  const w=Math.abs(m.w)/PIL.d.manW(f);if(w>.72&&f.v>.42){S3.vp-=rd;if(S3.vp<=0){S3.vp=.028;for(const s of[-1,1]){const o=v0.set(s*.3*S,0,.12*S).applyQuaternion(Q3);fx.add({x:p.x+o.x,y:p.y+o.y,z:p.z+o.z,vx:0,vy:0,vz:0,life:.42,s0:S*.03,s1:S*.1,c:[.96,.97,1],a:.24*(w-.6)*2})}}}}

/* ---------- звук кабины ---------- */
const eng={n:null,gun:null,
  gunBuf(){if(this.gun)return this.gun;const a=Snd.a,sr=a.sampleRate,P=Math.round(sr/25),n=P*12,b=this.gun=a.createBuffer(1,n,sr),d=b.getChannelData(0);let q=0;for(let i=0;i<n;i++){const j=i%P,k=j/P,w=Math.random()*2-1;q+=(w-q)*.38;d[i]=Math.tanh((q*2.6*Math.exp(-k*6)+Math.sin(TAU*88*j/sr*(1-.3*k))*1.1*Math.exp(-k*7))*1.5)*.8}return b},
  on(ty){this.off();if(!Snd.a||Snd.v.fx<=0)return;const a=Snd.a,J=JETS[ty]||JETS.MG29,N=(k,o)=>Snd.node(k,o),src=(b,to,g)=>{const s=N('BufferSource',{buffer:b,loop:true}),e=N('Gain',{gain:0});s.connect(to?to:e);if(to)to.connect(e);e.connect(Snd.m);s.start();return{s,g:e,f:to}};
    const r=src(Snd.roarBuf(),N('BiquadFilter',{type:'lowpass',frequency:700,Q:.5})),w=src(Snd.nb,N('BiquadFilter',{type:'bandpass',frequency:760,Q:.5})),u=src(this.gunBuf(),N('BiquadFilter',{type:'lowpass',frequency:2600,Q:.4})),o=N('Oscillator',{type:'triangle',frequency:J.w*.45}),og=N('Gain',{gain:0});Snd.chain(o,og,Snd.m);o.start();this.n={r,w,u,o:{s:o,g:og},J}},
  off(){const n=this.n;this.n=null;if(!n)return;const t=Snd.a.currentTime;for(const k of['r','w','u','o'])try{n[k].g.gain.setTargetAtTime(0,t,.12);n[k].s.stop(t+1)}catch(x){}},
  set(p,v,k=.12){p.setTargetAtTime(v,Snd.a.currentTime,k)}};
function sound(f,m,rd){
  const n=eng.n,a=Snd.a;if(!n){if(a&&Snd.v.fx>0&&a.state==='running')eng.on(f.ty);return}const v=clamp(f.v/1.1,0,1),b=f.burn&&f.st==='air'?1:0,air=f.st==='air';eng.set(n.r.s.playbackRate,n.J.p*(b?1.02:m.brk?.7:.82));eng.set(n.r.f.frequency,b?3300:air?900:1500);eng.set(n.r.g.gain,(b?.34:air?.17:.24)*n.J.g);eng.set(n.w.f.frequency,520+v*1500);eng.set(n.w.g.gain,air?.035+v*.075+Math.abs(m.w)/700:0);eng.set(n.o.s.frequency,n.J.w*(b?.62:m.brk?.36:.46));eng.set(n.o.g.gain,air?.012:.02);eng.set(n.u.g.gain,m.fg?.42:0,.012);
  if(!air||!m.go)return;S3.lk-=rd;S3.rw-=rd;
  // захват: писк чаще и чаще, потом ровный тон
  if(m.zone&&m.t){if(S3.lk<=0){const on=m.lk>=1;S3.lk=on?.085:lerp(.3,.11,m.lk);Snd.tone(on?1820:1240,0,on?.07:.045,on?.03:.026,'square')}if(m.lk>=1&&!S3.arm){S3.arm=1;if(m.t.seen&&foe(m.t))say('lock',2.2,.8)}}else if(m.lk<.4)S3.arm=0;
  // ракета рядом: чем ближе, тем чаще
  const L=PIL.d.E.filter(x=>x.f===f&&!x.g);if(L.length&&S3.rw<=0){const d=Math.min(...L.map(x=>dst(x,f)));S3.rw=clamp(d*.14,.07,.42);Snd.tone(d<1.5?990:760,0,.06,.075,'square')}
  if(m.low&&!(S3.al>S3.t)){S3.al=S3.t+2.6;say('alt',2.8,1)}if(f.fuel<22&&!m.fw){m.fw=1;say('fuel',2.6,3);msg('Топлива на 20 секунд',YEL,3)}if(m.out===1&&!PIL.d.op&&!(S3.ed>S3.t)){S3.ed=S3.t+7;say('edge',2.4,1.4)}}

/* ---------- приборы ---------- */
export function draw(B,rd){
  const c=B.c,W=V.W,H=V.H,f=PIL.f,d=PIL.d;if(!f||!f.ctl)return;const m=f.ctl,cx=W/2,cy=H/2,air=f.st==='air'&&!!m.go,k=clamp(H/900,.82,1.25);
  const ln=(p,col=HUD,w=2)=>{for(const[s,q]of[[DK,w+2.4],[col,w]]){c.strokeStyle=s;c.lineWidth=q;c.beginPath();p();c.stroke()}},tx=(s,x,y,z,col=HUD,al='center',w=600)=>B.text(s,x,y,z*k,col,{w,al,lw:3.4,edge:'rgba(5,18,28,.8)'}),pj=(x,y,z)=>B.scr(v0.set(x,y,z)),plate=(x,y,w,h)=>{c.fillStyle='rgba(8,24,37,.66)';c.beginPath();c.roundRect(x,y,w,h,9*k);c.fill()};
  c.lineCap='round';c.lineJoin='round';if(S3.msg&&(S3.msg.t-=rd)<=0)S3.msg=null;if(S3.pop&&(S3.pop.t-=rd)<=0)S3.pop=null;S3.hit=Math.max(0,S3.hit-rd);
  if(PIL.cab&&air)frame3(c,W,H);
  // спокойная камера: на вираже края темнеют, а чёрточки горизонта всегда ровные, глазу есть за что держаться
  S3.hurt=Math.max(0,(S3.hurt||0)-rd*1.6);if(air&&PIL.cm===0){S3.vg=lerp(S3.vg||0,clamp(((S3.vr||0)-14)/52,0,1),1-Math.exp(-rd*4));if(S3.vg>.02){const g=c.createRadialGradient(cx,cy,H*.34,cx,cy,W*.56);g.addColorStop(0,'rgba(6,16,24,0)');g.addColorStop(1,`rgba(6,16,24,${.78*S3.vg})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
    const hy=v1.set(cam.position.x-Math.sin(S3.h)*8,cam.position.y,cam.position.z-Math.cos(S3.h)*8).project(cam),Y=(-hy.y*.5+.5)*H;if(Y>90&&Y<H-110){c.globalAlpha=.5;ln(()=>{for(const s of[-1,1]){c.moveTo(cx+s*H*.24,Y);c.lineTo(cx+s*H*.36,Y)}},HUD,1.6);c.globalAlpha=1}}
  if(!air){if(f.st==='start'){tx('Запускаем двигатели',cx,H*.2,24,'#fff','center',700);tx(String(Math.max(1,Math.ceil(f.tm))),cx,H*.2+44*k,40,YEL,'center',700)}else tx('Разбег',cx,H*.2,26,'#fff','center',700);return}
  B.places();
  const e=craft.of(f),P=e.g.position,nx=Math.sin(f.h*D2R)*Math.cos(m.p),nz=-Math.cos(f.h*D2R)*Math.cos(m.p),ny=Math.sin(m.p),gn=pj(P.x+nx*3,P.y+ny*3,P.z+nz*3),near3=m.t&&m.q&&m.q.d<1.7;
  // нос самолёта: сюда бьёт пушка
  const gx=gn[0],gy=gn[1],gr=(near3||m.fg?17:12)*k;ln(()=>{c.arc(gx,gy,gr*.36,0,TAU);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){c.moveTo(gx+a*gr*.8,gy+b*gr*.8);c.lineTo(gx+a*gr*1.6,gy+b*gr*1.6)}},S3.hit>0?RED:HUD,2);
  if(S3.hit>0)ln(()=>{for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.moveTo(gx+a*gr*.7,gy+b*gr*.7);c.lineTo(gx+a*gr*1.5,gy+b*gr*1.5)}},'#fff',2.4);
  // куда ведём мышью
  if(!K.key){const x=K.mx-cx,y=K.my-cy,l=Math.hypot(x,y),R_=H*.4,q=l>R_?R_/l:1,X=cx+x*q,Y=cy+y*q;c.globalAlpha=.55;ln(()=>{c.moveTo(cx+x*q*.1,cy+y*q*.1);c.lineTo(X,Y)},HUD,1.2);c.globalAlpha=1;ln(()=>c.arc(X,Y,8*k,0,TAU),HUD,2.2)}
  // машины вокруг
  const seenT=[];for(const t of d.T){if(t.st!=='fly'&&t.st!=='fall')continue;const q=craft.of(t);if(!q||!q.v)continue;const me=t===m.t,s=B.scr(v0.copy(q.v)),D=cam.position.distanceTo(q.v);if(!me&&(D>15||s[2]))continue;const bad=foe(t),fr=t.seen&&(KIND[t.k].fr||KIND[t.k].ha)&&!t.br||t.esc||t.dep||t.verdict==='pass'&&!bad,col=t.st==='fall'?'#ffb65c':bad?RED:fr?BLU:t.k==='gov'?BLU:'#ffffff',r=clamp(q.len*(q.sc||1)*craft.px/D*.62,me?15:9,H*.3);seenT.push({t,q,s,D,col,bad,fr});if(s[2])continue;
    const X=s[0],Y=s[1];if(X<-60||X>W+60||Y<-60||Y>H+60)continue;c.globalAlpha=me?1:fr?.55:.9;const a=r*.42;ln(()=>{for(const[i,j]of[[1,1],[-1,1],[1,-1],[-1,-1]]){c.moveTo(X+i*r,Y+j*(r-a));c.lineTo(X+i*r,Y+j*r);c.lineTo(X+i*(r-a),Y+j*r)}},me?YEL:col,me?2.8:1.8);
    if(!me&&(D<6||bad)){tx(t.st==='fall'?'падает':nameOf(t),X,Y-r-11*k,12.5,col);tx(km(dst(f,t)),X,Y+r+11*k,11.5,col)}c.globalAlpha=1}
  // выбранная цель: подпись, захват, стрелка, если она вне экрана
  const t=m.t,S=t&&seenT.find(o=>o.t===t);if(t&&S&&m.q){const{s,col}=S,q=m.q,r=clamp(S.q.len*(S.q.sc||1)*craft.px/S.D*.62,15,H*.3),off=s[2]||s[0]<40||s[0]>W-40||s[1]<70||s[1]>H-90,own=t.town&&t.goal==='town'?t.town.n:'',lt=d.left(t);
    const L1=nameOf(t),L2=t.st==='fall'?'падает':!t.seen?m.id>0?`осмотр ${Math.round(m.id*100)} %`:q.d<1.5?'поверните к нему нос':'не опознан, подойдите ближе':t.refused?'не подчиняется':foe(t)?own?`цель: ${own}${lt<90?', '+Math.round(lt)+' с':''}`:'чужой':KIND[t.k].n;
    if(!off){const X=s[0],Y=s[1],z=r+13*k;tx(L1,X,Y-z-29*k,16,foe(t)?'#ffb3a6':'#fff','center',700);tx(L2,X,Y-z-12*k,12.5,foe(t)?'#ffb3a6':'#dbe9f2');tx(km(q.d),X,Y+z+5*k,14,YEL,'center',700);
      if(m.lk>0&&f.ms>0){const on=m.lk>=1;ln(()=>c.arc(X,Y,z*(on?1:1.5-.5*m.lk),-Math.PI/2,-Math.PI/2+TAU*m.lk),on?RED:YEL,on?3.4:2.4);if(on&&(S3.t*5%1<.7))tx('Захват! Пуск',X,Y+z+24*k,15,RED,'center',700)}
      if(!t.seen&&m.id>0){c.globalAlpha=.9;ln(()=>c.arc(X,Y,z,-Math.PI/2,-Math.PI/2+TAU*m.id),BLU,3);c.globalAlpha=1}}
    else{let X=s[0]-cx,Y=s[1]-cy;const l=Math.hypot(X,Y)||1,R_=H*.33;X=X/l*R_;Y=Y/l*R_;const a=Math.atan2(Y,X);c.save();c.translate(cx+X,cy+Y);c.rotate(a);c.beginPath();c.moveTo(20*k,0);c.lineTo(-9*k,-11*k);c.lineTo(-3*k,0);c.lineTo(-9*k,11*k);c.closePath();c.lineWidth=3.4;c.strokeStyle=DK;c.stroke();c.fillStyle=YEL;c.fill();c.restore();const tx_=cx+X*.84,ty_=cy+Y*.84;tx(L1,tx_,ty_-8*k,14,foe(t)?'#ffb3a6':'#fff','center',700);tx(km(q.d),tx_,ty_+9*k,13,YEL)}}
  // ракеты, которые идут по нам
  let mn=9,near4=null;for(const x of d.E){if(x.f!==f||x.g)continue;const D=d.rd3(x,f);if(D<mn){mn=D;near4=x}const q=craft.mm&&craft.mm.get(x),y=q&&q.y!=null?q.y:P.y,s=pj(x.x,y,x.y);let X=s[0]-cx,Y=s[1]-cy;const l=Math.hypot(X,Y)||1,R_=Math.min(H*.24,s[2]?1e9:l),bl=S3.t*(D<1.5?7:4)%1<.62;if(!bl)continue;X=X/l*R_;Y=Y/l*R_;const a=Math.atan2(Y,X);c.save();c.translate(cx+X,cy+Y);c.rotate(a);c.beginPath();c.moveTo(26*k,0);c.lineTo(-10*k,-14*k);c.lineTo(-10*k,14*k);c.closePath();c.lineWidth=4;c.strokeStyle=DK;c.stroke();c.fillStyle=RED;c.fill();c.restore();tx(km(D),cx+X*.8,cy+Y*.8,13,'#ffd2c8','center',700)}
  if(mn<9){const now=mn<1.6;tx(now?f.fl>0?'Сейчас! Q':'Сейчас! E':'За вами ракета',cx,H*.36,now?28:21,RED,'center',700);tx(now?f.fl>0?'ловушки или фигура: '+[...'ZXVBN'].filter(q=>figOf(f.ty,q,0)&&figOf(f.ty,q,0)!=='hrb'&&!(q==='X'&&m.tc>0)).join(' ')+'':'ведите мышь туда, куда уйти':`${km(mn)}. ${f.fl>0?'Готовьте ловушки':'Крутой вираж поперёк её собьёт'}`,cx,H*.36+27*k,14.5,'#ffd2c8')}
  else if(m.tail>0||topGun(f.ty)&&m.tc<=0&&d.T.some(t=>t.duel===f&&t.st==='fly'&&dst(t,f)<2.3&&Math.abs(dAng(f.h,brg(f.x,f.y,t.x,t.y)))>115)){const tg=topGun(f.ty)&&m.tc<=0;tx(m.tail>0?'Он у вас на хвосте!':'Враг заходит сзади',cx,H*.36,m.tail>0?23:19,RED,'center',700);tx(tg?'X: «Топ Ган», пропустить его вперёд':m.sc<=0&&canFig(f.ty,'cob')?'C: кобра, пропустить его вперёд':'Крутой вираж или фигура',cx,H*.36+27*k,tg?17:14.5,tg?YEL:'#ffd2c8','center',700)}else if(m.low)tx('Земля! Вверх!',cx,H*.36,26,RED,'center',700);else if(m.out===2)tx('Край района, разворачиваемся',cx,H*.36,19,YEL,'center',700);else if(m.out===1)tx('Впереди край района',cx,H*.36,17,YEL);
  if(S3.msg){c.globalAlpha=clamp(S3.msg.t/.4,0,1);tx(S3.msg.s,cx,H*(d.op?.235:.175),19,S3.msg.col,'center',700);c.globalAlpha=1}
  if(m.as)tx('Погоня, R вернёт управление',cx,H*.8,14,YEL,'center',700);if(S3.pop){const p=S3.pop,a=clamp(p.t/.5,0,1);c.globalAlpha=a;tx(p.s,cx,H*.27,30+8*smooth(p.t0-.25,p.t0,p.t),p.col,'center',700);c.globalAlpha=1}
  if(G.pause&&!$('#ph'))tx('Пауза. Клавиша P продолжит',cx,H*.42,28,'#fff','center',700);
  // лента курса
  {const y=30*k,w=300*k,g=6.2*k;plate(cx-w-8,y-19*k,w*2+16,46*k);c.save();c.beginPath();c.rect(cx-w,y-19*k,w*2,50*k);c.clip();for(let a=Math.ceil((f.h-50)/10)*10;a<=f.h+50;a+=10){const x=cx+(a-f.h)*g,n=n360(a),L=Math.round(n)%30===0;c.strokeStyle=HUD;c.globalAlpha=L?.95:.5;c.lineWidth=L?2:1.4;c.beginPath();c.moveTo(x,y+13*k);c.lineTo(x,y+(L?21:18)*k);c.stroke();if(L)tx({0:'С',90:'В',180:'Ю',270:'З'}[Math.round(n)%360]||String(Math.round(n)),x,y+2*k,Math.round(n)%90?13:16,HUD,'center',700)}c.globalAlpha=1;
    const mk=(o,col)=>{const a=dAng(f.h,brg(f.x,f.y,o.x,o.y)),x=cx+clamp(a*g,-w+7,w-7);c.fillStyle=col;c.beginPath();c.moveTo(x,y+15*k);c.lineTo(x-6*k,y+26*k);c.lineTo(x+6*k,y+26*k);c.closePath();c.fill()};mk(f.b,BLU);if(t)mk(t,YEL);for(const x of d.E)if(x.f===f&&!x.g)mk(x,RED);c.restore();ln(()=>{c.moveTo(cx,y-15*k);c.lineTo(cx,y-8*k)},'#fff',2.4)}
  // скорость слева, высота справа
  {const y=cy,X=cx-H*.47,Y=cx+H*.47,kh=Math.round(f.v/15*36000/10)*10,al=Math.round(f.alt/50)*50;tx(num(kh),X,y,27,HUD,'right',700);tx('км/ч',X+7*k,y+2*k,13,HUD,'left');tx(f.burn?'форсаж':m.brk?'щиток':'крейсерская',X,y+25*k,13.5,f.burn?'#ffb65c':'rgba(213,255,232,.8)','right');tx('М '+(f.v/.4958).toFixed(2).replace('.',','),X,y-25*k,14,f.v>.4958?'#fff':'rgba(213,255,232,.8)','right');
    tx(num(al),Y,y,27,m.low?RED:HUD,'left',700);tx('м',Y+c.measureText(num(al)).width+6*k,y+2*k,13,HUD,'left');const vs=Math.sin(m.p)*f.v;tx(vs>.05?'набор':vs<-.05?'снижение':'горизонт',Y,y+25*k,13.5,'rgba(213,255,232,.8)','left');tx('перегрузка '+(m.gf||1).toFixed(1).replace('.',','),Y,y-25*k,14,m.gf>6.5?'#ffb65c':'rgba(213,255,232,.8)','left')}
  // оружие и топливо
  {const N=5+(d.up.jam?1:0),w=104*N*k,h=50*k,x=cx-w/2,y=H-h-14*k,cw=w/N;plate(x,y,w,h);const cell=(i,a,b,col='#fff',dim)=>{const X=x+cw*(i+.5);tx(b,X,y+17*k,i?18:17,col,'center',700);tx(a,X,y+36*k,12,dim||'#a8c0cf')};
    cell(0,MS[f.S.mi].n,f.ms?`${f.ms} ${plural(f.ms,'ракета','ракеты','ракет')}`:'пусто',f.ms?m.lk>=1?RED:'#fff':RED,m.cd>0?YEL:0);cell(1,'пушка',String(Math.round(m.gn)),m.gn>0?m.fg?YEL:'#fff':RED);cell(2,'ловушки, Q',String(f.fl),f.fl?'#fff':RED);cell(3,'топливо',mmss(Math.max(0,f.fuel)),f.fuel<22?RED:f.fuel<45?YEL:'#fff');{const hp=Math.max(0,Math.ceil(m.hp));cell(4,'прочность',hp+' %',S3.hurt>.1||hp<35?RED:hp<70?YEL:'#a8f3b6')}if(d.up.jam){const j=d.jm;cell(N-1,'помехи, J',j&&j.on?Math.ceil(j.tm)+' с':j&&j.cd>0?mmss(j.cd):'готовы',j&&j.on?YEL:j&&j.cd>0?'#a8c0cf':'#a8f3b6')}
    // шесть клавиш фигур: что на какой и когда готова. С зажатой W названия у V, B и N меняются
    {const cw=122*k,w=cw*6,h=44*k,x=cx-w/2,Y=y-h-6*k,wk=wKey();plate(x,Y,w,h);[...'ZXCVBN'].forEach((q,i)=>{const g=figOf(f.ty,q,wk),X=x+cw*(i+.5),cd=q==='X'?m.tc:m.sc,ok=g&&!(cd>0)&&!m.mv,on=m.mv&&f.mnv&&g===f.mnv.k;tx(q+(g&&cd>0?`  ${Math.ceil(cd)} с`:''),X,Y+14*k,16,!g?'#5f7b8d':on?YEL:ok?'#a8f3b6':'#a8c0cf','center',700);tx(STUNT[g||FIGK[q][0]].n,X,Y+32*k,11.5,!g?'#5f7b8d':on?YEL:'#dbe8ef')})}}
  radar(B,c,W,H,k,f,d,m,tx,plate);if(d.op){const o=d.op,g=o.rings[0]||(o.mark&&o.mark!==m.t&&o.mark.st==='fly'?o.mark:null);if(g){const q=g.r?null:craft.of(g),p=q?pj(q.x,q.y,q.z):pj(g.x,g.y,g.z),D=g.r?Math.hypot(g.x-f.x,g.z-f.y):dst(f,g);if(p[2]||p[0]<30||p[0]>W-30||p[1]<60||p[1]>H-80){let X=p[0]-cx,Y=p[1]-cy;const l=Math.hypot(X,Y)||1,R_=H*.33;X=X/l*R_;Y=Y/l*R_;c.save();c.translate(cx+X,cy+Y);c.rotate(Math.atan2(Y,X));c.beginPath();c.moveTo(20*k,0);c.lineTo(-9*k,-11*k);c.lineTo(-3*k,0);c.lineTo(-9*k,11*k);c.closePath();c.lineWidth=3.4;c.strokeStyle=DK;c.stroke();c.fillStyle=YEL;c.fill();c.restore();tx(km(D),cx+X*.85,cy+Y*.85,13,YEL)}else tx(km(D),p[0],p[1]+(g.r?0:30*k),14,YEL,'center',700)}opDraw(c,W,H,k,tx,plate)}else tower(c,W,H,k,f,d,m,tx,plate);
  if(S3.t<16&&!S3.pop&&mn>=9){c.globalAlpha=clamp((16-S3.t)/2,0,1)*.9;tx('W форсаж   S щиток   ЛКМ пушка   ПКМ ракета   Tab цель   R погоня   H памятка   '+(d.op?'Esc пауза':'Esc за пульт'),cx,H-132*k,13,'#fff');c.globalAlpha=1}c.lineCap='butt'}
/* круглый радар: нос вверх, радиус 80 км */
function radar(B,c,W,H,k,f,d,m,tx){
  const R_=88*k,X=W-R_-18*k,Y=H-R_-18*k,g=R_/8,a=f.h*D2R,s=Math.sin(a),n=Math.cos(a),at=(x,y)=>{const dx=x-f.x,dy=y-f.y;return[dx*n+dy*s,-dx*s+dy*n]};c.save();c.beginPath();c.arc(X,Y,R_,0,TAU);c.fillStyle='rgba(8,24,37,.7)';c.fill();c.lineWidth=2;c.strokeStyle='rgba(158,203,230,.4)';c.stroke();c.clip();
  c.strokeStyle='rgba(158,203,230,.22)';c.lineWidth=1.2;for(const q of[.25,.5,.75]){c.beginPath();c.arc(X,Y,R_*q,0,TAU);c.stroke()}c.beginPath();c.moveTo(X,Y);c.lineTo(X-R_*.6,Y-R_);c.moveTo(X,Y);c.lineTo(X+R_*.6,Y-R_);c.stroke();
  {c.strokeStyle='rgba(255,224,79,.5)';c.lineWidth=1.6;c.beginPath();[[-24.6,-14.1],[24.6,-14.1],[24.6,14.1],[-24.6,14.1],[-24.6,-14.1]].forEach((p,i)=>{const q=at(...p);i?c.lineTo(X+q[0]*g,Y+q[1]*g):c.moveTo(X+q[0]*g,Y+q[1]*g)});c.stroke()}
  for(const w of d.towns){const q=at(w.x,w.y);c.fillStyle=w.dark?'#5f7b8d':'#ffd84a';c.fillRect(X+q[0]*g-3.4*k,Y+q[1]*g-3.4*k,6.8*k,6.8*k)}for(const w of d.mil){const q=at(w.x,w.y);c.strokeStyle=BLU;c.lineWidth=2;c.beginPath();c.arc(X+q[0]*g,Y+q[1]*g,4.4*k,0,TAU);c.stroke()}
  const dart=(o,h,col,z)=>{const q=at(o.x,o.y);c.save();c.translate(X+q[0]*g,Y+q[1]*g);c.rotate((h-f.h)*D2R);c.fillStyle=col;c.beginPath();c.moveTo(0,-z);c.lineTo(z*.7,z*.75);c.lineTo(-z*.7,z*.75);c.closePath();c.fill();c.restore()};
  for(const o of d.F)if(o!==f&&o.st==='air')dart(o,o.h,BLU,5*k);for(const t of d.T){if(t.st!=='fly')continue;const bad=foe(t);dart(t,t.h,bad?RED:t.seen||t.verdict==='pass'||t.dep||t.esc?'#7fb4d6':'#fff',(bad?6.4:5)*k);if(t===m.t){const q=at(t.x,t.y);c.strokeStyle=YEL;c.lineWidth=2;c.beginPath();c.arc(X+q[0]*g,Y+q[1]*g,9.5*k,0,TAU);c.stroke()}}
  for(const x of[...d.E.filter(x=>x.f===f&&!x.g),...d.M]){const q=at(x.x,x.y);c.fillStyle=x.t?'#fff':RED;c.beginPath();c.arc(X+q[0]*g,Y+q[1]*g,(x.t?2.2:3.6)*k,0,TAU);c.fill()}c.restore();if(d.jamOn&&d.jamOn()){c.save();c.beginPath();c.arc(X,Y,R_,0,TAU);c.clip();jamNoise(c,R_*2,R_*2,X-R_,Y-R_,4);c.restore()}dart2(c,X,Y,7*k)}
const dart2=(c,x,y,z)=>{c.fillStyle='#d5ffe8';c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.7,y+z*.8);c.lineTo(x,y+z*.35);c.lineTo(x-z*.7,y+z*.8);c.closePath();c.fill()};
/* что происходит на земле: доверие, свет и кто рвётся к городам */
function tower(c,W,H,k,f,d,m,tx,plate){
  const L=d.T.filter(t=>t.st==='fly'&&foe(t)&&!t.esc).map(t=>({t,s:d.left(t)})).filter(o=>o.s<120).sort((a,b)=>a.s-b.s).slice(0,4),w=250*k,x=W-w-14*k,y=14*k,h=(44+L.length*21)*k;plate(x,y,w,h);tx(`Доверие ${Math.round(d.trust)}`,x+12*k,y+16*k,14.5,d.trust<30?RED:'#fff','left',700);tx(`Города ${d.lamps} из ${d.towns.length}`,x+w-12*k,y+16*k,14.5,d.lamps<3?RED:'#ffe08a','right',700);
  tx(L.length?'Прорываются к нам:':'Чужих в небе не видно',x+12*k,y+34*k,12.5,'#a8c0cf','left');L.forEach((o,i)=>{const Y=y+(54+i*21)*k,t=o.t;tx(PL[t.ty].s+(t.town?', '+t.town.n:''),x+12*k,Y,13,t===m.t?YEL:'#ffb3a6','left');tx(t.by?t.by===f?'ваш':'борт '+t.by.no:Math.round(o.s)+' с',x+w-12*k,Y,13,t.by?BLU:o.s<20?RED:'#fff','right',700)})}
/* переплёт фонаря кабины */
function frame3(c,W,H){c.save();c.strokeStyle='rgba(10,16,20,.92)';c.lineWidth=H*.03;c.beginPath();c.moveTo(-W*.02,H*.62);c.quadraticCurveTo(W*.1,H*.08,W*.36,-H*.05);c.moveTo(W*1.02,H*.62);c.quadraticCurveTo(W*.9,H*.08,W*.64,-H*.05);c.stroke();const g=c.createLinearGradient(0,H*.8,0,H);g.addColorStop(0,'rgba(14,20,24,0)');g.addColorStop(.18,'rgba(14,20,24,.94)');g.addColorStop(1,'rgba(6,10,12,1)');c.fillStyle=g;c.beginPath();c.moveTo(0,H*.94);c.quadraticCurveTo(W*.5,H*.74,W,H*.94);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();c.restore()}
/* сколько места под прицел: у машины игрока точные углы, без сглаживания карты */
export const pose=f=>{const m=f.ctl;return m&&m.go?{fixY:m.yy,rp:[clamp(-m.w/PIL.d.manW(f),-1,1)*1.28,m.p]}:null};
window.PIL3={cam3(v){PIL.cm=clamp(+v,0,2);LS('sic3d-cam',String(PIL.cm))},top3,follow3,PIL,K,S3,start,stop,pick,card,on,next,order,shoot,flare,stunt,lead,eng,flip(v){PIL.inv=v?1:0;LS('sic3d-inv',v?'1':'0')}};
