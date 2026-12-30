/* =====================================================================
   ОКРАСКА. Поверх любой модели ложится ливрея игры: корпус, хвост, полоса
   и название авиакомпании на борту. Тёмные окна и стыки остаются от модели.
   Ещё здесь спрятаны лопасти, пока винт крутится.
   ===================================================================== */
import*as T from'three';
import{R,U,clamp}from'./util.js';
import{farM,GLOW}from'./far.js';
const{PL,AIR,liveryOf}=R;

/* модели, у которых своя окраска не та, что нужна игре: перекрашиваем всегда */
const FIX={F117:{b:'#2a2f33',t:'#23272b',pl:1},CMS:{b:'#7c858b',t:'#6b747a',pl:1},J20:{b:'#6f7d86',t:'#66737c'},SU30:{b:'#7d929e',t:'#6d818d'},PC12:{b:'#f2f4f4',t:'#2566a8',nw:1},TMPS:{b:'#8b969c',t:'#7f8a90'}};
const words=new Map,name=(s,c)=>{const k=s+c;if(!words.has(k)){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const x=cv.getContext('2d');x.fillStyle=c;x.font='700 78px Bahnschrift,Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(s,256,52,500);const t=new T.CanvasTexture(cv);t.anisotropy=8;words.set(k,t)}return words.get(k)};

export class Paint{
  constructor(){this.c=new Map}
  /* размеры корпуса по сечению перед крылом: где бок, где киль */
  measure(o){const L=o.i.L,R=[];for(const zz of[-.24,-.28,-.31]){const z0=zz*L,ys=[],xs=[];for(const m of o.L0.children){if(!m.isMesh)continue;const g=m.geometry,p=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:p.count,v=new T.Vector3,P=new Float32Array(p.count*3);m.updateMatrix();for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(m.matrix).toArray(P,i*3);for(let i=0;i<n;i+=3)for(let j=0;j<3;j++){const a=(I?I[i+j]:i+j)*3,b=(I?I[i+(j+1)%3]:i+(j+1)%3)*3,za=P[a+2]-z0,zb=P[b+2]-z0;if(za*zb>=0)continue;const k=za/(za-zb);xs.push(Math.abs(P[a]+(P[b]-P[a])*k));ys.push(P[a+1]+(P[b+1]-P[a+1])*k)}}if(ys.length<16)continue;ys.sort((a,b)=>a-b);xs.sort((a,b)=>a-b);const q=(A,k)=>A[Math.floor((A.length-1)*k)],lo=q(ys,.01),hi=q(ys,.99),w=q(xs,.99);R.push({c:(lo+hi)/2,r:(hi-lo)/2,w})}
    if(!R.length){o.b={c:0,r:L*.05,w:L*.05};return}R.sort((a,b)=>a.r-b.r);const m=R[R.length>>1],r=Math.max(L*.018,Math.min(m.r,m.w*1.35));o.b={c:m.c+(m.r-r),r,w:m.w}}
  /* какая краска положена машине */
  of(code,look,ty){
    if(look==='RES')return{k:'res'};if(look==='?')return{k:'say'};const P=PL[ty]||{},f=FIX[code];if(P.cls==='ft'||P.cls==='un'||P.cls==='en'||P.cls==='ha')return f?{k:'air',...f,flat:1}:null;const A=look?liveryOf(look):null;if(!A||A.mil||A.plain)return f?{k:'air',...f}:null;
    if(A.non)return{k:'air',b:A.body,t:A.tail,a:A.acc,flat:1};if(P.cls==='he')return look==='GRH'||look==='OLV'||look==='CAM'||look==='NGT'?null:{k:'air',b:A.body,t:A.tail,a:A.acc,he:1};return{k:'air',b:A.body,t:A.tail,a:A.acc,n:A.n,nose:A.st==='nose',tri:A.st==='tri',nw:f&&f.nw}}
  /* материалы свои у каждой машины: у одной шасси уже убрано, у другой ещё нет. Отслужившие ждут следующую */
  dress(g,c,look,ty,e,lod){const s=this.of(c.code,look,ty),cut=c.i.v?1:0;if(!s&&!cut)return;let i=0;g.traverse(m=>{if(!m.isMesh)return;i++;const gl=m.material.name==='glass';if(gl&&!cut)return;const key=[c.code,look,lod,i].join('|'),P=this.c.get(key);m.updateMatrix();const M=P&&P.length?P.pop():this.mat(m.material,gl?null:s,c,m.matrix.clone());m.material=M;(e.mats=e.mats||[]).push([key,M])})}
  free(e){for(const[k,M]of e.mats||[]){if(!this.c.has(k))this.c.set(k,[]);this.c.get(k).push(M)}e.mats=null}
  drop(code){for(const k of[...this.c.keys()])if(k.startsWith(code+'|')){for(const m of this.c.get(k))m.dispose();this.c.delete(k)}}
  /* spin: винт крутится, поэтому неподвижные лопасти модели прячем */
  state(e,spin){for(const[,M]of e.mats||[]){const u=M.userData;if(u.vs)u.vs.value=spin}}
  mat(m,s,c,m0){const r=m.clone(),fr=m===farM;r.userData={};const L=c.i.L,B=c.b,u={hz:{value:L/2},fc:{value:B.c},fr:{value:B.r},fw:{value:(B.w||B.r)*1.12}},vr=c.i.v;
    const col=(n,v)=>u[n]={value:new T.Color(v)};let f='',d='';
    if(s&&s.k==='res')f='vec3 k=mix(wh,vec3(1.,.27,.03),step(.18,z)*step(z,.34)+step(.62,z)+step(z,-.72));k=mix(k,vec3(.05,.13,.36),step(.34,z)*step(z,.38)+step(.14,z)*step(z,.18));diffuseColor.rgb=mix(diffuseColor.rgb,k,.94);';
    else if(s&&s.k==='say'){f='diffuseColor.rgb=vec3(.42,.66,.8)*(.7+.5*lu);';r.emissive=new T.Color('#2f6d92');r.emissiveIntensity=.55;r.emissiveMap=null;r.metalness=0;r.roughness=.9}
    else if(s){if(s.pl){r.metalnessMap=r.roughnessMap=null;r.metalness=.12;r.roughness=.6}col('cb',s.b);col('ct',s.t);col('ca',s.a||s.t);u.nm={value:s.n?name(s.n,s.nose&&s.t==='#eef2f4'?s.a:s.t):null};
      const paint=s.flat?'k=mix(cb,ct,step(.55,z)*step(.9,fy));w=.94;':s.he?'k=mix(cb,ct,smoothstep(.12,.16,z));k=mix(k,ca,step(.08,z)*step(z,.12));w=.9;':
        `float fin=step(1.12,fy)*step(.42,z),side=step(abs(vP.x),fw),rear=smoothstep(.0,.02,z-.66+fy*.13);k=cb;${s.tri?'k=mix(k,vec3(.12,.33,.66),step(fy,-.28)*step(-.5,fy));k=mix(k,vec3(.83,.16,.12),step(fy,-.5)*step(-.72,fy));':'k=mix(k,ca,step(-.36,fy)*step(fy,-.2));'}${s.nose?'k=mix(k,ct,1.-smoothstep(-.8,-.78,z+fy*.05));':''}k=mix(k,ct,max(fin,rear));k=mix(k,ca,fin*step(1.12+(z-.42)*5.2,fy)*step(fy,1.45+(z-.42)*5.2));w=max(side,fin)*.985+(1.-max(side,fin))*.74;k=mix(cb*.86,k,max(side,fin));${s.n?'if(abs(vN.x)>.45&&fy>.24&&fy<.86&&z>-.62&&z<-.14){float q=(z+.62)/.48;vec4 T=texture2D(nm,vec2(vP.x>0.?1.-q:q,(fy-.24)/.62));k=mix(k,ct,T.a*side);}':''}`;
      f=`float fy=(vP.y-fc)/fr,w=.9;vec3 k;float keep=${s.pl?'0.':'1.'};${paint}${s.flat||s.he?'':`float cab=step(z,-.8);keep=max(max(${s.nw?'0.':'smoothstep(-.04,.0,fy)*smoothstep(.36,.32,fy)'},cab),1.-max(side,fin));`}diffuseColor.rgb=mix(diffuseColor.rgb,k*mix(.93+.07*lu,.3+.7*smoothstep(.03,.2,lu),keep),w);`}
    if(vr){u.vr={value:new T.Vector4(...vr.slice(0,4))};u.vq={value:new T.Vector2(vr[4],vr[5])};u.vs=r.userData.vs={value:0};d+='if(vs>.5&&vP.y>vr.z&&length(vP.xz-vr.xy)>vr.w&&(abs(vP.x)>vq.x||vP.y>vq.y))discard;'}
    const decl='uniform float hz,fc,fr,fw;'+(s&&s.k==='air'?'uniform vec3 cb,ct,ca;uniform sampler2D nm;':'')+(vr?'uniform vec4 vr;uniform vec2 vq;uniform float vs;':'');
    r.onBeforeCompile=S=>{S.vertexShader=S.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix0(position)).xyz;vN=normal;').replace('#include <common>','#include <common>\nuniform mat4 m0;vec4 modelMatrix0(vec3 p){return m0*vec4(p,1.);}');
      S.fragmentShader=S.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vP;varying vec3 vN;${decl}`).replace('#include <map_fragment>',`${d}\n#include <map_fragment>`).replace('#include <color_fragment>',`#include <color_fragment>\n${f?`{float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 wh=vec3(.9,.91,.9)*(.55+.45*smoothstep(.0,.16,lu));float z=vP.z/hz;${f}}`:''}`);Object.assign(S.uniforms,u,{m0:{value:m0}});if(fr){S.uniforms.nightK=U.night;S.fragmentShader=S.fragmentShader.replace('#include <common>','#include <common>\nuniform float nightK;').replace('#include <emissivemap_fragment>',GLOW)}};
    r.customProgramCacheKey=()=>(s?JSON.stringify([s.k,!!s.n,!!s.nose,!!s.nw,!!s.pl,!!s.tri,!!s.flat,!!s.he]):'-')+(vr?'v':'')+(r.emissiveMap?'e':'')+(fr?'f':'');return r}
}
