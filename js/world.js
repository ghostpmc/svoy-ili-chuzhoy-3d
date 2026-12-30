/* =====================================================================
   ГЛАВНОЕ. Меню, приказы, голоса и правила взяты из 2D-игры целиком.
   Здесь мир и камера; карту с теми же командами, что у плоской, делает
   board3.js. Порядок загрузки: game/core.js, этот файл, потом game/ui.js.
   ===================================================================== */
import*as T from'three';
import{EffectComposer}from'../lib/addons/postprocessing/EffectComposer.js';
import{RenderPass}from'../lib/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'../lib/addons/postprocessing/UnrealBloomPass.js';
import{OutputPass}from'../lib/addons/postprocessing/OutputPass.js';
import{R,U,clamp,lerp,TAU,D2R,smooth,Lamps,LPX}from'./util.js';
import{Land}from'./land.js';import{Cities}from'./city.js';import{Bases,padsOf,SECRET}from'./base.js';import{Sky,Fx}from'./sky.js';import{Crafts}from'./craft.js';import{Extra}from'./extra.js';
export const $=s=>document.querySelector(s),setT=(e,t)=>{if(e.textContent!==t)e.textContent=t};
export const Q=new URLSearchParams(location.search);

/* ---------- картинка ---------- */
const LS=k=>{try{return localStorage.getItem(k)}catch{return null}};
/* желаемая видеокарта. Браузер в Windows может и не послушаться, поэтому рядом показываем настоящую */
export const GP=LS('sic3d-gpu')==='low'?'low':'high';
const cv=$('#v');let ren;try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:GP==='low'?'low-power':'high-performance'})}catch(e){$('#load').innerHTML='<b>Нужна видеокарта</b><span>Браузер не смог включить 3D. Проверьте в настройках Chrome, что включено аппаратное ускорение.</span>';throw e}
const gl=ren.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');export const GPU=(dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):'').replace(/^ANGLE \([^,]*, ?/,'').replace(/ ?(Direct3D|\(0x).*$/,'').replace(/\)$/,'');
const weak=/Intel|SwiftShader|Basic/i.test(GPU);export const QS=/^[012]$/.test(LS('sic3d-q')||'')?LS('sic3d-q'):'auto',WEAK=weak,AQ=(LS('sic3d-aq')||'').split('|');export const q=clamp(+(Q.get('q')??(QS==='auto'?(weak?0:AQ[0]===GPU?+AQ[1]:2):QS))|0,0,2);   // «авто» помнит, что этой видеокарте было тяжело
ren.outputColorSpace=T.SRGBColorSpace;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=q>0;ren.shadowMap.type=T.PCFShadowMap;ren.info.autoReset=false;ren.debug.checkShaderErrors=!!Q.get('dbg');
export const scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.1,400),sky=new Sky(scene,ren,q),fx=new Fx(scene),craft=new Crafts(scene,cam),extra=new Extra(scene,fx,craft,q);
/* шейдеры новой модели готовятся в фоне, кадр их не ждёт */
craft.heat=g=>{const v=g.visible;g.visible=true;const rt=ren.getRenderTarget();if(comp)ren.setRenderTarget(comp.renderTarget1);let p;try{p=ren.compileAsync(g,cam,scene)}finally{ren.setRenderTarget(rt);g.visible=v}return p};
/* чёткость подстраивается под скорость: если кадр не успевает, мир рисуется мельче, а надписи остаются чёткими */
export const DYN={on:LS('sic3d-dyn')!=='0'&&!Q.get('fix'),k:1,e:16.7,cd:2,up:6,fps:60,n:0,t:0,slow:0};
export function pace(rd){const ms=rd*1000;if(!(ms>1)||ms>240)return;DYN.n++;DYN.t+=rd;if(DYN.t>=.5){DYN.fps=Math.round(DYN.n/DYN.t);DYN.n=DYN.t=0;const f=$('#fps');if(f&&!f.hidden)setT(f,DYN.fps+' к/с'+(DYN.k<.995?', чёткость '+Math.round(DYN.k*100)+' %':''))}
  if(!DYN.on||M.job||document.hidden)return;DYN.e+=(ms-DYN.e)*.06;DYN.cd-=rd;if(DYN.cd>0)return;const was=DYN.k;
  if(DYN.e>22.5){DYN.k=Math.max(.5,DYN.k-(DYN.e>32?.2:.1));if(DYN.raised){DYN.up=Math.min(60,DYN.up*2.5);DYN.raised=0}DYN.cd=1.4;DYN.slow=was===DYN.k?DYN.slow+1:0}else if(DYN.e<18.2&&DYN.k<1){DYN.k=Math.min(1,DYN.k+.1);DYN.raised=1;DYN.cd=DYN.up}else{DYN.raised=0;DYN.cd=1}
  if(DYN.slow===4&&DYN.e>30&&QS==='auto'&&q>0&&!Q.get('q')&&!DYN.told){DYN.told=1;try{localStorage.setItem('sic3d-aq',GPU+'|'+(q-1))}catch{}if(typeof toast==='function')toast('Видеокарте тяжело. Со следующего запуска графика станет проще, вернуть её можно в настройках.','tip',7000)}
  if(was!==DYN.k)size()}
let comp=null,bloom=null,pr=Math.min(devicePixelRatio||1,q===2?2:1.25);export const V={W:1,H:1,ox:0,oy:0};
if(q>0){const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:q===2?4:2});comp=new EffectComposer(ren,rt);comp.addPass(new RenderPass(scene,cam));bloom=new UnrealBloomPass(new T.Vector2(4,4),.3,.55,.92);{const s0=bloom.setSize.bind(bloom);bloom.setSize=(w,h)=>s0(w/2,h/2)}comp.addPass(bloom);comp.addPass(new OutputPass)}
const PR=()=>pr;export function size(){V.W=innerWidth;V.H=innerHeight;const pr=PR()*DYN.k;ren.setPixelRatio(pr);ren.setSize(V.W,V.H,false);if(comp){comp.setPixelRatio(pr);comp.setSize(V.W,V.H)}cam.aspect=V.W/V.H;cam.updateProjectionMatrix();craft.px=V.H/2/Math.tan(cam.fov*D2R/2);LPX.value=craft.px*pr;craft.tr.u.px.value=craft.px}
/* угол зрения: шире за штурвалом, обычный на карте */
export function fov(v){if(Math.abs(cam.fov-v)<.02)return;cam.fov=v;cam.updateProjectionMatrix();craft.px=V.H/2/Math.tan(v*D2R/2);LPX.value=craft.px*pr*DYN.k;craft.tr.u.px.value=craft.px}
/* середина картинки приходится на свободное от пульта место */
export function shift(ox,oy){V.tx=ox;V.ty=oy}
function shifting(k){const x=lerp(V.ox,V.tx||0,k),y=lerp(V.oy,V.ty||0,k);if(Math.abs(x-V.ox)+Math.abs(y-V.oy)<.05&&cam.view)return;V.ox=x;V.oy=y;cam.setViewOffset(V.W,V.H,x,y,V.W,V.H)}
size();addEventListener('resize',size);

/* ---------- район ---------- */
export const M={world:null,job:null,want:null,built:0,T:0};
const keyOf=d=>JSON.stringify([d.def.r,d.zones.map(z=>z.k+z.n),!!d.sec,!!d.un3,d.deck&&[d.deck.x,d.deck.y,d.deck.h],d.pads.filter(p=>!p.deck).map(p=>[+p.x.toFixed(1),+p.y.toFixed(1)])]);
export function load(d){M.want=d;if(M.job)return;if(M.world&&M.world.key===keyOf(d)){adopt(d);return}
  M.job=(async()=>{await craft.info;while(!M.world||M.world.key!==keyOf(M.want))await build(M.want);adopt(M.want)})().catch(e=>{console.error(e);setT($('#load b'),'Район не построился');setT($('#load span'),String(e&&e.message||e))}).then(()=>{M.job=null})}
/* новая смена в том же районе: всё построенное остаётся, меняются только правила */
function adopt(d){const w=M.world,o=w.d;if(o!==d){const cp=(A,B)=>A.forEach((a,i)=>{const b=B[i];if(a&&b)for(const k in b)if(!(k in a))a[k]=b[k]});cp(d.fields,o.fields);cp(d.zones,o.zones);cp(d.towns,o.towns);cp([d.sec,d.deck],[o.sec,o.deck]);w.d=d}
  for(const k of[...craft.m.keys()])if(k[0]!=='p')craft.kill(k);craft.rocketsEnd([]);fx.L=[];extra.clear();U.lit.value.fill(1);M.jump=1;M.t0=null;need(d,w);ahead(d)}
async function build(d){
  const ri=d.def.r,step=async(k,t)=>{$('#load').hidden=false;$('#load i i').style.width=k*100+'%';setT($('#load span'),t);(M.log=M.log||[]).push([t,Math.round(performance.now())]);await new Promise(r=>setTimeout(r,24))},t0=performance.now();
  await step(.05,'Правила смены');const old=M.world;if(old){scene.remove(old.g);old.g.traverse(m=>{m.geometry?.dispose();if(m.material)for(const x of[].concat(m.material))x.dispose()});old.land.tM.dispose();old.land.bk?.dispose();for(const k of[...craft.m.keys()])craft.kill(k);extra.clear();M.world=null}
  const g=new T.Group;scene.add(g);const pads=padsOf(d);await step(.15,`${R.REG[ri].n}: рельеф, озёра и реки`);const land=new Land(ri,pads);craft.land=land;await step(.4,'Леса и дороги');land.build(g,q);if(q<2)land.bake(ren);await step(.65,'Города');const lamps=new Lamps;fx.chim=[];fx.L=[];const cities=new Cities(land,d.towns,lamps,g,fx,d.pads);await step(.85,'Аэродромы и закрытые объекты');const bases=new Bases(land,d,lamps,g,fx,ri);g.add(lamps.mesh(),edge(land));
  const world={g,land,cities,bases,lamps,ri,key:keyOf(d),d,deckY:.1};g.traverse(m=>{if(m.isMesh||m.isPoints||m.isLine){m.updateMatrix();if(!m.parent||m.parent===g)m.matrixAutoUpdate=cities.moving?.has(m)||bases.moving?.has(m)||false}});
  world.park=bases.parked.map((p,i)=>({key:'p'+i,...p,o:{x:p.x,y:p.z,h:p.h,v:0,alt:0,st:'ready'}}));if(d.deck)ship(d.deck,g,world);sky.envH=-9;await step(.92,'Самолёты на стоянках');
  await Promise.race([Promise.all(need(d,world)),new Promise(r=>setTimeout(r,2500))]);M.world=world;sky.set((d.def.clock+d.t*15/3600)%24,land);await step(.96,'Настраиваю свет');const rt=ren.getRenderTarget();if(comp)ren.setRenderTarget(comp.renderTarget1);const job=ren.compileAsync(scene,cam);ren.setRenderTarget(rt);await Promise.race([job,new Promise(r=>setTimeout(r,12000))]);snap(world);M.built=Math.round(performance.now()-t0);await step(1,'Готово');$('#load').hidden=true}
/* что понадобится сразу: свои истребители, вертолёты и ПВО */
const need=(d,w)=>[...new Set([...d.F,...d.B,...d.C,...(w?w.park:[]),...d.H.map(h=>({ty:h.ty==='UH60'?'SEAH':h.ty}))].map(o=>craft.code(o.ty)))].filter(Boolean).map(k=>craft.get(k).p);
/* остальных гостей смены подгружаем по одному, пока до них не дошло дело */
async function ahead(d){const L=[...new Set([...d.T,...(d.plan||[]).map(p=>p.f||p),...d.queue].map(t=>t&&t.ty&&craft.code(t.ty)))].filter(Boolean).slice(0,26);for(const k of L){if(M.world?.d!==d)return;if(!craft.c.has(k)){await craft.get(k).p;await new Promise(r=>setTimeout(r,60))}}}
/* граница района: тонкая светлая рамка по рельефу */
function edge(L){const p=[],n=60;for(const[a,b]of[[[-24,-13.7],[24,-13.7]],[[24,-13.7],[24,13.7]],[[24,13.7],[-24,13.7]],[[-24,13.7],[-24,-13.7]]])for(let i=0;i<n;i++)for(const t of[i/n,(i+1)/n]){const x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);p.push(x,L.G(x,z)+.06,z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#eaf4fa',transparent:true,opacity:.5,depthWrite:false}));m.renderOrder=5;return m}
function ship(D,g,w){const code=w.ri===4||w.ri===0?'CVN':'KUZ',c=craft.get(code);const put=()=>{if(!c.ready)return;const m=c.L0.clone(),k=2.42/c.i.L;m.scale.setScalar(k);m.rotation.y=-D.h*D2R;m.position.set(D.x,0,D.y);g.add(m);m.updateMatrixWorld(true);const rc=new T.Raycaster,h=[];for(const s of[-.62,-.3,0,.3,.6])for(const c2 of[-.04,.02]){const p=D.at(s,c2);rc.set(new T.Vector3(p.x,3,p.y),new T.Vector3(0,-1,0));const r=rc.intersectObject(m,true)[0];if(r)h.push(r.point.y)}h.sort((a,b)=>a-b);const dk=h[h.length>>1]||0,up=.115-dk;m.position.y=up;w.deckY=dk+up+.002};c.ready?put():c.p.then(put)}
/* снимок района строго сверху: им пользуются окна меню */
function snap(w){const W=Math.min(ren.domElement.width,1088),H=Math.round(W*36.8/68);if(H>ren.domElement.height)return;const o=new T.OrthographicCamera(-34,34,18.4,-18.4,1,200);o.position.set(0,60,0);o.up.set(0,0,-1);o.lookAt(0,0,0);sky.cl.visible=craft.g.visible=false;const f=scene.fog;scene.fog=null;w.land.lod(o.position);part(o,W,H,1);scene.fog=f;sky.cl.visible=craft.g.visible=true;const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(ren.domElement,0,ren.domElement.height-H,W,H,0,0,W,H);w.snap={cv:c,win:[-34,-18.4,34,18.4]};LAND.c[w.ri]=[w.snap,w.snap]}
/* вспомогательный вид в углу кадра: его тут же перерисует основной */
let pt=null;export function part(c,w,h,sh=0){const p=ren.getPixelRatio();ren.setRenderTarget(null);ren.setViewport(0,0,w/p,h/p);ren.setScissor(0,0,w/p,h/p);ren.setScissorTest(true);const a=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=!!sh;
  // те же настройки, что у основного кадра: иначе каждый шейдер готовился бы дважды
  if(comp){if(!pt){pt=new EffectComposer(ren,new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4}));pt.setPixelRatio(1);pt.addPass(new RenderPass(scene,c));pt.addPass(new OutputPass)}if(pt.w0!==w||pt.h0!==h){pt.setSize(pt.w0=w,pt.h0=h);ren.setRenderTarget(null)}pt.passes[0].camera=c;pt.render(0)}else{ren.clear();ren.render(scene,c)}ren.setRenderTarget(null);ren.shadowMap.autoUpdate=a;ren.setScissorTest(false);ren.setViewport(0,0,V.W,V.H)}
export const dom=ren.domElement;export const expo=k=>{ren.toneMappingExposure=k};

/* ---------- кадр ---------- */
let last=performance.now(),fT=0,fN=0;export const F={fps:60};
export const lerpH=(a,b,k)=>{let d=((b-a+36)%24)-12;return(a+d*k+24)%24};
export function clock(){const now=performance.now(),rd=Math.min(.1,(now-last)/1000);last=now;fT+=rd;fN++;if(fT>.5){F.fps=fN/fT;fT=fN=0}U.t.value+=rd;return rd}
export const rest=()=>{DYN.cd=Math.max(DYN.cd,2);DYN.e=16.7};
/* мир: свет, города, дым. C: камера, g: игровое время кадра */
export function live(d,C,g,rd){const w=M.world,h=(d.def.clock+d.t*15/3600)%24;if(M.jump||Math.abs(h-(sky.h??-9))>.02)sky.set(sky.h==null||M.jump?h:lerpH(sky.h,h,1-Math.exp(-rd*2.2)),w.land);M.jump=0;if(d.deck)d.deck.Y=w.deckY;
  const v=U.lit.value;d.towns.forEach((t,i)=>{v[i]=t.dark?(v[i]>.02?(Math.random()<.3?v[i]*.4:Math.min(1,v[i]*1.1))*Math.exp(-rd*1.4):0):Math.min(1,v[i]+rd*.7)});for(const z of d.zones){if(!z.wallMat)continue;const hot=d.T.some(t=>t.st==='fly'&&(t.br===z||t.zn===z||t.town===z&&t.goal==='town'));z.wallMat.uniforms.hot.value=lerp(z.wallMat.uniforms.hot.value,hot?1:0,1-Math.exp(-rd*4))}
  w.land.tick(g);w.cities.tick(g);w.bases.tick(g);shifting(1-Math.exp(-rd*7));cam.updateMatrixWorld()}
export function paint(C,g){const w=M.world,far=C.mode==='map';fx.step(g,craft.px*pr*DYN.k,{x:C.x,z:C.z,r:Math.max(9,C.dist*1.1)});w.land.lod(cam.position);if(q>0){const mv=M.shj!==M.world||(M.shn=(M.shn||0)+1)%(far?3:q===1?2:1)===0;ren.shadowMap.autoUpdate=false;if(mv){M.shj=M.world;sky.follow(new T.Vector3(C.x,C.y,C.z),far?C.dist:6);ren.shadowMap.needsUpdate=true}}else sky.follow(new T.Vector3(C.x,C.y,C.z),far?C.dist:6);sky.cu.far.value=far?C.dist:6;ren.info.reset();if(comp){bloom.strength=lerp(.16,.42,U.night.value);bloom.threshold=lerp(1.0,.72,U.night.value);comp.render()}else ren.render(scene,cam)}

/* ---------- авторы моделей ---------- */
let whoOk=0;export async function who(){$('#who').hidden=false;if(whoOk)return;whoOk=1;const L=await(await fetch('models/web/authors.json')).json(),A=new Map,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);for(const x of L){if(!A.has(x[2]))A.set(x[2],[]);A.get(x[2]).push(x)}$('#whoL').innerHTML=[...A].sort((a,b)=>b[1].length-a[1].length).map(([a,l])=>`<h3>${esc(a)}</h3>`+l.map(x=>`<div><a href="${esc(x[4])}" target="_blank" rel="noopener">${esc(x[1])}</a><span>${esc(x[3]||'')}</span></div>`).join('')).join('')}
$('#who button').onclick=()=>$('#who').hidden=true;$('#who').onclick=e=>{if(e.target.id==='who')$('#who').hidden=true};$('#gph button').onclick=()=>$('#gph').hidden=true;$('#gph').onclick=e=>{if(e.target.id==='gph')$('#gph').hidden=true};if(weak&&GP==='high')$('#gpu').hidden=false;if(LS('sic3d-fps')==='1')$('#fps').hidden=false;

window.T3={DYN,M,F,scene,cam,sky,fx,craft,extra,ren,GPU,q,SECRET,V,get pr(){return pr},bench(n=40){const px=new Uint8Array(4),B=G.B,t0=performance.now();let c=0;for(let i=0;i<n;i++){const a=performance.now();last=a-16.7;G.d.step(.016);B.draw(.016);c+=performance.now()-a;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}return{ms:+((performance.now()-t0)/n).toFixed(1),cpu:+(c/n).toFixed(1),tri:+(ren.info.render.triangles/1e6).toFixed(2),calls:ren.info.render.calls}}};
