/* =====================================================================
   ОБЩЕЕ: постройка простых фигур в один кусок, материалы, шум для видеокарты.
   Единица мира та же, что на карте 2D-версии: 10 км. x на восток, z на юг.
   ===================================================================== */
import*as T from'three';
export const R=window.RULES,{clamp,lerp,mulberry,TAU,D2R,FK}=R;
export const U={t:{value:0},night:{value:0},lit:{value:new Float32Array(16).fill(1)},wind:{value:new T.Vector2(.021,.009)}};   // общие для всех шейдеров
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const col=c=>new T.Color(c);

export const GLN=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y)*2.-1.;}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.3)*.28+vn(p*4.3-3.1)*.17;}`;

/* копилка фигур: всё складывается в одну сетку с цветами в вершинах, рисуется одним вызовом */
export class Build{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=new T.Matrix4();this.st=[]}
  push(m){this.st.push(this.m.clone());this.m.multiply(m);return this}
  pop(){this.m=this.st.pop();return this}
  at(x,y,z,ry=0){return this.push(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))}
  add(g,c,m){
    if(g.index)g=g.toNonIndexed();const M=m?this.m.clone().multiply(m):this.m,N=new T.Matrix3().getNormalMatrix(M),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),k=c.isColor?c:new T.Color(c);
    const fl=M.determinant()<0;for(let q=0;q<p.count;q++){const i=fl&&q%3?q-q%3+(q%3===1?2:1):q;v.fromBufferAttribute(p,i).applyMatrix4(M);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(N).normalize();this.n.push(v.x,v.y,v.z);this.c.push(k.r,k.g,k.b)}return this}
  T(x,y,z,rx=0,ry=0,rz=0){return new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)}
  box(x,y,z,w,h,d,c,ry=0,rx=0,rz=0){return this.add(new T.BoxGeometry(w,h,d),c,this.T(x,y+h/2,z,rx,ry,rz))}         // y: низ
  cyl(x,y,z,r0,r1,h,c,s=12,rx=0,rz=0,open=false){return this.add(new T.CylinderGeometry(r1,r0,h,s,1,open),c,this.T(x,y+h/2,z,rx,0,rz))}
  rod(a,b,r,c,s=5){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),l=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return this.add(new T.CylinderGeometry(r,r,l,s,1),c,new T.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new T.Vector3(1,1,1)))}
  ball(x,y,z,r,c,s=14,ky=1,half=false){return this.add(new T.SphereGeometry(r,s,Math.ceil(s*.6),0,TAU,0,half?Math.PI/2:Math.PI),c,this.T(x,y,z).scale(new T.Vector3(1,ky,1)))}
  tor(x,y,z,r,q,c,rx=0,ry=0,s=28,arc=TAU){return this.add(new T.TorusGeometry(r,q,6,s,arc),c,this.T(x,y,z,rx,ry))}
  /* двускатная крыша */
  roof(x,y,z,w,h,d,c,ry=0){const s=new T.Shape([new T.Vector2(-w/2,0),new T.Vector2(w/2,0),new T.Vector2(0,h)]);return this.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),c,this.T(x,y,z,0,ry))}
  /* ангар-бочка вдоль z */
  arch(x,y,z,w,h,d,c,ry=0,s=12){const g=new T.CylinderGeometry(1,1,d,s,1,false,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.rotateZ(0);return this.add(g,c,this.T(x,y,z,0,ry).scale(new T.Vector3(w/2,h,1)))}
  mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m}
  get empty(){return!this.p.length}
}
export const matVC=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.04}),matVCd=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.04,side:T.DoubleSide});
/* светится только в темноте */
export const matGlow=new T.ShaderMaterial({uniforms:{night:U.night},vertexColors:true,vertexShader:`varying vec3 vC;void main(){vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vC;uniform float night;void main(){gl_FragColor=vec4(vC*(.35+night*2.2),1.);}`});

/* все огоньки карты разом: полосы, улицы, вышки. g: номер города, чтобы гаснуть вместе с ним; bl: мигает */
export class Lamps{
  constructor(){this.p=[];this.c=[];this.a=[]}
  add(x,y,z,c,s=.03,g=15,bl=0){const k=new T.Color(c);this.p.push(x,y,z);this.c.push(k.r,k.g,k.b);this.a.push(s,g,bl)}
  mesh(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('a',new T.Float32BufferAttribute(this.a,3));
    const m=new T.Points(g,new T.ShaderMaterial({uniforms:{t:U.t,night:U.night,lit:U.lit,px:LPX},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,
      vertexShader:`attribute vec3 a;uniform float t,night,px;uniform float lit[16];varying vec3 vC;void main(){vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;float b=a.z>0.?step(.5,fract(t*a.z+position.x*3.1)):1.;float s=a.x*.8*px/-q.z;vC=color*smoothstep(.1,.45,night)*(.4+.6*night)*lit[int(a.y+.5)]*b*clamp(s*.55,.12,1.);gl_PointSize=clamp(s*2.6,1.6,60.);}`,
      fragmentShader:`varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float g=pow(clamp(1.-r,0.,1.),2.2)+smoothstep(.34,.2,r)*.9;if(g<.01)discard;gl_FragColor=vec4(vC*g*1.5,1.);}`}));m.frustumCulled=false;m.renderOrder=6;return m}
}
export const LPX={value:900};                                // пикселей на единицу на расстоянии 1
