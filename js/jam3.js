/* =====================================================================
   ПОМЕХИ: купола над городами, рябь на карте, кнопка и клавиша J.
   ЛЁТЧИКИ: экран со званиями и опытом, повышения.
   ===================================================================== */
import*as T from'three';
import{R,U,clamp,lerp,TAU}from'./util.js';
import{$,M,scene,setT}from'./world.js';
import{PIL}from'./pilot3.js';
const{PL,FT}=R;
/* купол: сетка тонких дуг, которая бежит вверх, ярче у кромки */
const mat=new T.ShaderMaterial({uniforms:{t:U.t,k:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:`varying vec3 p,n,e;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);e=normalize(-q.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*q;}`,fragmentShader:`varying vec3 p,n,e;uniform float t,k;float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}void main(){float y=clamp(p.y,0.,1.),f=1.-abs(dot(normalize(n),normalize(e)));float a=atan(p.z,p.x)*7.;float w=smoothstep(.86,1.,sin(y*40.-t*8.+sin(a)*.5*(1.-y))*.5+.5)*smoothstep(1.,.55,y),z=step(.72,h(floor(vec2(a*5.,y*60.-t*22.))))*.35;float g=pow(f,2.2)*.55+w*.42+z*(.2+w)*smoothstep(1.,.6,y);gl_FragColor=vec4(vec3(.35,.85,1.)*g*k*.62,1.);}`}),geo=new T.SphereGeometry(1,56,18,0,TAU,0,Math.PI/2),G3=new T.Group;G3.visible=false;scene.add(G3);let key='';
let kv=0;
export function tick(rd){
  const d=G.d,j=d&&d.jm,on=!!(j&&j.on);kv=clamp(kv+(on?rd*2.4:-rd*1.6),0,1);G3.visible=kv>.01;mat.uniforms.k.value=kv*(on&&j.tm<1.6?.55+.45*Math.sin(U.t.value*22):1);if(!G3.visible||!M.world)return;
  const id=d.def.r+'/'+(j?j.r:0);if(id!==key&&on){key=id;G3.clear();for(const w of d.towns){const m=new T.Mesh(geo,mat);m.position.set(w.x,M.world.land.G(w.x,w.y)-.02,w.y);m.renderOrder=9;m.userData.r=j.r;G3.add(m)}}const g=on?clamp((j.T-j.tm)*2.2,0,1):1;for(const m of G3.children){const r=m.userData.r*(.4+.6*(1-Math.pow(1-g,3)));m.scale.set(r,r*.46,r)}}
/* рябь поверх картинки: своя рация и радар тоже глохнут */
export function noise(c,W,H,x=0,y=0,k=1){if(kv<=.05)return;c.save();c.globalAlpha=.16*kv*k;for(let i=0;i<26;i++){c.fillStyle=Math.random()<.5?'#bfe9ff':'#0b2230';c.fillRect(x+Math.random()*W,y+Math.random()*H,20+Math.random()*W*.22,1+Math.random()*2.4)}c.restore()}
/* ---------- кнопка ---------- */
let bt=0;export function button(){const n=performance.now();if(n-bt<120)return;bt=n;const b=$('#bJ'),d=G.d;if(!b)return;const has=G.mode==='play'&&d&&(d.up.jam||0)>0;b.hidden=!has;if(!has)return;const j=d.jm,on=j&&j.on,cd=j&&j.cd>0,c='tb'+(on?' on':'')+(cd?' cool':'');if(b.className!==c)b.className=c;setT(b.lastElementChild,on?`Глушим ${Math.ceil(j.tm)} с`:cd?Math.ceil(j.cd)+' с':'Помехи')}
export function press(){const d=G.d;if(G.mode!=='play'||!d||d.hold)return;Snd.start();if(!(d.up.jam>0)){Snd.play('no');toast('Станции помех у вас пока нет. Её продают в командном пункте.','bad');return}if(!d.jamGo()){Snd.play('no');const j=d.jm;toast(j&&j.on?'Помехи уже включены.':`Станция остывает, ещё ${Math.ceil(j.cd)} с.`,'bad',2200)}drain()}
/* ---------- события ---------- */
let hum=null;
export function on(e){
  if(e.k==='xp3'){const f=e.f;if(G.mode!=='play')return true;if(!S.xp)S.xp=[];S.xp[f.pi]=f.xp;if(e.up){Snd.play('star');toast(`${f.cs} получил звание: ${RANK3[f.lv][1].toLowerCase()}. ${PERK[f.lv]}`,'',5200);log(f.cs,`Служу! Теперь ${RANK3[f.lv][1].toLowerCase()}.`,'ok');save()}return true}
  if(e.k!=='jam3')return false;if(G.mode!=='play')return true;const say=(id,s,c)=>{Snd.say('O:'+id,{pr:2.7,ttl:4,bed:'pvo'});log('Станция помех',s,c||'')};
  if(e.key==='on'){hums(1);say('j1','Помехи включены, эфир закрыт.');tip('jam','Пока помехи включены, беспилотники над городами теряют управление, а крылатые ракеты сбиваются. Но и вы не слышите борта, и ракеты с радаром слепнут: и свои, и чужие.')}
  else if(e.key==='off'){hums(0);say('j2',e.n?`Помехи сняты. Потеряли управление: ${e.n}.`:'Помехи сняты.','ok')}
  else if(e.key==='rdy'){Snd.play('good');log('Станция помех','Станция остыла, готова.','')}
  else if(e.key==='got'){const t=e.t;G.B.ping(t);Snd.play('vanish');G.B.fx.push({k:'pop',t,x:t.x,y:t.y,s:'Потерял управление!',ok:1,a:0,l:2.2})}return true}
/* гул станции: низкий тон с дрожью и треск */
function hums(v){const a=Snd.a;if(hum){const h=hum,t=a.currentTime;hum=null;h.g.gain.setTargetAtTime(0,t,.2);for(const s of h.S)s.stop(t+1.4)}if(!v||!a||Snd.v.fx<=0)return;const N=(k,o)=>Snd.node(k,o),g=N('Gain',{gain:0}),o=N('Oscillator',{type:'sawtooth',frequency:58}),l=N('Oscillator',{type:'sine',frequency:9}),lg=N('Gain',{gain:16}),f=N('BiquadFilter',{type:'lowpass',frequency:420,Q:4}),n=N('BufferSource',{buffer:Snd.nb,loop:true}),nf=N('BiquadFilter',{type:'bandpass',frequency:3100,Q:.7}),ng=N('Gain',{gain:.09});Snd.chain(l,lg,o.frequency);Snd.chain(o,f,g);Snd.chain(n,nf,ng,g);g.connect(Snd.m);g.gain.setTargetAtTime(.34,a.currentTime,.25);for(const s of[o,l,n])s.start();hum={g,S:[o,l,n]}}
export const quiet=()=>hums(0);

/* ---------- лётчики ---------- */
const PERK=['Только начинает.','Взлетает и захватывает цель быстрее на 5 %.','Реже мажет и чаще уходит от ракет.','Промахов вдвое меньше, чем у новичка.','Почти всегда выкручивается сам.','Лучший в полку: быстрее всех взлетает, целится и уходит от ракет.'];
export const rank=x=>RANK3[lv3(x||0)][1];
export function crew(){
  if(G.mode!=='title')leave();enter('crew3',crew);const X=S.xp||[],L=S.fleet.slice().sort((a,b)=>(X[b.p]||0)-(X[a.p]||0));
  win('crw','Лётчики',`<p class="lead">За сбитых, посаженных и за удачные фигуры лётчик получает опыт и растёт в звании. Опытный быстрее взлетает, точнее стреляет и чаще уходит от ракет. Когда за штурвалом вы, опыт идёт ему же, и даже больше.</p><ol class="cwl">${L.map(f=>{const x=X[f.p]||0,l=lv3(x),n=RANK3[l+1],p=n?(x-RANK3[l][0])/(n[0]-RANK3[l][0]):1;return`<li><span class="im"></span><div><h4>${PILOT[f.p][0]}<span class="no">${f.no}</span></h4><b>${RANK3[l][1]}</b><small>${PL[f.ty].s}, сбил ${f.k}</small><i class="xb"><i style="width:${Math.round(p*100)}%"></i></i><small>${n?`до звания «${n[1].toLowerCase()}» ещё ${n[0]-x}`:'высшее звание'}</small><p>${PERK[l]}</p></div></li>`}).join('')}</ol>`).querySelectorAll('.im').forEach((e,i)=>e.append(pic(L[i].ty,'',150)))}
window.JAM3={press,on,button,tick,noise,crew,rank,quiet};
