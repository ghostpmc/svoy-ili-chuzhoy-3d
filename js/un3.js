/* =====================================================================
   ШТАБ ООН. Собран из простых фигур: башня Секретариата, зал Ассамблеи,
   фонтан и флаги. Ночью в башне горят окна.
   ===================================================================== */
import*as T from'three';
import{R,U,TAU,Build,matVC,matGlow}from'./util.js';
/* ---------- здание ---------- */
/* фасад: 39 этажей стекла, ночью горит примерно каждое третье окно */
function facade(){const mk=lit=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d'),r=R.mulberry(39);x.fillStyle=lit?'#000':'#6f8f96';x.fillRect(0,0,512,1024);for(let j=0;j<39;j++)for(let i=0;i<34;i++){const on=r()<.36,w=r(),X=6+i*14.7,Y=10+j*26;if(lit){if(on&&j!==5&&j!==15&&j!==27){x.fillStyle=w<.7?'#ffe2a6':w<.9?'#fff6dc':'#bfe2ff';x.globalAlpha=.55+w*.45;x.fillRect(X,Y+5,12,15);x.globalAlpha=1}}else{x.fillStyle=`rgb(${92+w*34|0},${128+w*34|0},${138+w*32|0})`;x.fillRect(X,Y+4,12.6,18);x.fillStyle='#aebfc0';x.fillRect(0,Y+23,512,2.4)}}if(!lit)for(const j of[5,15,27]){x.fillStyle='#566a6d';x.fillRect(0,10+j*26,512,24)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};return new T.MeshStandardMaterial({map:mk(0),emissiveMap:mk(1),emissive:'#ffffff',emissiveIntensity:0,roughness:.25,metalness:.35})}
const FLAG=['#c8332c','#1f5fae','#2f8f4e','#f0c02c','#ffffff','#e8772e','#20242a','#6db6e2'];
export function unHQ(p,lamps,g){
  const B=new Build,L=new Build,y=p.y;B.at(p.x,y,p.z);L.at(p.x,y,p.z);const wall='#dcded8',roof='#8e9791',dark='#4b5558';
  B.box(0,0,0,1.62,.012,1.2,'#a3aaa4');B.box(-.36,.012,.44,.66,.006,.2,'#5f8a47');B.box(.5,.012,-.42,.42,.006,.16,'#5f8a47');B.box(.36,.012,.44,.34,.006,.2,'#5f8a47');
  // башня Секретариата: узкая плита с мраморными торцами
  B.box(.27,.012,-.12,.72,.05,.2,dark);for(const s of[-1,1])B.box(.27+s*.334,.05,-.12,.016,1.2,.146,'#eceee9');B.box(.27,1.25,-.12,.69,.03,.15,'#c9cfca');B.box(.27,1.28,-.12,.5,.04,.09,'#7d878a');
  // зал Генеральной Ассамблеи: крыша прогнута, посередине купол
  {const s=new T.Shape;s.moveTo(-.33,0);s.lineTo(.33,0);s.lineTo(.36,.25);s.quadraticCurveTo(0,.12,-.36,.29);s.closePath();B.add(new T.ExtrudeGeometry(s,{depth:.36,bevelEnabled:false}).translate(0,0,-.18),wall,B.T(-.4,.012,.06,0,.12,0));B.ball(-.4,.185,.06,.075,'#7f8d8a',18,.62,true);for(let i=0;i<9;i++)B.box(-.66+i*.064,.03,.252-(-.66+i*.064+.4)*.12,.02,.14,.012,'#5c7b86')}
  // зал заседаний вдоль воды и библиотека
  B.box(-.02,.012,-.42,1.02,.11,.17,wall);B.box(-.02,.122,-.42,1.04,.012,.19,roof);B.box(.64,.012,.2,.2,.13,.3,wall);B.box(.64,.142,.2,.22,.014,.32,roof);
  // круглый двор с фонтаном и ряд флагов
  B.cyl(.2,.012,.26,.17,.17,.006,'#c9cdc6',36);B.tor(.2,.022,.26,.1,.008,'#eef0ec',Math.PI/2,0,40);B.cyl(.2,.016,.26,.094,.094,.004,'#3f86a8',30);
  for(let i=0;i<30;i++){const x=-.74+i*.051,z=.555+Math.sin(i/29*Math.PI)*.022;B.rod([x,.012,z],[x,.15,z],.0022,'#e3e6e4',4);B.box(x+.013,.122,z,.024,.016,.002,FLAG[(i*5+3)%8])}B.rod([-.06,.012,.42],[-.06,.26,.42],.0035,'#f2f4f2',5);B.box(-.03,.2,.42,.056,.04,.003,'#4b9cd8');
  // ночью подсвечены фонтан, вход и полоса под флагами
  L.cyl(.2,.023,.26,.09,.09,.002,'#8fd8ff',28);L.box(0,.0185,.535,1.5,.002,.009,'#a88450');L.box(-.4,.035,.2455,.52,.11,.003,'#9c7440',.12);L.box(-.02,.05,-.332,.96,.028,.003,'#ffe6b8');L.box(.538,.05,.2,.003,.05,.26,'#a98a58');
  const m=B.mesh(matVC),q=L.mesh(matGlow);q.castShadow=false;const F=facade(),t=new T.Mesh(new T.BoxGeometry(.652,1.2,.13),[dk(),dk(),dk(),dk(),F,F]);t.position.set(p.x+.27,y+.65,p.z-.12);t.castShadow=t.receiveShadow=true;g.add(m,q,t);
  for(const[x,z]of[[-.7,.5],[-.35,.5],[.05,.5],[.45,.5],[.72,.4],[-.05,.1],[.42,.1]])lamps.add(p.x+x,y+.05,p.z+z,'#ffe2a8',.05,15,0);lamps.add(p.x+.27,y+1.36,p.z-.12,'#ff4a3a',.06,15,1);
  return()=>{F.emissiveIntensity=U.night.value*1.25}}
let dkM=null;const dk=()=>dkM||(dkM=new T.MeshStandardMaterial({color:'#59686b',roughness:.6}));
