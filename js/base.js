/* =====================================================================
   АЭРОДРОМЫ. Гражданские с вокзалом и вышкой, военные с укрытиями, пять
   секретных (у каждого свой вид) и военные объекты под запретной зоной.
   Всё строится в осях полосы: s вдоль, c вбок, как в правилах (Field.pt).
   ===================================================================== */
import*as T from'three';
import{R,U,GLN,clamp,lerp,mulberry,TAU,D2R,FK,smooth,Build,matVC,matVCd,matGlow}from'./util.js';
import{beamMat}from'./city.js';

/* площадки под застройку: их ровняет местность */
import{unHQ}from'./un3.js';
export function padsOf(d){
  const P=[];for(const f of[...d.fields,...(d.sec?[d.sec]:[])])P.push({x:f.x,z:f.y,ux:f.ux,uz:f.uy,vx:f.rx,vz:f.ry,a0:-2.3,a1:2.3,b0:f.mil&&!f.sec?-1.2:-.62,b1:f.sec?2:1.75,m:.95,dry:.5,f});
  for(const z of d.zones)if(z.k!=='sec')P.push({x:z.x,z:z.y,ux:1,uz:0,vx:0,vz:1,a0:-1.32,a1:1.32,b0:-1.32,b1:z.k==='nuke'?.8:1.32,m:.8,dry:.1,o:z});
  for(const t of d.towns)P.push({x:t.x,z:t.y,r:t.r*1.12,m:.9,k:.86,t});if(d.un3)P.push({x:d.un3.x,z:d.un3.y,ux:1,uz:0,vx:0,vz:1,a0:-.86,a1:.86,b0:-.66,b1:.66,m:.5,dry:.2,un:d.un3});return P}
/* что внутри секретной базы */
export const SECRET=[
  {n:'Лесной тайник',d:'ангары под насыпью с деревьями, маскировочные сети',pr:['SU75','MG41','SU47']},
  {n:'Скальный портал',d:'ворота в скале, береговая батарея и купола',pr:['SU47','MFI','YF12']},
  {n:'Подгорная база',d:'полоса уходит в тоннель под горой',pr:['MG41','SU75','MFI']},
  {n:'Полярный купол',d:'три белых купола, ангары с подогревом и антенное поле',pr:['MFI','SU47','SU57']},
  {n:'Ангар 60',d:'гигантский цех, где собирают опытные машины',pr:['J36','F47','NGF']}];

export class Bases{
  constructor(land,d,lamps,grp,fx,ri){this.L=land;this.d=d;this.lamps=lamps;this.g=grp;this.fx=fx;this.ri=ri;this.anim=[];this.B=new Build;this.GL=new Build;this.trees=[];this.parked=[];this.ice=!!land.P.ice;
    for(const p of land.pads){if(p.f){this.F=p.f;p.f.Y=p.y;this.fm(p);p.f.sec?this.secret(p):p.f.mil?this.mil(p):this.civ(p);this.B.pop();this.GL.pop()}else if(p.o){p.o.Y=p.y;this.obj(p)}else if(p.un){p.un.Y=p.y;this.anim.push(unHQ(p,lamps,grp))}}
    for(const z of d.zones)this.wall(z,land);
    const grass=this.B.mesh(matVCd);this.g.add(grass);if(!this.GL.empty){const m=this.GL.mesh(matGlow);m.castShadow=false;this.g.add(m)}this.forest()}
  /* оси полосы: x вдоль, z вбок; единица чертежа FK */
  fm(p){const f=p.f,m=new T.Matrix4().makeBasis(new T.Vector3(f.ux,0,f.uy),new T.Vector3(0,1,0),new T.Vector3(f.rx,0,f.ry)).setPosition(f.x,p.y,f.y).multiply(new T.Matrix4().makeScale(FK,1,FK));this.M=m;this.B.push(m);this.GL.push(m);this.y0=p.y}
  W(s,c){const q=this.F.pt(s,c);return[q.x,q.y]}
  lamp(s,h,c,col,sz,bl=0,g=15){const q=this.W(s,c);this.lamps.add(q[0],this.y0+h,q[1],col,sz,g,bl)}
  tick(dt){for(const a of this.anim)a(dt)}
  spin(b,s,h,c,w,mat=matVC,ax='y'){const q=this.W(s,c),m=b.mesh(mat);m.position.set(q[0],this.y0+h,q[1]);this.g.add(m);(this.moving=this.moving||new Set).add(m);this.anim.push(dt=>{m.rotation[ax]+=w*dt});return m}

  strip(o={}){                                               // полоса, рулёжка, огни
    const B=this.B,as=o.as||'#4b545b',tx=o.tx||'#8f9793',wh='#eef2f2';B.box(0,.0005,0,2.8,.0035,.26,tx);B.box(0,.001,0,2.72,.005,.2,as);
    for(let i=0;i<17;i++)B.box(-1.04+i*.13,.0062,0,.075,.0006,.0055,wh);for(const m of[-1,1]){for(let i=-3;i<=3;i++)if(i)B.box(m*1.285,.0062,i*.026,.11,.0006,.012,wh);for(const k of[.98,.82])for(const s of[-1,1])B.box(m*k,.0062,s*.045,.075,.0006,.02,wh);B.box(m*1.345,.0062,0,.008,.0006,.2,wh)}for(const s of[-1,1])B.box(0,.0062,s*.096,2.7,.0006,.004,wh);
    B.box(0,.0008,.32,2.5,.0032,.075,tx);for(const x of[-1.2,-.45,.45,1.2])B.box(x,.0007,.19,.075,.003,.27,tx);for(let i=0;i<34;i++)B.box(-1.2+i*.0727,.0042,.32,.05,.0005,.004,'#d9b53c');
    if(!o.dark){for(let i=0;i<=20;i++)for(const m of[-1,1])this.lamp(-1.34+i*.134,.012,m*.112,'#fff0c4',.034);for(const m of[-1,1]){for(let i=1;i<8;i++)this.lamp(m*(1.4+i*.075),.012,0,'#ffffff',.045,i===1?0:.9);for(let i=-3;i<=3;i++){this.lamp(m*1.38,.012,i*.033,'#41ff7a',.032)}for(let i=0;i<2;i++)this.lamp(m*1.2,.014,-.15-i*.02,i?'#ff4a35':'#ffffff',.05)}for(let i=0;i<=24;i++)for(const s of[-1,1])this.lamp(-1.2+i*.1,.01,.32+s*.042,'#4a86ff',.022)}}
  tower(s,c,h=.3,col='#e9edec'){const B=this.B;B.cyl(s,0,c,.026,.018,h*.75,col,12);B.cyl(s,h*.75,c,.024,.045,h*.07,'#8c979c',10);B.cyl(s,h*.82,c,.045,.048,h*.13,'#2f4c5c',10);B.cyl(s,h*.95,c,.052,.05,.012,col,10);B.rod([s,h,c],[s,h+.07,c],.0025,'#d0392e');this.lamp(s,h+.075,c,'#ff3a2a',.055,.8);this.GL.cyl(s,h*.84,c,.0455,.0485,h*.09,'#6b5a34',10)}
  radar(s,c,h=.1){const B=this.B;B.cyl(s,0,c,.022,.016,h,'#b4bcba',10);const b=new Build;b.push(new T.Matrix4().makeRotationZ(-.18));b.box(0,0,0,.012,.042,.13,'#d5663a');b.pop();b.box(0,-.008,0,.02,.012,.02,'#7d878a');this.spin(b,s,h+.01,c,1.5)}
  dome(s,c,r){const g=new T.IcosahedronGeometry(1,2);g.computeVertexNormals();this.B.cyl(s,0,c,r*.62/FK,r*.62/FK,r*.4,'#aeb6b5',16);this.B.add(g,'#f2f5f5',new T.Matrix4().makeScale(r/FK,r,r/FK).setPosition(s,r*1.05,c))}
  fence(s0,s1,c0,c1,o={}){const B=this.B,q=[[s0,c0,s1,c0],[s1,c0,s1,c1],[s1,c1,s0,c1],[s0,c1,s0,c0]];for(const[a,b,c,d]of q){const l=Math.hypot(c-a,d-b),n=Math.ceil(l/.14);for(let i=0;i<=n;i++){const t=i/n;B.box(lerp(a,c,t),0,lerp(b,d,t),.004,.034,.004,'#7f888a')}for(const h of[.012,.022,.032])B.rod([a,h,b],[c,h,d],.0009,'#a6afb0',3);if(o.lit)for(let i=0;i<n;i+=2){const t=(i+.5)/n;this.lamp(lerp(a,c,t),.04,lerp(b,d,t),'#ffdca0',.034)}}}
  car(s,c,k,r=0){this.B.box(s,.004,c,.02,.008,.01,k,r);this.B.box(s,.011,c,.011,.006,.009,'#26323a',r)}
  truck(s,c,k,r=0){this.B.at(s,.004,c,r);this.B.box(-.006,0,0,.034,.016,.014,k);this.B.box(.018,0,0,.012,.013,.013,'#39464d');this.B.pop()}

  civ(p){
    const B=this.B,F=p.f,r=mulberry(F.i*7+3),con='#b9c0ba';this.strip();B.box(0,.0009,.62,1.86,.0034,.36,con);for(const x of[-.45,.45])B.box(x,.0008,.41,.075,.0032,.14,'#8f9793');
    // вокзал: стеклянная волна с крыльями к самолётам
    const T0=(x,w,h,d,z)=>{B.box(x,0,z,w,h,d,'#7fa7b8');for(let i=0;i<w/.045;i++)B.box(x-w/2+.0225+i*.045,0,z-d/2-.001,.005,h,.004,'#eef3f3');this.GL.box(x,.006,z-d/2-.0025,w*.98,h*.72,.002,'#7a5a2c');B.add(new T.CylinderGeometry(1,1,w*1.04,14,1,false,-Math.PI/2,Math.PI).rotateZ(Math.PI/2).rotateX(Math.PI),'#eef2f1',new T.Matrix4().makeScale(1,h*.42,d*.6).setPosition(x,h,z))};
    T0(0,.62,.085,.15,.95);T0(-.5,.42,.055,.11,.94);T0(.5,.42,.055,.11,.94);for(const x of[-.52,0,.52]){B.box(x+.09,.03,.8,.022,.02,.2,'#d3dadb');B.cyl(x+.09,0,.72,.006,.006,.03,'#8f999c',6)}
    B.box(0,.0005,1.17,1.3,.003,.16,'#6d7679');const K=['#d8473a','#f2f4f4','#2d6da8','#30373c','#e3b23c','#5f9a6a'];for(let j=0;j<3;j++)for(let i=0;i<46;i++)if(r()<.62)this.car(-.61+i*.0265,1.115+j*.045,K[r()*6|0],Math.PI/2);
    this.tower(.86,.93,.34);this.radar(-1.24,.6);for(let i=0;i<4;i++)B.cyl(1.14+(i%2)*.1,0,1.08+(i>>1)*.1,.04,.04,.045,'#e6ebea',16);this.pad(1.36,.75);this.pad(-1.36,.75);for(let i=0;i<2;i++){B.arch(-1.02+i*.0,.0,1.02-i*.0,.2,.095,.2,i?'#9fb0b8':'#c3cdd0',0,12);if(!i)B.box(-1.02,0,.915,.16,.07,.004,'#4d5d66')}
    for(let i=0;i<4;i++)this.truck(-.7+i*.38+r()*.05,.52+r()*.02,['#f0f3f3','#e3b23c','#3b78a8'][i%3],r()*.6);for(let i=0;i<9;i++){const s=-.84+i*.21;B.rod([s,0,.46],[s,.075,.46],.0022,'#8f999c',4);this.lamp(s,.078,.46,'#ffe3ad',.075)}
    [-.52,0,.52].forEach((x,i)=>{const q=F.pt(x,.63);this.parked.push({ty:['A20N','B738','B38M','A21N','BCS3','T204'][(i*2+F.i*3+this.ri)%6],x:q.x,z:q.y,y:p.y,h:F.h+(F.side>0?90:-90)+180,s:.8})})}

  /* вертолётная площадка */
  pad(s,c){const B=this.B;B.cyl(s,.0006,c,.13,.13,.0045,'#6b7577',28);B.tor(s,.0056,c,.11,.0035,'#f2f5f5',Math.PI/2);for(const k of[-1,1])B.box(s+k*.03,.0052,c,.011,.0008,.09,'#f2f5f5');B.box(s,.0052,c,.05,.0008,.011,'#f2f5f5');for(let i=0;i<6;i++)this.lamp(s+Math.cos(i*TAU/6)*.125,.01,c+Math.sin(i*TAU/6)*.125,'#7dffa0',.03)}
  shelter(x,c,col,o={}){const B=this.B;B.arch(x,0,c,.4,.12,.3,col,0,12);B.arch(x,.0,c-.152,.36,.108,.01,'#1d2528',0,12);B.arch(x,.0,c-.148,.41,.125,.014,'#59655c',0,12)}
  mil(p){
    const B=this.B,F=p.f,gr=this.ice?'#93a1a6':'#66765a';this.strip();B.box(0,.0009,.66,2.24,.0034,.42,'#a5ada7');for(const x of[-.3,.5])B.box(x,.0008,.42,.06,.0032,.14,'#8f9793');
    for(let k=0;k<4;k++){const x=-.78+k*.52;B.box(x,.0012,.65,.4,.0036,.36,'#b6bdb6');B.box(x,.0052,.65,.007,.0005,.3,'#d9b53c');this.shelter(x,1.02,gr);for(let i=0;i<5;i++)B.arch(x,.001,.9+i*.06,.408,.1222,.008,this.ice?'#7f8d92':'#4f5e45',0,10)}
    this.tower(1.27,1.03,.24,'#d3d9d2');this.radar(-1.36,1.05,.12);for(const[x,z]of[[-1.42,.6],[-1.42,.76],[-1.28,.68]])B.cyl(x,0,z,.05,.05,.04,'#dfe5e2',16);B.box(1.34,0,.66,.2,.06,.14,'#b0705f');B.roof(1.34,.06,.66,.21,.035,.15,'#6f4236');for(let i=0;i<4;i++)this.truck(1.0+i*.045,1.2,'#5d6b4e',Math.PI/2);
    B.box(.05,.0008,-.6,.62,.0034,.34,'#a5ada7');B.box(.05,.0007,-.27,.07,.003,.36,'#8f9793');this.fence(-1.68,1.68,-.86,1.3,{lit:1});for(let i=0;i<9;i++){const s=-1.04+i*.26;B.rod([s,0,.88],[s,.07,.88],.002,'#7f888a',4);this.lamp(s,.073,.88,'#ffdca0',.06)}}

  /* вышка охраны с прожектором */
  watch(s,c,a0){const B=this.B;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])B.rod([s+i*.018,0,c+j*.018],[s+i*.013,.11,c+j*.013],.0025,'#6b7578',4);B.box(s,.11,c,.046,.03,.046,'#56625a');B.box(s,.14,c,.056,.005,.056,'#39443e');const q=this.W(s,c),g=new T.Mesh(new T.ConeGeometry(.12,1.05,16,1,true).translate(0,-.525,0).rotateX(-Math.PI/2),beamMat('#e4f1ff'));const G=new T.Group;G.position.set(q[0],this.y0+.15,q[1]);g.rotation.x=.17;G.add(g);g.renderOrder=7;this.g.add(G);let t=a0*3;this.anim.push(dt=>{t+=dt*.45;G.rotation.y=a0+Math.sin(t)*.9;G.visible=U.night.value>.08});this.lamp(s,.15,c,'#f2f8ff',.1)}
  gate(x,z,ry,w,h){const B=this.B;B.at(x,0,z,ry);B.box(0,0,0,w*1.25,h*1.22,.1,'#8a8d88');B.box(0,0,.052,w,h,.006,'#171d20');for(let i=0;i<6;i++)B.box(-w*.56,h*(i/6),.056,.02,h/12,.004,i%2?'#1d1d1d':'#e3b23c'),B.box(w*.56,h*(i/6),.056,.02,h/12,.004,i%2?'#1d1d1d':'#e3b23c');B.pop();this.GL.at(x,0,z,ry);this.GL.box(0,h*.92,.057,w*.9,h*.05,.003,'#8a2a1c');this.GL.pop()}
  /* холм или скала, в котором спрятаны ангары */
  hill(s,c,rx,h,rz,col,seed,trees=1){const g=new T.IcosahedronGeometry(1,3),a=g.attributes.position,r=mulberry(seed),mp=new Map;for(let i=0;i<a.count;i++){const k=[0,1,2].map(j=>a.array[i*3+j].toFixed(3)).join();if(!mp.has(k))mp.set(k,.86+r()*.22);const q=mp.get(k);a.setXYZ(i,a.getX(i)*q,Math.max(-.1,a.getY(i)*q),a.getZ(i)*q)}g.computeVertexNormals();this.B.add(g,col,new T.Matrix4().makeScale(rx,h,rz).setPosition(s,0,c));
    if(trees)for(let i=0;i<rx*rz*150;i++){const t=r()*TAU,q=Math.sqrt(r())*.86;this.trees.push([...this.W(s+Math.cos(t)*q*rx,c+Math.sin(t)*q*rz),this.y0+h*Math.sqrt(Math.max(0,1-q*q))*.9,.6+r()*.5])}}
  net(x,c,w,d){const B=this.B,col=this.ice?'#b9c4c8':'#5f7348';const g=new T.PlaneGeometry(w,d,5,4).rotateX(-Math.PI/2),a=g.attributes.position;for(let i=0;i<a.count;i++){const u=a.getX(i)/w*2,v=a.getZ(i)/d*2;a.setY(i,.085+.03*(1-u*u)*(1-v*v)+((i*7)%3)*.004)}g.computeVertexNormals();B.add(g,col,B.T(x,0,c));for(const i of[-1,1])for(const j of[-1,1])B.rod([x+i*w/2,0,c+j*d/2],[x+i*w/2,.088,c+j*d/2],.003,'#5b5447',4)}

  secret(p){
    const B=this.B,ri=this.ri,S=SECRET[ri],F=p.f,cam=this.ice?['#a9b4b8','#98a5aa']:ri===2?['#7d7565','#6d6657']:['#5f6a58','#525d4c'];this.strip({as:cam[1],tx:cam[0]});
    const r=mulberry(ri*31+5);for(let i=0;i<26;i++)B.box(-1.3+r()*2.6,.0066,(r()-.5)*.17,.08+r()*.12,.0005,.03+r()*.05,this.ice?['#c9d3d7','#8d9aa0','#b7c2c7'][i%3]:['#48553f','#6c7355','#3f4a3d'][i%3],r()*.6);
    B.box(0,.0009,.72,2.3,.0034,.5,cam[0]);
    for(const[s,c,a]of[[-1.62,-.38,0],[1.62,-.38,2],[-1.62,1.42,4],[1.62,1.42,1]])this.watch(s,c,a);this.fence(-1.68,1.68,-.44,1.48,{lit:1});this.fence(-1.74,1.74,-.5,1.54);B.box(1.7,0,.32,.05,.045,.05,'#d9ddd8');B.rod([1.71,.02,.29],[1.71,.02,.38],.003,'#d0392e');
    this['s'+ri](r);this.sign(p.f.n.replace(/\D/g,''),1.02,.0062,.72,.3,0);
    // опытные машины на стоянках
    S.pr.slice(0,2).forEach((ty,i)=>{const q=F.pt(.26+i*.54,.7);this.parked.push({ty,x:q.x,z:q.y,y:p.y,h:F.face+(i-1)*7,s:1,pr:1,f:F})})}
  s0(r){                                                     // Озёрный край: насыпи с деревьями и сети
    for(let i=0;i<3;i++){const x=-.86+i*.62;this.hill(x,1.16,.3,.2,.24,'#5d7a45',31+i);this.gate(x,.955,Math.PI,.24,.1)}this.net(-.78,.7,.44,.36);this.net(.46,.7,.44,.36);this.tower(1.2,1.16,.2,'#6f7d5f');this.dome(1.42,1.0,.11);this.radar(1.28,.76,.1);for(let i=0;i<5;i++)this.truck(.98+i*.05,1.28,'#55663f',Math.PI/2)}
  /* крупные цифры: на перроне и на крыше цеха */
  sign(s,x,y,c,w,ry,col='#eef2f2'){const cv=document.createElement('canvas');cv.width=256;cv.height=160;const k=cv.getContext('2d');k.fillStyle=col;k.font='700 150px Bahnschrift,Arial';k.textAlign='center';k.textBaseline='middle';k.fillText(s,128,88);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const q=this.W(x,c),m=new T.Mesh(new T.PlaneGeometry(w*FK,w*FK*.625).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));m.position.set(q[0],this.y0+y,q[1]);{const a=-(this.F.h-90)*D2R+ry;m.rotation.y=Math.cos(a)<0?a+Math.PI:a}m.receiveShadow=true;m.renderOrder=1;this.g.add(m)}
  s1(r){                                                     // Янтарный берег: портал в скале и пусковые
    this.hill(-.25,1.36,1.05,.42,.42,'#8d8574',41,0);this.hill(.72,1.4,.5,.3,.32,'#7f7868',43,0);for(let i=0;i<3;i++)this.gate(-.8+i*.55,.985,Math.PI,.32,.14);this.dome(1.3,1.12,.13);this.dome(1.48,.92,.085);this.tower(1.24,.86,.22,'#b8b3a2');for(let i=0;i<4;i++){const x=1.0+i*.13;this.B.at(x,0,.62,0);this.B.box(0,0,0,.05,.014,.1,'#58644c');for(const k of[-1,1])this.B.rod([k*.012,.02,.04],[k*.012,.075,-.05],.009,'#7b886b',8);this.B.pop()}}
  s2(r){                                                     // Каменный пояс: полоса ныряет под гору
    this.hill(-1.95,.35,.72,.95,1.05,'#80786a',51,0);this.hill(-1.75,1.15,.6,.62,.6,'#8b8374',53,0);this.hill(-2.05,-.45,.5,.55,.5,'#776f62',55,0);this.gate(-1.36,.0,Math.PI/2,.42,.17);this.gate(-1.24,.98,Math.PI/2,.3,.14);for(let i=0;i<5;i++)this.lamp(-1.3,.17,-.16+i*.08,'#ff8a5a',.05);this.shelter(.9,1.12,'#756f60');this.shelter(.42,1.12,'#756f60');this.tower(1.34,1.08,.24,'#8f897a');this.dome(1.46,.78,.1);this.radar(-.4,1.22,.14)}
  s3(r){                                                     // Северный берег: купола и антенны
    this.dome(.62,1.22,.24);this.dome(1.06,1.16,.19);this.dome(1.38,1.0,.13);for(let i=0;i<3;i++){const x=-.96+i*.5;this.B.arch(x,0,1.14,.4,.14,.36,'#dfe7ea',0,14);this.B.arch(x,0,.956,.35,.12,.01,'#1d2528',0,14);this.GL.arch(x,.002,.951,.3,.095,.006,'#a8642a',0,14);const q=this.W(x+.12,1.2);this.fx.chim.push({x:q[0],y:this.y0+.17,z:q[1],k:2})}for(let i=0;i<6;i++){const x=-1.5+i*.12,z=.42+(i%2)*.1;this.B.rod([x,0,z],[x,.26,z],.0025,i%2?'#d0392e':'#f1f4f4',4);this.lamp(x,.265,z,'#ff3a2a',.035,.5+i*.1)}this.tower(1.42,.66,.22,'#cfd8db')}
  s4(r){                                                     // Верхнеград: цех-гигант
    const B=this.B;B.box(-.05,0,1.17,1.25,.22,.42,'#d9dedf');B.add(new T.CylinderGeometry(1,1,1.27,20,1,false,-Math.PI/2,Math.PI).rotateZ(Math.PI/2).rotateX(Math.PI),'#eef2f3',new T.Matrix4().makeScale(1,.13,.225).setPosition(-.05,.22,1.17));B.box(-.05,0,.958,.86,.175,.004,'#11181b');this.GL.box(-.05,.004,.955,.84,.165,.002,'#8f6a34');for(const s of[-1,1])B.box(-.05+s*.52,0,.95,.2,.18,.012,'#8d999e');for(let i=0;i<9;i++)B.box(-.61+i*.14,.0,1.385,.02,.25,.012,'#aab4b7');
    this.sign('60',-.05,.353,1.17,.36,0,'#c9382c');
    this.tower(1.12,1.12,.3);this.dome(1.42,1.08,.14);this.radar(1.4,.7,.13);this.shelter(-1.2,1.12,'#8b9790')}
  forest(){if(!this.trees.length)return;const m=new T.Matrix4(),q=new T.Quaternion(),im=new T.InstancedMesh(this.ice||this.ri===2?new T.ConeGeometry(.04,.12,6).translate(0,.06,0):new T.IcosahedronGeometry(.042,1).translate(0,.045,0),new T.MeshStandardMaterial({color:this.L.P.forest[0],roughness:1}),this.trees.length);this.trees.forEach((t,i)=>im.setMatrixAt(i,m.compose(new T.Vector3(t[0],t[2]-.01,t[1]),q,new T.Vector3(t[3],t[3],t[3]))));im.castShadow=true;this.g.add(im)}

  /* ---------- военные объекты ---------- */
  obj(p){const z=p.o,q=new T.Matrix4().makeTranslation(z.x,p.y,z.y);this.F={pt:(s,c)=>({x:z.x+s*FK,y:z.y+c*FK})};this.y0=p.y;q.multiply(new T.Matrix4().makeScale(FK,1,FK));this.B.push(q);this.GL.push(q);const B=this.B,r=mulberry(z.i*17+this.ri),gr=this.ice?'#aab6ba':'#7f8a72';B.box(0,-.16,0,1.96,.1634,1.96,gr);B.box(0,.0008,0,.09,.003,1.9,'#767d7c');B.box(0,.0008,0,1.9,.003,.09,'#767d7c');this.fence(-.98,.98,-.98,.98,{lit:1});
    for(const[a,b,c]of[[-.95,-.95,0],[.95,.95,3]])this.watch(a,b,c);this['o_'+z.k]?.(r);this.B.pop();this.GL.pop()}
  o_depot(r){const B=this.B;for(let i=0;i<3;i++)for(let j=0;j<4;j++){const x=-.62+i*.42+(i>1?.18:0),z=-.66+j*.42+(j>1?.08:0);B.arch(x,0,z,.27,.1,.27,this.ice?'#c2cdd2':'#6c8450',0,10);B.box(x,0,z-.137,.12,.062,.01,'#7d817a');B.box(x,0,z-.143,.075,.05,.004,'#2a3236')}for(let i=0;i<9;i++)this.truck(.86,-.7+i*.12,'#566347',r()*.3);for(let i=0;i<4;i++)B.box(.06,.003,-.5+i*.3,.035,.03,.05,['#8a6f45','#6b7a55'][i%2],r())}
  o_radar(r){const B=this.B;for(const[x,z,s,w]of[[-.45,-.42,1,.35],[.48,.36,.8,-.45]]){B.cyl(x,0,z,.09*s,.07*s,.16*s,'#c9d0cf',14);const b=new Build,pr=[];for(let i=0;i<=8;i++){const a=i/8;pr.push(new T.Vector2(.25*s*a,.09*s*a*a))}b.push(new T.Matrix4().makeRotationZ(-1.05));b.add(new T.LatheGeometry(pr,24),'#eef2f2',new T.Matrix4());for(let i=0;i<3;i++){const a=i/3*TAU;b.rod([Math.cos(a)*.2*s,.07*s,Math.sin(a)*.2*s],[0,.2*s,0],.003,'#8f999c',4)}b.ball(0,.2*s,0,.014,'#d0392e',8);b.pop();b.box(0,-.03,0,.07*s,.05,.07*s,'#8f999c');this.spin(b,x,.2*s,z,w,matVCd)}this.dome(.5,-.48,.2);this.dome(-.5,.5,.13);B.box(-.05,0,.55,.3,.06,.16,'#d5dad7');for(let i=0;i<3;i++){B.rod([-.8+i*.1,0,.05],[-.8+i*.1,.34,.05],.0028,i%2?'#f2f4f4':'#d0392e',4);this.lamp(-.8+i*.1,.345,.05,'#ff3a2a',.045,.6)}}
  o_silo(r){const B=this.B;for(let i=0;i<3;i++)for(let j=0;j<2;j++){const x=-.55+i*.55,z=-.45+j*.9;B.cyl(x,0,z,.16,.15,.018,'#8f9590',24);B.cyl(x,.018,z,.1,.1,.012,'#4a5356',20);if(i===1&&j===0){B.box(x-.13,.02,z,.012,.16,.16,'#6b7578',0,0,.25);B.cyl(x,-.04,z,.05,.05,.1,'#e6e9e6',14);B.cyl(x,.06,z,.05,.004,.08,'#c9382c',14)}else B.box(x,.03,z,.015,.004,.18,'#e3b23c');for(let k=0;k<4;k++)this.lamp(x+Math.cos(k*Math.PI/2)*.14,.02,z+Math.sin(k*Math.PI/2)*.14,'#ff7a4a',.03)}this.hill(.72,.02,.16,.12,.2,'#75806a',61);this.gate(.55,.02,-Math.PI/2,.12,.07);this.radar(-.8,.1,.1)}
  o_nuke(r){const B=this.B,cool=(x,z,s)=>{const pr=[[.16,0],[.128,.13],[.105,.26],[.1,.35],[.11,.43]].map(q=>new T.Vector2(q[0]*s,q[1]*s*1.15));B.add(new T.LatheGeometry(pr,30),'#d2d2cb',B.T(x,0,z));const q=this.W(x,z);this.fx.chim.push({x:q[0],y:this.y0+.47*s,z:q[1],k:3,w:.1*s});this.lamp(x,.5*s,z,'#ff3a2a',.05,.5)};cool(-.55,-.5,1);cool(-.1,-.55,1);for(const x of[-.35,.1]){B.cyl(x,0,.3,.11,.11,.14,'#d9dcd6',22);B.ball(x,.14,.3,.11,'#c3c9c6',20,.75,true)}B.box(-.12,0,.62,.8,.1,.16,'#c9c4b2');B.box(-.12,.1,.62,.82,.012,.18,'#7d8a90');for(let s=0;s<6;s++)B.cyl(.5,s*.085,.3,.026-s*.0022,.024-s*.0022,.085,s%2?'#c9493b':'#eceae3',12);const q=this.W(.5,.3);this.fx.chim.push({x:q[0],y:this.y0+.53,z:q[1],k:1});for(let i=0;i<3;i++)B.box(.5+i*.1,0,-.4,.06,.07,.2,'#8f999c');for(let i=0;i<10;i++)this.lamp(-.5+i*.1,.09,.53,'#ffd49a',.045)}
  o_hq(r){const B=this.B,s=new T.Shape,h=new T.Path;for(let i=0;i<=5;i++){const a=i/5*TAU+.31;s[i?'lineTo':'moveTo'](Math.cos(a)*.42,Math.sin(a)*.42);h[i?'lineTo':'moveTo'](Math.cos(a)*.24,Math.sin(a)*.24)}s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:false}).rotateX(-Math.PI/2);B.add(g,'#d8d2c2',new T.Matrix4());for(let k=0;k<3;k++)for(let i=0;i<5;i++){const a=(i+.5)/5*TAU+.31;this.GL.at(Math.cos(a)*.341,0,-Math.sin(a)*.341,a+Math.PI/2);this.GL.box(0,.02+k*.036,0,.44,.012,.004,'#7a5a2c');this.GL.pop()}B.cyl(0,0,0,.2,.2,.004,'#5f8a4c',5);B.rod([0,0,0],[0,.3,0],.004,'#e9edec');B.box(.035,.26,0,.07,.035,.002,'#c9382c');B.cyl(.68,.001,-.62,.17,.17,.005,'#6d7679',28);B.tor(.68,.0066,-.62,.13,.004,'#f2f4f4',Math.PI/2);B.box(.65,.006,-.62,.012,.001,.1,'#fff');B.box(.71,.006,-.62,.012,.001,.1,'#fff');B.box(.68,.006,-.62,.06,.001,.012,'#fff');for(let i=0;i<4;i++){B.rod([-.72+i*.05,0,-.7],[-.72+i*.05,.3+i*.04,-.7],.003,i%2?'#f2f4f4':'#d0392e',4);this.lamp(-.72+i*.05,.31+i*.04,-.7,'#ff3a2a',.05,.6)}this.dome(-.7,.66,.12);for(let i=0;i<12;i++)this.car(.35+(i%6)*.06,.74+(i>5?.08:0),['#22282c','#d9dcdc','#5d6b4e'][i%3],Math.PI/2)}

  /* граница запретной зоны: красная полупрозрачная стена с бегущей штриховкой */
  wall(z,L){const s=z.s,n=40,p=[],u=[],ix=[],C=[[-s,-s],[s,-s],[s,s],[-s,s]];let d=0;for(let k=0;k<4;k++){const a=C[k],b=C[(k+1)%4];for(let i=0;i<=n;i++){const t=i/n,x=z.x+lerp(a[0],b[0],t),y=z.y+lerp(a[1],b[1],t),h=L.G(x,y);p.push(x,h-.02,y,x,h+.62,y);u.push(d+t*2*s,0,d+t*2*s,1);if(i<n){const q=p.length/3-2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}}d+=2*s}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);const m=z.wallMat=new T.ShaderMaterial({uniforms:{t:U.t,hot:{value:0},night:U.night},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;uniform float t,hot,night;void main(){float w=fwidth(v.x)*7.;float h=smoothstep(.5-w,.5+w,abs(fract((v.x+v.y*.35)*6.-t*.12)-.5)*2.);float a=pow(1.-v.y,2.2)*(.16+.26*h)+smoothstep(.05,.0,v.y)*.75;a*=.62+hot*.9*(.6+.4*sin(t*7.));gl_FragColor=vec4(mix(vec3(1.,.13,.07),vec3(1.,.32,.18),hot)*(1.1+night*.5),clamp(a,0.,.92));}`});const M=new T.Mesh(g,m);M.renderOrder=5;this.g.add(M);
    // красная кайма на земле: зону видно и строго сверху
    const e=[],ei=[];for(let i=0;i<p.length/6;i++){const x=p[i*6],y=p[i*6+2],dx=x-z.x,dy=y-z.y,k=1-.05/Math.max(Math.abs(dx),Math.abs(dy)),h=p[i*6+1]+.05;e.push(x,h,y,z.x+dx*k,Math.max(h,L.G(z.x+dx*k,z.y+dy*k)+.03),z.y+dy*k);if(i%(n+1)<n){const q=i*2;ei.push(q,q+1,q+2,q+1,q+3,q+2)}}const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(e,3));eg.setIndex(ei);const E=new T.Mesh(eg,new T.MeshBasicMaterial({color:'#ff3b22',transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}));E.renderOrder=5;this.g.add(E)}
}
