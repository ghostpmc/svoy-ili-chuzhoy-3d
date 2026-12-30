/* =====================================================================
   БАЛЛИСТИКА НА ЭКРАНЕ И ПАСХАЛКА. Игрушечный самолётик собран здесь
   из простых фигур.
   ===================================================================== */
import*as T from'three';
import{clamp,lerp,D2R,Build,matVC}from'./util.js';
import{$,M,V,scene,cam,fx,craft,extra}from'./world.js';
import{C}from'./board3.js';import{PIL}from'./pilot3.js';
/* ---------- баллистическая ракета: события ---------- */
export function on(e){
  if(e.k!=='bal3')return false;if(G.mode!=='play')return true;const w=e.w||e.t.town,B=G.B,say=(id,who,s,c)=>{Snd.say('O:'+id,{pr:3,ttl:5,bed:who==='ПВО'?'pvo':'room'});log(who,s,c||'')};
  if(e.key==='go'){Snd.play('alarm');G.shake=Math.max(G.shake,.15);if(!G.d.op)say('n2','Оператор','Баллистическая ракета! Время до удара двадцать секунд!','bad');toast(`Баллистическая ракета: ${w.n}, ${Math.round(e.T)} с. ${G.d.B.some(b=>b.S.bal)?'Перехватит ПВО, а':'Перехватить нечем,'} людей спасёт тревога, клавиша T.`,'bad',6500);if(B.ping)B.ping(e.t)}
  else if(e.key==='kill'){Snd.play('boom');if(!G.d.op)say('n8','ПВО','Есть перехват! Ракета сгорела в стратосфере.','ok');const c=craft.of(e.t);if(c){fx.boom(c.x,c.y,c.z,2);extra.flash(c.x,c.y,c.z,16,'#dfeaff')}}
  else if(e.key==='down'){B.boom(w.x,w.y,3,0);extra.wreck(w.x,w.y,.24,60);G.shake=PIL.on&&!PIL.cm?.1:.9;B.flash=1;Snd.play('boom')}return true}
/* факел и след падающей ракеты */
export function plume(e,t,g){t.pl=(t.pl||0)-g;while(t.pl<=0){t.pl+=.03;fx.add({x:e.x,y:e.y,z:e.z,vx:0,vy:0,vz:0,life:.24,s0:.2,s1:.05,c:t.u3>.6?[1,.55,.25]:[.8,.9,1],a:1,add:1});fx.add({x:e.x,y:e.y,z:e.z,vx:0,vy:.01,vz:0,life:3.4,s0:.05,s1:.22,c:[.95,.95,.97],a:.5})}}

/* ---------- пасхалка: игрушечный самолётик ---------- */
const TOY={g:null,on:0,at:0,d:null,got:0};
function toy(){if(TOY.g)return;const B=new Build,w='#f3f6f8',b='#2f7fd1',o='#f39b2c',s='#e7b58f',S=(x,y,z,a,c,d,k)=>B.add(new T.SphereGeometry(1,22,14),k,B.T(x,y,z).scale(new T.Vector3(a,c,d)));
  S(0,0,0,.17,.17,.44,b);S(0,-.05,-.08,.165,.14,.4,w);S(0,.02,-.36,.15,.15,.12,w);B.box(0,.2,-.06,1,.022,.2,w);B.box(0,-.05,-.04,.84,.02,.19,b);for(const m of[-1,1]){B.rod([m*.36,-.04,-.1],[m*.36,.2,-.12],.012,'#2a2f35');B.rod([m*.36,-.04,.03],[m*.36,.2,.02],.012,'#2a2f35');S(m*.066,.085,-.43,.042,.05,.03,'#ffffff');S(m*.066,.085,-.456,.02,.026,.014,'#15191e');B.rod([m*.13,-.14,-.12],[m*.17,-.25,-.13],.012,'#2a2f35');B.cyl(m*.19-.02,-.27,-.13,.05,.05,.04,'#22262b',14,0,Math.PI/2)}
  B.add(new T.TorusGeometry(.075,.013,8,20,Math.PI),o,B.T(0,.0,-.455,0,0,Math.PI));B.box(0,.05,.42,.4,.018,.12,w);B.box(0,.05,.43,.02,.2,.13,o);
  // лётчик: шлем, очки, шарф
  S(0,.2,.1,.09,.1,.075,'#4c5a3c');S(0,.335,.09,.066,.074,.066,s);B.ball(0,.35,.095,.074,'#7a4a2b',18,1,true);B.tor(-.028,.345,.022,.02,.007,'#30353b',0,0,16);B.tor(.028,.345,.022,.02,.007,'#30353b',0,0,16);S(.028,.345,.024,.016,.016,.006,'#8fd4ff');S(-.028,.345,.024,.016,.016,.006,'#8fd4ff');B.box(.02,.25,.2,.05,.03,.2,'#d8352c',.25,-.25);
  const g=new T.Group,m=B.mesh(matVC);g.add(m);const P=new Build;P.box(0,-.01,0,.42,.036,.02,'#20252a');P.box(0,-.17,0,.036,.36,.02,'#20252a');P.ball(0,0,-.01,.034,o,12);const p=P.mesh(matVC);p.position.set(0,.02,-.49);g.add(p);TOY.g=g;TOY.p=p;g.visible=false;g.rotation.order='YXZ';scene.add(g)}
/* назначаем вылет в начале смены: примерно в каждой четвёртой, а новичку покажем не позже третьей */
function plan(d){TOY.d=d;TOY.on=0;TOY.got=0;let n=0;try{n=+localStorage.getItem('sic3d-toy')||0;localStorage.setItem('sic3d-toy',n+1)}catch{}TOY.at=d.o.tutor||d.o.net?1e9:n===2||Math.random()<.26?28+Math.random()*(d.op?40:110):1e9}
export function launch(){toy();const s=Math.random()<.5?-1:1;Object.assign(TOY,{on:1,s,x:-26*s,z:-6+Math.random()*12,k:Math.random()*6,t:0,h:0});TOY.g.visible=true;Snd.play('flare');if(G.mode==='play')toast('В небе что-то игрушечное. Потужно летит!','',4200)}
export function tick(g,rd){
  const d=G.d;if(!d||!M.world)return;if(d!==TOY.d)plan(d);if(G.mode!=='play'){if(TOY.g)TOY.g.visible=false;return}if(!TOY.on){if(d.t>TOY.at){TOY.at=1e9;launch()}return}
  TOY.t+=g;TOY.x+=TOY.s*.62*g;const L=M.world.land,z=TOY.z+Math.sin(TOY.t*.5+TOY.k)*1.6,y=Math.max(L.G(clamp(TOY.x,-34,34),clamp(z,-19,19))+.55,(L.over(TOY.x,z,TOY.s>0?90:270,1.6)||0)+.4)+Math.sin(TOY.t*1.7)*.07;TOY.y=lerp(TOY.y??y,y,1-Math.exp(-g*2));const G3=TOY.g,D=cam.position.distanceTo(G3.position),S=C.mode==='map'?Math.max(.3,D*.03):.34;
  G3.position.set(TOY.x,TOY.y,z);G3.rotation.set(Math.sin(TOY.t*1.7+1)*.13,-(TOY.s>0?90:-90)*D2R+Math.cos(TOY.t*.5+TOY.k)*.5*-TOY.s*-1,Math.sin(TOY.t*2.1)*.24);G3.scale.setScalar(S);TOY.p.rotation.z+=rd*26;TOY.z3=z;
  TOY.sm=(TOY.sm||0)-g;if(TOY.sm<=0&&g>0){TOY.sm=.16;fx.add({x:TOY.x-TOY.s*S*.5,y:TOY.y,z,vx:0,vy:.05,vz:0,life:1.5,s0:S*.08,s1:S*.34,c:[.97,.97,.99],a:.5})}
  if(PIL.on&&PIL.f&&PIL.f.ctl&&Math.hypot(PIL.f.x-TOY.x,PIL.f.y-z)<.95&&Math.abs(PIL.f.ctl.yy-TOY.y)<1)grab();if(Math.abs(TOY.x)>27){TOY.on=0;G3.visible=false}}
/* поймали: щелчком по карте или подлетев вплотную. Сбить его нельзя, он ни в чём не виноват */
function grab(){if(TOY.got)return;TOY.got=1;G.d.coins+=77;Snd.play('star');G.B.fx.push({k:'pop',x:TOY.x,y:TOY.z3,s:'Потужно! +77',ok:1,a:0,l:3});log('Игрушечный борт','Потужно летим! Не стреляйте, у меня права с утренника.','ok');toast('Пасхалка найдена: +77 монет.','',3600);G.d.ev('egg3',{});for(let i=0;i<20;i++)fx.add({x:TOY.x,y:TOY.y+.1,z:TOY.z3,vx:(Math.random()-.5)*.9,vy:.3+Math.random()*.6,vz:(Math.random()-.5)*.9,g:.8,life:1.3,s0:.07,s1:.02,c:[[1,.8,.2],[.3,.7,1],[1,.4,.4]][i%3],a:1,add:1})}
export function label(B){if(!TOY.on||!TOY.g.visible)return;const s=B.scr(new T.Vector3(TOY.x,TOY.y+TOY.g.scale.x*.55,TOY.z3));if(!s[2])B.text('Потужно летит',s[0],s[1]-10,14,'#ffe04f',{w:700,lw:3.6})}
$('#map').addEventListener('pointerdown',e=>{if(!TOY.on||TOY.got||typeof G==='undefined'||G.mode!=='play'||PIL.on||!TOY.g)return;const s=G.B.scr(TOY.g.position.clone());if(!s[2]&&Math.hypot(s[0]-e.clientX,s[1]-e.clientY)<40)grab()});
window.MORE3={on,launch,TOY};
