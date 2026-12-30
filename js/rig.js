/* =====================================================================
   ПУСКОВЫЕ. Модель установки приходит одним куском. Здесь от неё
   отделяется пусковая часть: она поворачивается за целью, а на марше
   складывается. Ещё здесь описано, как стреляет каждая установка.
   ===================================================================== */
import*as T from'three';
import{clamp,D2R}from'./util.js';
/* a угол пуска, cold холодный старт (двигатель включается в воздухе), t0 когда он включается,
   t1 когда ракета вышла на курс, pop высота выброса, acc разгон, rise набор высоты, sz размер ракеты */
export const LAUNCH={
  S400:{a:90*D2R,cold:1,t0:.62,t1:1.9,pop:.36,acc:.8,rise:.9,sz:.15},
  IRIS:{a:88*D2R,t0:0,t1:1.25,acc:1.0,rise:.7,sz:.1},
  PAT:{a:34*D2R,t0:0,t1:1.1,acc:1.15,rise:.5,sz:.14},
  BUK:{a:42*D2R,t0:0,t1:1.0,acc:1.15,rise:.5,sz:.13},
  NAS:{a:30*D2R,t0:0,t1:.95,acc:1.2,rise:.35,sz:.1},
  PANT:{a:14*D2R,t0:0,t1:.8,acc:1.4,rise:.3,sz:.08},
  THAD:{a:62*D2R,t0:0,t1:1.3,acc:1.5,rise:1.6,sz:.085}};
/* размеры в метрах модели, нос в сторону -z. box: z0,z1, нижняя граница y, полуширина. az: ось поворота (z) или null.
   el: ось подъёма [y,z], up и dn: наклон в бою и на марше. mz: срезы труб. flip: модель стоит задом наперёд. bin: лишнее */
const SPEC={
  S400:{box:[-1.15,6.8,-.1,9],az:null,el:[-.25,6.25],up:90,dn:0,mz:[[.85,1.4,-1],[-.85,1.4,-1],[.85,.45,-1],[-.85,.45,-1]],mis:[-3.6,3.7,-1.25,.75]},
  PAT:{box:[1.2,5.3,-1,9],az:3.7,el:[-.9,4.9],up:0,dn:-31,mz:[[.55,1.73,1.7],[-.55,1.73,1.7],[.55,1.25,1.45],[-.55,1.25,1.45]]},
  NAS:{box:[-9,9,-1.3,1.75],az:.39,mz:[[.95,2.7,-2.7],[0,2.7,-2.7],[-.95,2.7,-2.7],[.95,1.85,-3.1],[0,1.85,-3.1],[-.95,1.85,-3.1]]},
  BUK:{box:[-3.4,3.5,-.74,9],az:.4,flip:1,mz:[[1.05,3.2,.7],[-1.05,3.2,.7],[.35,3.2,.7],[-.35,3.2,.7]]},
  IRIS:{box:[-1,6.8,-.1,9],az:null,el:[-.25,5.9],up:90,dn:0,mz:[[.73,1.2,-.95],[-.73,1.2,-.95],[.73,.35,-.95],[-.73,.35,-.95]]},
  THAD:{box:[90,91,90,.1],az:null,mz:[[.95,3.3,1.7],[-.95,3.3,1.7],[.32,3.3,1.7],[-.32,3.3,1.7],[.95,2.9,1.2],[-.95,2.9,1.2],[.32,2.9,1.2],[-.32,2.9,1.2]]},
  PANT:{box:[-1.2,4.2,-.4,9],az:1.6,mz:[[1.25,.8,-1.1],[-1.25,.8,-1.1],[1.25,.4,-1.1],[-1.25,.4,-1.1]]}};

/* связные куски сетки: кусок целиком идёт либо в пусковую, либо в машину */
function islands(m){const g=m.geometry,p=g.attributes.position,n=p.count,id=new Int32Array(n),mp=new Map,v=new T.Vector3,P=new Float32Array(n*3);m.updateMatrix();for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;const k=Math.round(v.x*400)+'_'+Math.round(v.y*400)+'_'+Math.round(v.z*400);const o=mp.get(k);if(o==null){mp.set(k,i);id[i]=i}else id[i]=o}
  const f=i=>{while(id[i]!==i)i=id[i]=id[id[i]];return i},I=g.index?g.index.array:Uint32Array.from({length:n},(_,i)=>i);for(let i=0;i<I.length;i+=3){const a=f(I[i]),b=f(I[i+1]),c=f(I[i+2]);id[b]=a;id[f(c)]=a}
  const R=new Map;for(let i=0;i<I.length;i+=3){const k=f(I[i]);let o=R.get(k);if(!o)R.set(k,o={t:[],a:[1e9,1e9,1e9],b:[-1e9,-1e9,-1e9]});o.t.push(I[i],I[i+1],I[i+2]);for(let j=0;j<3;j++)for(let q=0;q<3;q++){const w=P[I[i+j]*3+q];if(w<o.a[q])o.a[q]=w;if(w>o.b[q])o.b[q]=w}}return[...R.values()]}
const grow=(b,i)=>{b.expandByPoint(new T.Vector3(...i.a));b.expandByPoint(new T.Vector3(...i.b))};
const piece=(m,L)=>{const g=new T.BufferGeometry;for(const k in m.geometry.attributes)g.setAttribute(k,m.geometry.attributes[k]);g.setIndex(L.flat());g.computeBoundingSphere();const r=new T.Mesh(g,m.material);r.castShadow=m.castShadow;r.receiveShadow=m.receiveShadow;r.applyMatrix4(m.matrix);return r};

/* модели, которые пришли с задранным носом или на подставках */
const TILT={A319:-.281,T154:-.09},CUT={YK40:1.6},FLIP=new Set(['B2','B21']),ONEOF={BLN:[-6.5,-3.8,10]};
export function level(o){const a=TILT[o.code],k=CUT[o.code],one=ONEOF[o.code];if(FLIP.has(o.code)){o.fl=1;const q=new T.Matrix4().makeRotationY(Math.PI);for(const n of['L0','L1'])for(const m of o[n].children)m.applyMatrix4(q)}
  if(one){const[x,z,r]=one,box=new T.Box3,v=new T.Vector3;for(const n of['L0','L1']){for(const m of o[n].children.slice()){cutBy(m,(a,b,c)=>Math.hypot((a.x+b.x+c.x)/3-x,(a.z+b.z+c.z)/3-z)<r);const I=m.geometry.index,p=m.geometry.attributes.position;if(!I||!I.count){o[n].remove(m);continue}if(n==='L0')for(let i=0;i<I.count;i++)box.expandByPoint(v.fromBufferAttribute(p,I.getX(i)).applyMatrix4(m.matrix))}}const c=box.getCenter(new T.Vector3),s=box.getSize(new T.Vector3);for(const n of['L0','L1'])for(const m of o[n].children)m.applyMatrix4(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));o.i={...o.i,L:Math.max(s.x,s.z)*1.1,b:s.x,h:s.y}}
  if(!a&&!k)return;const v=new T.Vector3;let lo=1e9,hi=-1e9;for(const n of['L0','L1']){const q=a?new T.Matrix4().makeRotationX(a):null;let y0=1e9;for(const m of o[n].children){if(q)m.applyMatrix4(q);m.updateMatrix();const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=v.fromBufferAttribute(p,i).applyMatrix4(m.matrix).y;if(y<y0)y0=y;if(n==='L0'&&y>hi)hi=y}}
    if(k){y0+=k;for(const m of o[n].children)cutBy(m,(a,b,c)=>a.y>y0&&b.y>y0&&c.y>y0)}if(n==='L0')lo=y0}const mid=(lo+hi)/2;for(const n of['L0','L1'])for(const m of o[n].children)m.applyMatrix4(new T.Matrix4().makeTranslation(0,-mid,0));o.i={...o.i,h:hi-lo,g:o.i.g&&o.i.g.map(b=>[...b.slice(0,4),b[4]-mid])}}
/* винты: у каждого своя ось. У «Чинука» оба пришли одним куском, делим их пополам */
const HUB={CH47:[[0,1.86,-6.17,18.9,.1253],[0,2.82,5.87,18.9,0]]};
export function rotors(o){if(!o.R)return;const H=HUB[o.code];if(!H){o.Rs=[{g:o.R,p:o.rp.clone(),y:o.ry||0,r:o.rr||o.i.r}];return}const to=new T.Matrix4().makeTranslation(o.rp.x,o.rp.y,o.rp.z);if(o.fl)to.premultiply(new T.Matrix4().makeRotationY(Math.PI));o.Rs=H.map(h=>({g:new T.Group,p:new T.Vector3(h[0],h[1],h[2]),y:0,r:h[3]}));for(const m of o.R.children.slice()){m.applyMatrix4(to);const z=new Map,B=[];const rear=[];for(const i of islands(m))((i.a[2]+i.b[2])/2>0?rear:B).push(i.t);[B,rear].forEach((L,i)=>{if(!L.length)return;const h=H[i],p=piece(m,L);p.applyMatrix4(new T.Matrix4().makeTranslation(-h[0],-h[1],-h[2]));if(h[4])p.applyMatrix4(new T.Matrix4().makeRotationX(h[4]));o.Rs[i].g.add(p)})}}
/* отбор треугольников сетки: остаются те, для которых ok, остальные возвращаются списком */
function cutBy(m,ok){const g=m.geometry,p=g.attributes.position,I=g.index?g.index.array:Uint32Array.from({length:p.count},(_,i)=>i),A=[],B=[],P=new Float32Array(p.count*3),v=new T.Vector3,t=[0,1,2].map(()=>new T.Vector3);m.updateMatrix();for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(m.matrix).toArray(P,i*3);for(let i=0;i<I.length;i+=3){for(let j=0;j<3;j++)t[j].fromArray(P,I[i+j]*3);(ok(...t)?A:B).push(I[i],I[i+1],I[i+2])}if(B.length){const n=new T.BufferGeometry;for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(A);n.computeBoundingSphere();m.geometry=n}return B}
/* шасси отдельно от корпуса: ящики стоек найдены заранее, лежат в models.json */
export function gear(o){const X=o.i.g;if(!X||!X.length)return;const top=Math.max(...X.map(b=>b[4]));for(const n of['L0','L1']){const G=o[n],w=new T.Group;w.name='gear';w.position.y=top;for(const m of G.children.slice()){const B=cutBy(m,(a,b,c)=>!X.some(q=>Math.min(a.y,b.y,c.y)<q[4]-.06&&[a,b,c].every(v=>v.x>q[0]-.12&&v.x<q[1]+.12&&v.z>q[2]-.12&&v.z<q[3]+.12)));if(!B.length)continue;const r=piece(m,[B]);r.applyMatrix4(new T.Matrix4().makeTranslation(0,-top,0));w.add(r)}G.add(w)}o.gear=1}
export function rig(o){const S=SPEC[o.code];if(!S)return;const[z0,z1,y0,hx]=S.box,ey=S.el?S.el[0]:0,ez=S.el?S.el[1]:0,az=S.az??0;
  for(const n of['L0','L1']){const G=o[n],turn=new T.Group,lift=new T.Group,mis=new T.Group;turn.name='turn';lift.name='lift';turn.position.z=az;lift.position.set(0,ey,ez-az);turn.add(lift);const back=new T.Matrix4().makeTranslation(0,-ey,-ez),box=[new T.Box3,new T.Box3];
    for(const m of G.children.slice()){const A=[],B=[],C=[];for(const i of islands(m)){const c=[0,1,2].map(q=>(i.a[q]+i.b[q])/2);if(S.mis&&c[1]<S.mis[2]&&Math.abs(c[0])<S.mis[3]&&i.b[1]<S.mis[2]+.35&&c[2]>S.mis[0]&&c[2]<S.mis[1]){C.push(i.t);grow(box[1],i)}else{grow(box[0],i);(c[2]>z0&&c[2]<z1&&i.a[1]>y0-.25&&c[1]>y0&&Math.abs(c[0])<hx?A:B).push(i.t)}}
      if(!A.length&&!C.length)continue;G.remove(m);if(B.length)G.add(piece(m,B));if(A.length){const r=piece(m,A);r.applyMatrix4(back);lift.add(r)}if(C.length&&n==='L0')mis.add(piece(m,C))}
    G.add(turn);if(S.flip)G.rotation.y=Math.PI;if(mis.children.length){const b=box[1],c=b.getCenter(new T.Vector3);for(const m of mis.children)m.applyMatrix4(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z));const w=new T.Group;w.add(mis);o.mis=w;o.misL=b.max.z-b.min.z}
    if(n==='L0'&&S.mis)o.low=box[0].min.y}
  o.rig={S,bind(e,k){e.tn=[e.A,e.B].map(g=>g.getObjectByName('turn'));e.lf=[e.A,e.B].map(g=>g.getObjectByName('lift'));e.up=1;if(o.low!=null)e.hh=-o.low*k;
    e.muz=v=>{const M=S.mz,q=M[(e.shot=(e.shot||0)+1)%M.length],g=e.lf[0];e.g.updateMatrixWorld(true);return g.localToWorld(v.set(q[0],q[1]-ey,q[2]-ez))}}}}
/* b: установка из правил. На марше труба лежит, на месте поднимается и смотрит туда, куда целится расчёт */
export function aim(e,b,S,dt){const mv=b.st==='fold'||b.st==='move'||b.st==='set'&&b.tm>1.4;e.up=clamp(e.up+(mv?-1:1)*dt*.55,0,1);const k=e.up*e.up*(3-2*e.up);if(S.el)for(const l of e.lf)if(l)l.rotation.x=(S.dn+(S.up-S.dn)*k)*D2R;
  if(S.az!=null){let d=((b.aim-b.h+540)%360)-180;d*=k;const r=-d*D2R;for(const t of e.tn)if(t){let q=((r-t.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;t.rotation.y+=q*(1-Math.exp(-dt*7))}}
  // отдача: машина приседает и качается
  e.kick=Math.max(0,(e.kick||0)-dt*1.5);const s=e.kick*e.kick;e.b.rotation.x=Math.sin(e.kick*22)*.018*s;e.b.position.y=-.006*s}
