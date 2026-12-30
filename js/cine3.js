/* =====================================================================
   ПОВТОРЫ И ФОТОРЕЖИМ. Последние 15 секунд боя записываются: где была каждая
   машина и ракета, где вспышки. После попадания это показывают заново,
   с трёх ракурсов и в замедлении. Правила при этом стоят на паузе.
   ===================================================================== */
import*as T from'three';
import{R,U,clamp,lerp,TAU,D2R,smooth,matVC}from'./util.js';
import{$,M,V,DYN,scene,cam,sky,fx,craft,extra,live,paint,size,fov,dom,shift}from'./world.js';
import{C}from'./board3.js';import{PIL}from'./pilot3.js';
const{PL}=R,KEEP=15,RB=[],MT=new Map,ID=new WeakMap,H=[];let EV=[],mid=0,lt=-1,cur=null;
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}},still=k=>'pbgr'.includes(k[0]);
export const RP={on:0,auto:LS('sic3d-rep')!=='0'?1:0};
/* ---------- запись ---------- */
const boom0=fx.boom.bind(fx),flash0=extra.flash.bind(extra),can=()=>!RP.on&&typeof G!=='undefined'&&G.mode==='play'&&G.d;
fx.boom=(...a)=>{if(can())EV.push([G.d.t,'b',a]);boom0(...a)};extra.flash=(...a)=>{if(can())EV.push([G.d.t,'f',a]);flash0(...a)};
export function flares(x,y,z,h,v){if(can())EV.push([G.d.t,'l',[x,y,z,h,v]]);const a=(h+180)*D2R,s=Math.sin(h*D2R),c=-Math.cos(h*D2R);for(let i=0;i<14;i++){const b=a+(i%2?1:-1)*(.3+Math.random()*.8),q=.6+Math.random()*.6;fx.add({x,y,z,wait:(i>>1)*.09,vx:Math.sin(b)*q+s*v*.45,vy:.12,vz:-Math.cos(b)*q+c*v*.45,g:.5,life:1.9,s0:.13,s1:.03,c:[1,.86,.52],a:1,add:1,drag:1.1});for(let k=0;k<4;k++)fx.add({x,y,z,wait:(i>>1)*.09+k*.05,vx:Math.sin(b)*q*.8+s*v*.4,vy:.1,vz:-Math.cos(b)*q*.8+c*v*.4,g:.35,life:2.2,s0:.03,s1:.13,c:[.95,.95,.96],a:.45,drag:1.2})}flash0(x,y,z,3,'#ffe2a0')}
export function rec(d){
  if(d!==cur){cur=d;RB.length=H.length=0;EV=[];MT.clear();lt=-1}if(G.mode!=='play'||G.pause||d.t-lt<.028)return;lt=d.t;const L=[];
  for(const e of craft.m.values()){const k=e.key;if(still(k)||e.x==null||!e.code)continue;const p=e.g.position,q=e.g.quaternion,m=MT.get(k);if(!m||m.ty!==e.ty||m.al!==e.al)MT.set(k,{ty:e.ty,al:e.al,heli:!!(e.D||e.R),resc:k[0]==='h'?1:k[0]==='k'?2:0});L.push([k,p.x,p.y,p.z,q.x,q.y,q.z,q.w,(e.fl&&e.fl[0].visible?1:0)|(e.o&&e.o.st==='fall'?2:0)|((e.gear||0)>.5?4:0)])}
  for(const[m,e]of craft.mm||[]){let id=ID.get(m);if(!id){id='m'+ ++mid;ID.set(m,id);MT.set(id,{mis:1,tk:m.t&&m.t.id!=null?'t'+m.t.id:m.f?'f'+m.f.i:'',fk:m.b?'b'+m.b.id:m.f&&(d.M.includes(m))?'f'+m.f.i:'',big:e.big?m.b.ty:'',t0:d.t})}const p=e.g.position,q=e.g.quaternion;L.push([id,p.x,p.y,p.z,q.x,q.y,q.z,q.w,8]);MT.get(id).t1=d.t}
  RB.push({t:d.t,L});while(RB[0].t<d.t-KEEP)RB.shift();while(EV.length&&EV[0][0]<d.t-KEEP)EV.shift();while(H.length&&H[0].t<d.t-KEEP+4)H.shift()}
/* попадание: запоминаем, кто, чем и в кого */
export function hit(e){const d=G.d;if(!e.t||e.t.id==null||G.mode!=='play'||d.o.net)return;const tk='t'+e.t.id;let mk='',b=-1;for(const[k,m]of MT)if(m.mis&&m.tk===tk&&m.t1>d.t-.6&&m.t1>b){b=m.t1;mk=k}const m=MT.get(mk),fk=m&&m.fk||(e.f?'f'+e.f.i:'');H.push({t:d.t,tk,mk,fk,n:PL[e.t.ty].s,by:e.f?PL[e.f.ty].s:m&&m.fk[0]==='b'?(d.B.find(b=>'b'+b.id===m.fk)||{S:{s:'ПВО'}}).S.s:''});ask()}
let at=0;const ask=()=>{const b=$('#rpb');if(!b||PIL.d&&PIL.on&&PIL.d.op)return;b.hidden=false;clearTimeout(at);at=setTimeout(()=>{b.hidden=true},6500)};
export const last=()=>H.length&&RB.length>8&&RB[0].t<H[H.length-1].t-1.2?H[H.length-1]:null;

/* ---------- показ ---------- */
const q0=new T.Quaternion,q1=new T.Quaternion,a0=new T.Vector3,b0=new T.Vector3,UP=new T.Vector3(0,1,0);
export function play(h,done){
  h=h||last();if(!h||RP.on||PH.on||G.d.o.net){if(done)done();return false}const m=MT.get(h.mk),end=RB[RB.length-1].t,S=[];
  if(m){const l=m.t0;S.push({k:'a',t0:Math.max(RB[0].t,Math.max(l-1,h.t-5.6)),t1:Math.min(l+.6,h.t-.5),sp:.7});if(h.t-l>1)S.push({k:'b',t0:Math.max(l+.6,h.t-2.6),t1:h.t-.22,sp:.72})}else S.push({k:'a',t0:Math.max(RB[0].t,h.t-2.4),t1:h.t-.25,sp:.8});S.push({k:'c',t0:h.t-.25,t1:Math.min(end,h.t+2.5),sp:.26});
  const s=S.filter(x=>x.t1>x.t0+.05);Object.assign(RP,{on:1,h,done,S:s,n:0,t:s[0].t0,i:0,e:new Map,p:new Map,cam:null,tt:0,sv:{L:fx.L,p:G.pause,fov:cam.fov,g:[],tr:[],cm:cam.position.clone()}});
  fx.L=[];G.pause=true;for(const e of craft.m.values())if(!still(e.key)){RP.sv.g.push(e.g);if(e.mk)RP.sv.g.push(e.mk)}for(const[,e]of craft.mm||[])RP.sv.g.push(e.g);for(const r of craft.tr.L.values())RP.sv.tr.push(r.m);for(const g of[...RP.sv.g,...RP.sv.tr])g.visible=false;craft.pl.visible=craft.ring.visible=false;document.body.classList.add('rpl');$('#rpb').hidden=true;shift(0,0);Snd.quiet();return true}
export function stop(){
  if(!RP.on)return;const s=RP.sv,f=RP.done;for(const[k,o]of RP.e){if(o.mis){scene.remove(o.g);craft.tr.end(o)}else craft.kill('r:'+k)}RP.on=0;RP.done=null;RP.e.clear();fx.L=s.L;for(const g of[...s.g,...s.tr])g.visible=true;craft.pl.visible=craft.ring.visible=true;fov(s.fov);cam.position.copy(s.cm);G.pause=s.p;document.body.classList.remove('rpl');if(!PIL.on)G.B.fit();if(f)f()}
function put(k,p,q,fl,g){
  const m=MT.get(k);let o=RP.e.get(k);if(!o){if(m.mis){const S=m.big&&craft.c.get(m.big);o={mis:1,g:S&&S.mis?S.mis.clone():new T.Mesh(craft.mis,matVC),x:p.x,y:p.y,z:p.z,len:.1,sc:1,h:0,tk:0};o.g.scale.setScalar(S&&S.mis?.34/(craft.J[m.big].L||13):.092);scene.add(o.g)}else{o=craft.make('r:'+k,m.ty,{al:m.al,heli:m.heli,resc:m.resc,air:1});o.g.rotation.order='YXZ'}RP.e.set(k,o)}
  o.x=p.x;o.y=p.y;o.z=p.z;o.g.position.copy(p);o.g.quaternion.copy(q);o.g.visible=true;o.dead3=RP.t;
  if(m.mis){a0.set(0,0,-1).applyQuaternion(q);const D=cam.position.distanceTo(p);o.h=Math.atan2(-a0.x,-a0.z);fx.add({x:p.x-a0.x*.07,y:p.y-a0.y*.07,z:p.z-a0.z*.07,vx:0,vy:0,vz:0,life:.06,s0:.12,s1:.05,c:[1,.75,.4],a:1,add:1});o.tk-=g;while(o.tk<=0){o.tk+=.012;fx.add({x:p.x-a0.x*.08+(Math.random()-.5)*.012,y:p.y-a0.y*.08,z:p.z-a0.z*.08+(Math.random()-.5)*.012,vx:0,vy:.015,vz:0,life:1.7,s0:.035,s1:.13,c:[.94,.95,.96],a:.55})}extra.follow(p,D<2?1:.4);return}
  o.g.scale.setScalar(1);const px=o.len*craft.px/Math.max(.05,cam.position.distanceTo(p)),near=px>60&&o.hot;if(o.A){o.A.visible=near;o.B.visible=!near}if(o.fl)for(const f of o.fl){f.visible=!!(fl&1);f.scale.z=o.len*(.34+.09*Math.sin(U.t.value*47))}for(const w of o.gw||[])if(w)w.visible=!!(fl&4);if(o.R)o.R.forEach(r=>r.rotation.y-=g*22);if(o.D)for(const d of o.D)d.visible=true;
  if(fl&2){o.tk=(o.tk||0)-g;while(o.tk<=0){o.tk+=.016;const S=o.len*.2,r=()=>(Math.random()-.5)*S;fx.add({x:p.x+r(),y:p.y+r(),z:p.z+r(),vx:0,vy:.05,vz:0,life:2.2,s0:S*.8,s1:S*3,c:[.13,.12,.12],a:.55});fx.add({x:p.x+r(),y:p.y+r(),z:p.z+r(),vx:0,vy:.06,vz:0,life:.34,s0:S*1.7,s1:S*.3,c:[1,.5,.12],a:.95,add:1})}}}
export function frame(B,rd){
  const h=RP.h,L=M.world.land;let s=RP.S[RP.n];const dt=RP.t-h.t,sp=s.k==='c'?lerp(.2,.62,smooth(.35,1.4,dt)):s.sp,g=rd*sp,o0=RP.t;RP.t+=g;RP.tt+=rd;let cut=0;if(RP.t>=s.t1){RP.n++;s=RP.S[RP.n];if(!s){stop();return false}if(s.t0>RP.t+.05||s.t0<RP.t-.05)RP.t=s.t0;cut=1;RP.i=0}
  while(RP.i<RB.length-2&&RB[RP.i+1].t<RP.t)RP.i++;const a=RB[RP.i],b=RB[RP.i+1]||a,k=clamp((RP.t-a.t)/Math.max(1e-3,b.t-a.t),0,1);if(!b.M)b.M=new Map(b.L.map(x=>[x[0],x]));
  const on=new Set;RP.p.clear();for(const x of a.L){const y=b.M.get(x[0])||x,p=new T.Vector3(lerp(x[1],y[1],k),lerp(x[2],y[2],k),lerp(x[3],y[3],k));q0.set(x[4],x[5],x[6],x[7]).slerp(q1.set(y[4],y[5],y[6],y[7]),k);RP.p.set(x[0],{p,q:q0.clone()});if(b.M.has(x[0])||k<.5){put(x[0],p,q0,x[8],g);on.add(x[0])}}for(const[q,o]of RP.e)if(!on.has(q))o.g.visible=false;
  for(const e of EV)if(e[0]>o0&&e[0]<=RP.t||cut&&e[0]>RP.t-.02&&e[0]<=RP.t){if(e[1]==='b'){boom0(...e[2]);if(e[2][3]>=.7)Snd.play('hit')}else if(e[1]==='f')flash0(...e[2]);else flares(...e[2])}
  shot(s,RP.t,cut||!RP.cam,rd,L);live(G.d,C,0,rd);cam.updateMatrixWorld();extra.tick(g,rd,G.d,L);craft.tr.tick(rd);paint(C,g);
  const c=B.c,W=V.W,Hh=V.H,k2=clamp(Hh/900,.82,1.25),bh=Hh*.095*smooth(0,.3,RP.tt);c.fillStyle='#05090d';c.fillRect(0,0,W,bh);c.fillRect(0,Hh-bh,W,bh);B.text('Повтор',34*k2,Hh-bh/2,20*k2,'#ffcd2e',{al:'left',w:700,edge:null});B.text(h.by?`${h.by} сбивает: ${h.n}`:h.n,122*k2,Hh-bh/2,17*k2,'#fff',{al:'left',edge:null});B.text('Esc: пропустить',W-34*k2,Hh-bh/2,15*k2,'#a8c0cf',{al:'right',edge:null});return true}
/* три ракурса: у стрелка, за ракетой, рядом с целью */
function shot(s,t,cut,rd,L){
  const h=RP.h,P=k=>{const o=RP.p.get(k);if(o)return o;if(k&&k[0]==='b'){const e=craft.m.get(k);if(e)return{p:e.v||e.g.position,q:e.g.quaternion,b:1}}return null},T_=P(h.tk),F=P(h.fk),m=P(h.mk),len=k=>{const o=RP.e.get(k);return o&&o.len||.36};let c=RP.cam;const dir=o=>a0.set(0,0,-1).applyQuaternion(o.q).clone();
  if(cut||!c){c=RP.cam={pos:new T.Vector3,look:new T.Vector3,s:Math.random()<.5?-1:1,f:40,k:s.k};
    if(s.k==='c'&&T_){const f=dir(T_),l=len(h.tk),r=f.clone().cross(UP).normalize();c.off=r.multiplyScalar(c.s*l*2.9).addScaledVector(f,l*.9).addScaledVector(UP,l*.75);c.v=T_.p.clone()}}
  const at=new T.Vector3,to=new T.Vector3;
  if(s.k==='a'&&F){const l=F.b?.42:len(h.fk),f=dir(F);if(F.b){const d=T_?T_.p.clone().sub(F.p).setY(0).normalize():f;at.copy(F.p).addScaledVector(d,-l*2.1).addScaledVector(d.clone().cross(UP),c.s*l*1.5).addScaledVector(UP,l*.5);to.copy(m?m.p:F.p).lerp(F.p,m?.35:0);to.y+=l*.2}else{const r=f.clone().cross(UP).normalize();if(m||h.mk){at.copy(F.p).addScaledVector(r,c.s*l*1.35).addScaledVector(f,l*1.5).addScaledVector(UP,l*.32);to.copy(F.p).addScaledVector(f,l*.25)}else{at.copy(F.p).addScaledVector(f,-l*2.1).addScaledVector(r,c.s*l*.55).addScaledVector(UP,l*.6);to.copy(T_?T_.p:F.p)}}c.f=42}
  else if(s.k==='b'&&m){const f=dir(m),r=f.clone().cross(UP).normalize();at.copy(m.p).addScaledVector(f,-.42).addScaledVector(UP,.105).addScaledVector(r,c.s*.07);to.copy(m.p).addScaledVector(f,1.4);if(T_)to.lerp(T_.p,.55);c.f=54}
  else{const p=T_?T_.p:c.v||new T.Vector3(h.x||0,.6,h.y||0);if(T_&&c.v)c.v.lerp(T_.p,t<h.t?1:1-Math.exp(-rd*1.4));at.copy(c.v||p).add(c.off||b0.set(1,.4,1));to.copy(p);c.f=lerp(40,30,smooth(-.2,1.6,t-h.t))}
  const g=L.G(clamp(at.x,-34,34),clamp(at.z,-19,19))+.07;if(at.y<g)at.y=g;const q=cut?1:1-Math.exp(-rd*(s.k==='b'?16:8));c.pos.lerp(at,q);c.look.lerp(to,q);cam.position.copy(c.pos);cam.lookAt(c.look);fov(cut?c.f:lerp(cam.fov,c.f,1-Math.exp(-rd*3)));C.x=c.look.x;C.z=c.look.z;C.y=c.look.y;C.dist=Math.max(.5,c.pos.distanceTo(c.look));const n=.02;if(Math.abs(cam.near-n)>.002){cam.near=n;cam.updateProjectionMatrix()}}

/* =====================================================================  ФОТОРЕЖИМ  */
export const PH={on:0};
const FL={none:['обычный',''],warm:['тёплый','saturate(1.12) sepia(.22) contrast(1.04)'],cold:['холодный','saturate(.9) hue-rotate(8deg) brightness(1.02) contrast(1.08)'],bw:['чёрно-белый','grayscale(1) contrast(1.18)'],film:['плёнка','sepia(.45) contrast(1.12) brightness(.96) saturate(.85)']},PK=new Set;let pd=null;
export function photo(){
  if(PH.on){photoOff();return}if(!G.d||G.mode!=='play'||RP.on||!M.world)return;if(G.d.o.net){toast('В бою с человеком время не остановить, фоторежим недоступен.','bad');return}Snd.play('ui');const d=new T.Vector3;cam.getWorldDirection(d);
  Object.assign(PH,{on:1,sv:{p:G.pause,m:G.menu,mode:C.mode,fov:cam.fov,scr:$('#screen').innerHTML},pos:cam.position.clone(),yaw:Math.atan2(-d.x,-d.z),pit:Math.asin(clamp(d.y,-1,1)),fov:cam.fov,roll:0,h:sky.h,fl:'none',bar:0});G.pause=true;C.mode='photo';document.body.classList.add('pho');shift(0,0);PK.clear();
  const e=document.createElement('div');e.id='pho';e.innerHTML=`<h3>Фоторежим</h3><label>Час<input type="range" data-k="h" min="0" max="23.9" step=".1" value="${PH.h}"></label><label>Угол обзора<input type="range" data-k="fov" min="12" max="95" step="1" value="${PH.fov}"></label><label>Наклон<input type="range" data-k="roll" min="-35" max="35" step="1" value="0"></label><div class="phf">${Object.entries(FL).map(([k,v])=>`<button data-f="${k}" aria-pressed="${k==='none'}">${v[0]}</button>`).join('')}</div><button data-f="bar" aria-pressed="false">Кинорамка</button><button class="big" data-f="save"><b>Сохранить снимок</b></button><button data-f="off">Закрыть</button><p>WASD летать, Q и E ниже и выше, Shift быстрее. Мышь с нажатой кнопкой поворачивает, колесо меняет угол.</p>`;
  e.oninput=x=>{const k=x.target.dataset.k;if(k)PH[k]=+x.target.value};e.onclick=x=>{const b=x.target.closest('[data-f]');if(!b)return;const f=b.dataset.f;if(f==='save')save();else if(f==='off')photoOff();else if(f==='bar'){PH.bar^=1;b.setAttribute('aria-pressed',!!PH.bar)}else{PH.fl=f;dom.style.filter=FL[f][1];e.querySelectorAll('.phf button').forEach(q=>q.setAttribute('aria-pressed',q===b))}};document.body.append(e)}
export function photoOff(){if(!PH.on)return;const s=PH.sv;PH.on=0;const e=$('#pho');if(e)e.remove();dom.style.filter='';document.body.classList.remove('pho');C.mode=s.mode;G.pause=s.p;fov(s.fov);M.jump=1;PK.clear();if(!PIL.on)G.B.fit()}
/* камера фоторежима; возвращает смену с выбранным часом */
export function photoCam(rd,d){
  const v=(PK.has('ShiftLeft')||PK.has('ShiftRight')?3.4:1)*rd*clamp(PH.pos.y*.9,.35,6),f=a0.set(-Math.sin(PH.yaw)*Math.cos(PH.pit),Math.sin(PH.pit),-Math.cos(PH.yaw)*Math.cos(PH.pit)),r=b0.set(Math.cos(PH.yaw),0,-Math.sin(PH.yaw)),k=(a,b)=>(PK.has(a)?1:0)-(PK.has(b)?1:0);PH.pos.addScaledVector(f,k('KeyW','KeyS')*v).addScaledVector(r,k('KeyD','KeyA')*v);PH.pos.y+=k('KeyE','KeyQ')*v;PH.pos.x=clamp(PH.pos.x,-30,30);PH.pos.z=clamp(PH.pos.z,-17,17);PH.pos.y=clamp(PH.pos.y,M.world.land.G(PH.pos.x,PH.pos.z)+.045,40);
  cam.position.copy(PH.pos);cam.lookAt(PH.pos.x+f.x,PH.pos.y+f.y,PH.pos.z+f.z);cam.rotateZ(PH.roll*D2R);fov(PH.fov);const n=clamp(PH.pos.y*.05,.008,.6);if(Math.abs(cam.near-n)>n*.1){cam.near=n;cam.updateProjectionMatrix()}const D=clamp(PH.pos.y*1.6,1.4,30);C.x=PH.pos.x+f.x*D;C.z=PH.pos.z+f.z*D;C.y=0;C.dist=D;if(Math.abs((sky.h??0)-PH.h)>.03){sky.set(PH.h,M.world.land)}return Object.create(d,{def:{value:{...d.def,clock:PH.h-d.t*15/3600}}})}
function save(){
  const k=DYN.k,on=DYN.on,B=G.B;DYN.on=false;DYN.k=clamp(3840/(V.W*T3.pr),1,2);size();fov(PH.fov);cam.updateMatrixWorld();paint(C,0);const c=document.createElement('canvas'),w=dom.width,h=dom.height;c.width=w;c.height=h;const x=c.getContext('2d');x.filter=FL[PH.fl][1]||'none';x.drawImage(dom,0,0);x.filter='none';if(PH.bar){x.fillStyle='#000';x.fillRect(0,0,w,h*.11);x.fillRect(0,h*.89,w,h*.11)}DYN.k=k;DYN.on=on;size();fov(PH.fov);
  c.toBlob(b=>{const a=document.createElement('a'),t=new Date(),z=n=>String(n).padStart(2,'0');a.href=URL.createObjectURL(b);a.download=`Свой или чужой ${t.getFullYear()}-${z(t.getMonth()+1)}-${z(t.getDate())} ${z(t.getHours())}${z(t.getMinutes())}${z(t.getSeconds())}.png`;PH.last=[w,h,b.size];a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);Snd.play('shot');toast('Снимок сохранён в загрузки.','',2600)},'image/png')}

/* ---------- клавиши ---------- */
const O={capture:true},eat=e=>{e.preventDefault();e.stopImmediatePropagation()};
addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;const k=e.code;if(RP.on){eat(e);if(!e.repeat&&/^(Escape|Space|Enter|KeyY)$/.test(k))stop();return}if(PH.on){if(e.target.tagName==='INPUT'&&/^Arrow/.test(k))return;if(k==='Escape'||k==='KeyO'){eat(e);photoOff();return}if(/^(Key[WASDQE]|Shift)/.test(k)){eat(e);PK.add(k)}else if(k!=='Tab'&&k!=='Enter'&&k!=='Space')e.stopImmediatePropagation();return}
  if(e.repeat||typeof G==='undefined'||G.mode!=='play'||/INPUT|TEXTAREA/.test(e.target.tagName)||$('#ph')||$('#om'))return;if(k==='KeyY'&&last()){eat(e);play()}else if(k==='KeyO'&&!G.menu){eat(e);photo()}},O);
addEventListener('keyup',e=>{PK.delete(e.code);if(PH.on||RP.on)e.stopImmediatePropagation()},O);addEventListener('blur',()=>PK.clear());
addEventListener('pointerdown',e=>{if(RP.on){eat(e);stop();return}if(PH.on&&!e.target.closest('#pho')){eat(e);pd={x:e.clientX,y:e.clientY}}},O);
addEventListener('pointermove',e=>{if(PH.on&&pd){eat(e);const s=PH.fov/60*.0032;PH.yaw+=(e.clientX-pd.x)*s;PH.pit=clamp(PH.pit+(e.clientY-pd.y)*s,-1.5,1.5);pd={x:e.clientX,y:e.clientY}}},O);
addEventListener('pointerup',e=>{if(PH.on&&pd){pd=null;eat(e)}},O);addEventListener('wheel',e=>{if(PH.on&&!e.target.closest('#pho')){eat(e);PH.fov=clamp(PH.fov*Math.exp(e.deltaY*.0008),12,95);const i=$('#pho [data-k=fov]');if(i)i.value=PH.fov}else if(RP.on)eat(e)},{capture:true,passive:false});
$('#rpb').onclick=()=>play();
window.CINE={RP,PH,play,stop,photo,photoOff,last,hit,H,RB,setAuto(v){RP.auto=v?1:0;LS('sic3d-rep',v?'1':'0')}};
