/* =====================================================================
   ДАЛЬНИЙ ВИД. Упрощённая модель из многих кусков с текстурами становится
   одним куском с цветами в вершинах: рисуется за один вызов вместо восьми.
   ===================================================================== */
import*as T from'three';import{U}from'./util.js';
export const farM=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12,side:T.DoubleSide});farM.forceSinglePass=true;
/* ночью машина чуть светится сама: иначе на тёмной карте её не найти */
export const GLOW='#include <emissivemap_fragment>\ntotalEmissiveRadiance+=(diffuseColor.rgb*.62+vec3(.06,.075,.09))*nightK*.5;';
farM.onBeforeCompile=s=>{s.uniforms.nightK=U.night;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float nightK;').replace('#include <emissivemap_fragment>',GLOW)};farM.customProgramCacheKey=()=>'far';
const S=128,cv=document.createElement('canvas');cv.width=cv.height=S;const cx=cv.getContext('2d',{willReadFrequently:true}),pix=new WeakMap;
const read=t=>{if(!t||!t.image||!t.image.width)return null;let p=pix.get(t);if(!p){cx.clearRect(0,0,S,S);cx.imageSmoothingQuality='medium';cx.drawImage(t.image,0,0,S,S);p=cx.getImageData(0,0,S,S).data;pix.set(t,p)}return p},lin=Float32Array.from({length:256},(_,i)=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});
function join(L){const P=[],N=[],C=[],I=[],v=new T.Vector3,n3=new T.Matrix3;for(const m of L){m.updateMatrix();n3.getNormalMatrix(m.matrix);const g=m.geometry,p=g.attributes.position,q=g.attributes.normal,uv=g.attributes.uv,vc=g.attributes.color,M=m.material,X=read(M.map),b=P.length/3,k=M.color,gl=M.transparent&&M.opacity<.95;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrix);P.push(v.x,v.y,v.z);if(q)v.fromBufferAttribute(q,i).applyMatrix3(n3).normalize();else v.set(0,1,0);N.push(v.x,v.y,v.z);let r=k.r,e=k.g,f=k.b;if(X&&uv){let s=uv.getX(i),t=uv.getY(i);s-=Math.floor(s);t-=Math.floor(t);const j=(Math.min(S-1,t*S|0)*S+Math.min(S-1,s*S|0))*4;r*=lin[X[j]];e*=lin[X[j+1]];f*=lin[X[j+2]]}if(vc&&M.vertexColors){r*=vc.getX(i);e*=vc.getY(i);f*=vc.getZ(i)}if(gl){r*=.35;e*=.4;f*=.5}C.push(r,e,f)}
    if(g.index)for(let i=0;i<g.index.count;i++)I.push(b+g.index.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i)}
  const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setIndex(I);o.computeBoundingSphere();const r=new T.Mesh(o,farM);r.castShadow=true;return r}
export function flat(G){const L=G.children.filter(c=>c.isMesh);for(const c of G.children)if(!c.isMesh)flat(c);if(L.length){for(const m of L)G.remove(m);G.add(join(L))}}
