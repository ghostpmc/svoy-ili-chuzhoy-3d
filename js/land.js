/* =====================================================================
   МЕСТНОСТЬ. Те же зёрна, что и в 2D: озёра, реки, моря, леса и горы на своих
   местах, только теперь у них есть высота. Уровень воды всегда 0.
   ===================================================================== */
import*as T from'three';
import{R,U,GLN,clamp,lerp,mulberry,TAU,D2R,FK,smooth,Lamps,matVC}from'./util.js';
const{REG,PALS,makeNoise,segD,landDef,h2}=R;
const X0=-51,Z0=-36,W=102,H=72,NX=680,NZ=480,DX=W/(NX-1),DZ=H/(NZ-1);

export class Land{
  /* pads: ровные площадки {x,z,ux,uz,a0,a1,b0,b1,m} в местных осях или круги {x,z,r,k,m} */
  constructor(ri,pads){
    this.ri=ri;const D=this.def=landDef(ri);this.thr=.52-D.geo.forest*1.05;const G=D.geo,N=this.N=makeNoise(D.seed*31+7),sd=this.sd=D.seed*1.37,n=NX*NZ;this.P=PALS[D.pal];this.pads=pads;
    const F=()=>new Float32Array(n),h=this.h=F(),wd=this.wd=F(),fo=this.fo=F(),tw=this.tw=F(),mt=this.mt=F();
    const lakes=G.lakes||[],rivers=G.river||[],towns=G.towns,mva=D.mva||[],sea=G.sea||[];
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
      const x=X0+i*DX,y=Z0+j*DZ,k=j*NX+i,wx=1.15*N(x*.13+sd,y*.13)+.42*N(x*.42,y*.42+sd),wy=1.15*N(x*.13,y*.13-sd)+.42*N(x*.42-sd,y*.42),qx=x+wx,qy=y+wy;
      let w=9,deep=.75;
      for(const l of lakes){const a=Math.atan2(y-l[1],x-l[0]),r=l[2]*(1+.24*Math.sin(a*2+l[0])+.13*Math.sin(a*3-l[1]*2));w=Math.min(w,Math.hypot(qx-l[0],qy-l[1])-r*.86)}
      for(const v of rivers)for(let s=1;s<v.length;s++)w=Math.min(w,segD(x+wx*1.35,y+wy*1.35,v[s-1],v[s])-.2-.05*N(x*.3,y*.3));
      for(const s of sea){const d=s[2]-(s[0]*x+s[1]*y)-s[3]*(N(x*.11+3,y*.11)+.5*N(x*.33,y*.33));if(d<w){w=d;deep=3}}
      for(const p of pads)if(p.dry)w=Math.max(w,p.dry-this.dist(p,x,y));
      w+=.05*N(x*2.6,y*2.6);wd[k]=w;
      let m=0;for(const z of mva){const a=z[4]*D2R,dx=qx-z[0],dy=qy-z[1],u=(dx*Math.cos(a)+dy*Math.sin(a))/z[2],v=(-dx*Math.sin(a)+dy*Math.cos(a))/z[3];m=Math.max(m,clamp(1.2-Math.hypot(u*.8,v*.62),0,1)*(z[5]>6500?1.08:.92))}
      // за краем района поднимаются холмы: горизонт не пустой
      const out=smooth(0,1,Math.max((Math.abs(x)-27)/20,(Math.abs(y)-17)/16));m=Math.max(m,out*(.34+.4*N(x*.08+sd,y*.08))*(deep>1&&w<0?0:1));mt[k]=m;
      let b=-9;for(const o of towns)b=Math.max(b,1-Math.hypot(qx-o[1],qy-o[2])/o[3]);tw[k]=b;
      fo[k]=N(qx*.21-sd,qy*.21+2.2)*.8+N(qx*.6,qy*.6-sd)*.45+.22*N(x*2.3+5,y*2.3)+m*.35-Math.max(0,m-.62)*2.4;
      let e;if(w>0){const base=N(qx*.09,qy*.09+sd)*.75+N(qx*.23+sd,qy*.23)*.4+.2*N(x*.9,y*.9),sh=smooth(0,.5,w);e=w*.11*(1-sh)+sh*(.08+Math.max(0,base+.5)*.2+.035*N(x*2.1,y*2.1));
          if(m>.01){const a=1-Math.abs(N(x*.34+7,y*.34)),q=1-Math.abs(N(x*.8,y*.8+4)),c=1-Math.abs(N(x*1.9,y*1.9));e+=m*m*(.7+1.35*a*a+.7*q*q*a+.34*c*q)*.72*smooth(0,1.1,w)}
        }else e=Math.max(w*.11,-.03)-.4*Math.sqrt(clamp((-w-.16)/deep,0,1));
      h[k]=e}
    // площадки: ровняем землю под аэродромы, города и объекты
    for(const p of pads){let s=0,c=0;for(let a=0;a<5;a++)for(let b=0;b<5;b++){const q=p.r?{x:p.x+(a-2)*p.r*.35,z:p.z+(b-2)*p.r*.35}:this.loc(p,lerp(p.a0,p.a1,a/4),lerp(p.b0,p.b1,b/4)),v=this.H(q.x,q.z);if(v>0){s+=v;c++}}p.y=clamp(c?s/c:.08,.06,p.max||.34)}
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*DX,y=Z0+j*DZ,k=j*NX+i;if(wd[k]<=0)continue;for(const p of pads){const d=this.dist(p,x,y);if(d<p.m){const t=(1-smooth(0,p.m,d))*(p.k||1);h[k]=lerp(h[k],p.y*(p.dry?1:smooth(0,.4,wd[k])),t);if(!p.k&&fo[k]>this.thr-.14)fo[k]=lerp(fo[k],this.thr-.14,Math.min(1,t*1.6))}}}
  }
  loc(p,a,b){return{x:p.x+p.ux*a+p.vx*b,z:p.z+p.uz*a+p.vz*b}}
  dist(p,x,z){const dx=x-p.x,dz=z-p.z;if(p.r)return Math.max(0,Math.hypot(dx,dz)-p.r);const a=dx*p.ux+dz*p.uz,b=dx*p.vx+dz*p.vz;return Math.hypot(Math.max(p.a0-a,0,a-p.a1),Math.max(p.b0-b,0,b-p.b1))}
  smp(A,x,z){const u=clamp((x-X0)/DX,0,NX-1.001),v=clamp((z-Z0)/DZ,0,NZ-1.001),i=u|0,j=v|0,f=u-i,g=v-j,k=j*NX+i;
    // так же, как треугольники сетки: иначе дороги то тонут, то висят
    return f+g<1?A[k]+(A[k+1]-A[k])*f+(A[k+NX]-A[k])*g:A[k+NX+1]+(A[k+NX]-A[k+NX+1])*(1-f)+(A[k+1]-A[k+NX+1])*(1-g)}
  H(x,z){return this.smp(this.h,x,z)}
  G(x,z){return Math.max(.004,this.H(x,z))}                  // земля или вода
  WD(x,z){return this.smp(this.wd,x,z)}

  build(scene,q){
    this.g=new T.Group();scene.add(this.g);this.masks();if(q===0)this.thin();this.ground();this.water();this.roads();this.trees(q);return this}
  masks(){const n=NX*NZ,a=new Uint16Array(n*4),f=T.DataUtils.toHalfFloat;for(let i=0;i<n;i++){a[i*4]=f(clamp(this.wd[i],-9,9));a[i*4+1]=f(clamp(this.fo[i],-9,9));a[i*4+2]=f(clamp(this.tw[i],-9,9));a[i*4+3]=f(this.mt[i])}
    const t=this.tM=new T.DataTexture(a,NX,NZ,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;this.win=new T.Vector4(X0-DX/2,Z0-DZ/2,1/(W+DX),1/(H+DZ))}
  ground(){
    const g=new T.BufferGeometry(),n=NX*NZ,p=new Float32Array(n*3),m=new Float32Array(n*3),h=this.h,I=new Uint32Array((NX-1)*(NZ-1)*6);let q=0;
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i;p[k*3]=X0+i*DX;p[k*3+1]=h[k];p[k*3+2]=Z0+j*DZ;const l=h[i?k-1:k],r=h[i<NX-1?k+1:k],u=h[j?k-NX:k],d=h[j<NZ-1?k+NX:k],nx=(l-r)/(2*DX),nz=(u-d)/(2*DZ),v=1/Math.hypot(nx,1,nz);m[k*3]=nx*v;m[k*3+1]=v;m[k*3+2]=nz*v;
      if(i<NX-1&&j<NZ-1){I[q++]=k;I[q++]=k+NX;I[q++]=k+1;I[q++]=k+1;I[q++]=k+NX;I[q++]=k+NX+1}}
    g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3));if(this.sp){const a=new Uint32Array((NX-1)*(NZ-1)*6),W2=NX>>1;let n=0;const quad=(k,s)=>{a[n++]=k;a[n++]=k+s*NX;a[n++]=k+s;a[n++]=k+s;a[n++]=k+s*NX;a[n++]=k+s*NX+s};for(let j=0;j<NZ-2;j+=2)for(let i=0;i<NX-2;i+=2){const k=j*NX+i;if(this.sp[(j>>1)*W2+(i>>1)]){quad(k,1);quad(k+1,1);quad(k+NX,1);quad(k+NX+1,1)}else quad(k,2)}g.setIndex(new T.BufferAttribute(a.slice(0,n),1));this.nt=n/3}else g.setIndex(new T.BufferAttribute(I,1));
    const P=this.P,C=a=>a.map(c=>{const k=new T.Color(c);k.offsetHSL(0,P.ice?0:.05,0);return k}),fl=C(P.field);while(fl.length<6)fl.push(fl[fl.length%P.field.length]);const fr=C(P.forest);while(fr.length<3)fr.push(fr[0]);
    const sd=this.sd,un={tM:{value:this.tM},uWin:{value:this.win},cF:{value:fl},cT:{value:fr},cG:{value:C([P.grass])[0]},cR:{value:C([P.rock])[0]},cS:{value:C([P.sand])[0]},cU:{value:C([P.urban])[0]},uIce:{value:P.ice?1:0},uThr:{value:this.thr},uRot:{value:new T.Vector4(Math.cos(.5+sd),Math.sin(.5+sd),Math.cos(1.7+sd),Math.sin(1.7+sd))},t:U.t,wind:U.wind,uCl:this.uCl={value:1}};
    un.tB={value:null};un.uBk={value:0};this.un=un;const SN=`float n1=vn(p*3.1),n2=vn(p*9.7+4.),n3=vn(p*31.)*smoothstep(.05,.008,px);
vec4 R=vn(p*.16+9.)>0.?vec4(uRot.xy,0,0):vec4(uRot.zw,0,0);float u=p.x*R.x+p.y*R.y,v=-p.x*R.y+p.y*R.x;
vec2 f=vec2(u/.62+.24*vn(p*.5),v/.41),c=floor(f);float big=step(h21(floor(c*.5)),.4);vec2 cc=mix(c,floor(c*.5)+900.,big),e2=mix(fract(f),fract(f*.5),big);float hh=h21(cc+.37);
vec3 fc=cF[int(min(5.,hh*6.))];float ed=min(min(e2.x,1.-e2.x)*mix(.62,1.24,big),min(e2.y,1.-e2.y)*mix(.41,.82,big));
float rows=sin((hh>.5?v:u)*mix(150.,95.,h21(cc+3.)))*smoothstep(.02,.004,px);fc*=1.+rows*.07+n2*.05+n3*.05;fc=mix(fc*.74,fc,smoothstep(.004,.02,ed));
float wild=clamp((fo-uThr+.42)*2.2,0.,1.);col=mix(fc,cG*(1.+n1*.1+n2*.09+n3*.07),wild);
float ff=smoothstep(uThr-.05,uThr+.06,fo);col=mix(col,mix(cT[0],cT[2],n1*.5+.5)*(.78+.14*n2),ff*step(tw,.05));
float ur=smoothstep(-.05,.12,tw+.2*n1);col=mix(col,mix(cG*.95,cU*.8,smoothstep(.0,.5,tw+n2*.2))*(1.+.06*n2),ur*.85);
float sl=1.-normalize(vNw).y;rk=clamp(smoothstep(.16,.4,sl+n1*.06+n2*.04)*step(.03,mt)+smoothstep(.62,1.,mt+n1*.12),0.,1.);col=mix(col,cR*(.86+.2*n2+.14*n1),rk);
float sn=smoothstep(uIce>.5?.35:1.15,uIce>.5?1.1:1.75,vW.y+n1*.18+n2*.08)*smoothstep(.75,.3,sl);col=mix(col,vec3(.86,.9,.95),sn*step(.05,mt));
col=mix(cS*(1.+.06*n2),col,smoothstep(.03,.14,wd+n2*.03));if(wd<0.)col=mix(cS*.75,vec3(.05,.12,.15),clamp(-wd*2.2,0.,1.));
`;this.SN=SN;const mat=this.mat=new T.MeshStandardMaterial({roughness:.95,metalness:0});
    mat.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vNw;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vNw=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;varying vec3 vNw;uniform sampler2D tM;uniform vec4 uWin,uRot;uniform vec3 cF[6],cT[3],cG,cR,cS,cU;uniform float uIce,uThr,t,uCl,uBk;uniform sampler2D tB;uniform vec2 wind;${GLN}`)
      .replace('#include <map_fragment>',`
vec2 p=vW.xz;vec4 M=texture2D(tM,(p-uWin.xy)*uWin.zw);float wd=M.r,fo=M.g,tw=M.b,mt=M.a,px=length(fwidth(p));
vec3 col;float rk=0.;vec3 bk=texture2D(tB,vec2((p.x-uWin.x)*uWin.z,1.-(p.y-uWin.y)*uWin.w)).rgb;if(uBk>.5&&px>.011){col=bk*bk;}else{
${SN}}
float cl=smoothstep(.12,.52,fbm(p*.095-t*wind*4.));col*=1.-.24*cl*uCl;
diffuseColor.rgb=col;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=smoothstep(.06,.01,px);if(k>.02){vec2 q=vW.xz;float a=vn(q*14.),b=vn(q*14.+vec2(.2,0)),d=vn(q*14.+vec2(0,.2));normal=normalize(normal+mat3(viewMatrix)*vec3(a-b,0.,a-d)*(.35+rk*1.6)*k);}}`)};
    const M=this.mesh=new T.Mesh(g,mat);M.receiveShadow=true;M.frustumCulled=false;this.g.add(M)}
  /* слабой карте меньше треугольников: ровная земля крупной клеткой, берега, насыпи и склоны прежней.
     Середины крупных клеток кладём на прямую между углами, чтобы не было щелей, а дороги и дома стояли на земле */
  thin(){const h=this.h,W2=NX>>1,sp=this.sp=new Uint8Array(W2*(NZ>>1)),E=.024;const each=fn=>{for(let j=0;j<NZ-2;j+=2)for(let i=0;i<NX-2;i+=2)fn(j*NX+i,(j>>1)*W2+(i>>1))};
    each((k,b)=>{const A=h[k],B=h[k+2],C=h[k+2*NX],D=h[k+2*NX+2],e=Math.max(Math.abs(h[k+1]-(A+B)/2),Math.abs(h[k+NX]-(A+C)/2),Math.abs(h[k+NX+1]-(B+C)/2),Math.abs(h[k+NX+2]-(B+D)/2),Math.abs(h[k+2*NX+1]-(C+D)/2));sp[b]=e>E||Math.min(A,B,C,D)<.02&&Math.max(A,B,C,D)>-.02&&Math.max(A,B,C,D)-Math.min(A,B,C,D)>.02?1:0});
    each((k,b)=>{if(sp[b])return;const A=h[k],B=h[k+2],C=h[k+2*NX],D=h[k+2*NX+2];h[k+1]=(A+B)/2;h[k+NX]=(A+C)/2;h[k+NX+1]=(B+C)/2;h[k+NX+2]=(B+D)/2;h[k+2*NX+1]=(C+D)/2})}
  /* снимок узора сверху, 60 точек на 10 км: издалека его хватает, а считается он один раз */
  bake(ren){const S=Math.min(4096,ren.capabilities.maxTextureSize),h=Math.round(S*H/W),rt=this.bk=new T.WebGLRenderTarget(S,h,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:false});rt.texture.anisotropy=4;const m=new T.ShaderMaterial({uniforms:this.un,vertexShader:'varying vec3 vW,vNw;void main(){vW=position;vNw=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 vW,vNw;uniform sampler2D tM;uniform vec4 uWin,uRot;uniform vec3 cF[6],cT[3],cG,cR,cS,cU;uniform float uIce,uThr;${GLN}void main(){vec2 p=vW.xz;vec4 M=texture2D(tM,(p-uWin.xy)*uWin.zw);float wd=M.r,fo=M.g,tw=M.b,mt=M.a,px=length(fwidth(p)),rk=0.;vec3 col;{
${this.SN}}gl_FragColor=vec4(sqrt(clamp(col,0.,1.)),1.);}`,side:T.DoubleSide,depthTest:false,depthWrite:false}),s=new T.Scene,q=new T.Mesh(this.mesh.geometry,m);q.frustumCulled=false;s.add(q);const u=this.win,x0=u.x,z0=u.y,x1=x0+1/u.z,z1=z0+1/u.w,c=new T.OrthographicCamera(-(x1-x0)/2,(x1-x0)/2,(z1-z0)/2,-(z1-z0)/2,1,200);c.position.set((x0+x1)/2,100,(z0+z1)/2);c.up.set(0,0,-1);c.lookAt((x0+x1)/2,0,(z0+z1)/2);const tm=ren.toneMapping;ren.toneMapping=T.NoToneMapping;ren.setRenderTarget(rt);ren.render(s,c);ren.setRenderTarget(null);ren.toneMapping=tm;m.dispose();this.un.tB.value=rt.texture;this.un.uBk.value=1}
  water(){
    const P=this.P,ice=P.ice?1:0,un=this.wu=T.UniformsUtils.merge([T.UniformsLib.fog,{tM:{value:null},uWin:{value:this.win},cD:{value:new T.Color(P.deep)},cS:{value:new T.Color(P.shal)},sun:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color(1,1,1)},sky:{value:new T.Color('#9cc4e0')},hor:{value:new T.Color('#cfe0ea')},amb:{value:1},ice:{value:ice},sea:{value:this.def.geo.sea?1:0}}]);un.tM.value=this.tM;un.t=U.t;un.night=U.night;
    const m=new T.Mesh(new T.PlaneGeometry(W,H,1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({uniforms:un,transparent:true,fog:true,
      vertexShader:`varying vec3 vW;\n#include <common>\n#include <fog_pars_vertex>\n#include <logdepthbuf_pars_vertex>\nvoid main(){vW=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(vW,1.);gl_Position=projectionMatrix*mvPosition;\n#include <logdepthbuf_vertex>\n#include <fog_vertex>\n}`,
      fragmentShader:`varying vec3 vW;uniform sampler2D tM;uniform vec4 uWin;uniform vec3 cD,cS,sun,sunC,sky,hor;uniform float t,ice,amb,night,sea;
#include <common>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
${GLN}
void main(){
#include <logdepthbuf_fragment>
vec2 p=vW.xz;float wd=texture2D(tM,(p-uWin.xy)*uWin.zw).r,n0=vn(p*9.7+4.)*.03;if(wd+n0>.05)discard;float px=length(fwidth(p));
float k=smoothstep(.16,.012,px);vec2 a=p*7.+vec2(t*.22,t*.13),b=p*11.-vec2(t*.17,-t*.21);
float h0=vn(a)+.7*vn(b)+.5*vn(p*24.+t*.5),hx=vn(a+vec2(.18,0))+.7*vn(b+vec2(.28,0))+.5*vn(p*24.+t*.5+vec2(.5,0)),hz=vn(a+vec2(0,.18))+.7*vn(b+vec2(0,.28))+.5*vn(p*24.+t*.5+vec2(0,.5));
float fr=ice*(1.-sea);vec3 N=normalize(vec3((h0-hx)*.16*k*(1.-fr),1.,(h0-hz)*.16*k*(1.-fr))),V=normalize(cameraPosition-vW);
float d=clamp(-wd/mix(.75,3.,sea),0.,1.);vec3 c=mix(cS,cD,sqrt(d))*amb;
float F=.03+.75*pow(1.-max(0.,dot(N,V)),5.);vec3 rf=reflect(-V,N);c=mix(c,mix(hor,sky,clamp(rf.y*1.6,0.,1.)),F);
float s=pow(max(0.,dot(normalize(sun+V),N)),mix(420.,120.,smoothstep(.01,.2,px)));c+=sunC*s*1.5*(1.-fr*.8);
float foam=smoothstep(-.09,.0,wd+n0+.025*sin(t*.9+vn(p*2.)*6.))*(.55+.45*vn(p*26.+t*.3));c=mix(c,vec3(.92,.95,.96)*amb,clamp(foam,0.,1.)*.6*(1.-fr));
if(fr>.5){float cr=smoothstep(.05,.0,abs(vn(p*2.3)))*.35+smoothstep(.04,.0,abs(vn(p*5.1+3.)))*.2;c=mix(vec3(.74,.84,.9)*amb,vec3(.93,.96,.98)*amb,.5+.5*vn(p*1.7));c=mix(c,vec3(.42,.6,.7)*amb,cr);}
gl_FragColor=vec4(c,mix(.72,.97,smoothstep(0.,.22,-wd)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`}));m.renderOrder=1;this.g.add(m);this.wat=m}

  /* ---------- дороги ---------- */
  roads(){
    const N=this.N,G=this.def.geo,near=G.towns,L=this.def.roads.slice(),out=this.rd=[];const wet=(u,v)=>{const w=this.WD(u,v);return w<.1?(G.sea&&w<-.5?2:w<-.22?1:0):0};
    for(const[a,b]of L){const n=Math.max(4,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.1));let pt=[];for(let i=0;i<=n;i++){const t=i/n,k=Math.sin(t*Math.PI);let u=lerp(a[0],b[0],t),v=lerp(a[1],b[1],t);const x=u,y=v;u+=k*1.3*N(x*.21+9,y*.21);v+=k*1.3*N(x*.21,y*.21-9);if(Math.abs(u)>46||Math.abs(v)>32)break;
        if(wet(u,v)===2)break;if(wet(u,v)){const nx=-(b[1]-a[1]),ny=b[0]-a[0],l=Math.hypot(nx,ny)||1;for(let s=1;s<16;s++){const o=(s&1?1:-1)*Math.ceil(s/2)*.6;if(!wet(u+nx/l*o,v+ny/l*o)){u+=nx/l*o*1.15;v+=ny/l*o*1.15;break}}}pt.push([u,v])}
      const own=this.pads.find(p=>p.f&&(p.f.mil||p.f.sec)&&this.dist(p,b[0],b[1])<.3);if(own)while(pt.length>3&&this.dist({...own,b1:own.f.sec?2.12:1.8},pt[pt.length-1][0],pt[pt.length-1][1])<=.02)pt.pop();
      if(pt.length<3)continue;for(let s=0;s<4;s++)for(let i=1,p=pt[0];i<pt.length-1;i++){const o=pt[i];pt[i]=[(p[0]+2*o[0]+pt[i+1][0])/4,(p[1]+2*o[1]+pt[i+1][1])/4];p=o}
      const cv=new T.CatmullRomCurve3(pt.map(p=>new T.Vector3(p[0],0,p[1]))),len=cv.getLength(),m=Math.ceil(len/.09),P=cv.getSpacedPoints(m);for(const p of P){const w=this.WD(p.x,p.z);const hi=(x,z)=>{let m=-9;for(const[a,b]of[[0,0],[.06,0],[-.06,0],[0,.06],[0,-.06]])m=Math.max(m,this.H(x+a,z+b));return m},q=hi(p.x,p.z);p.hi=q;p.y=w<.06?Math.max(.055,q+.01):Math.max(.012,q)+.008}
      for(let s=0;s<3;s++)for(let i=1;i<P.length-1;i++)P[i].y=Math.max(P[i].hi+.006,(P[i-1].y+P[i].y*2+P[i+1].y)/4);out.push({P,len})}
    const v=[],uv=[],nr=[],ix=[];for(const r of out){const P=r.P;let s=0,b=v.length/3;for(let i=0;i<P.length;i++){const q=P[Math.min(P.length-1,i+1)],o=P[Math.max(0,i-1)],dx=q.x-o.x,dz=q.z-o.z,l=Math.hypot(dx,dz)||1,w=.034;if(i)s+=P[i].distanceTo(P[i-1]);
          v.push(P[i].x-dz/l*w,P[i].y,P[i].z+dx/l*w,P[i].x+dz/l*w,P[i].y,P[i].z-dx/l*w);nr.push(0,1,0,0,1,0);uv.push(0,s,1,s);if(i){const k=b+i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
    this.roadMat=new T.MeshStandardMaterial({color:new T.Color(this.P.road).multiplyScalar(.42),roughness:.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:T.DoubleSide});this.roadMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=uv;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vR;').replace('#include <map_fragment>',`float a=abs(vR.x-.5),w=fwidth(vR.x);float ln=smoothstep(.03+w,.03,a)*step(.5,fract(vR.y*9.))+smoothstep(.05+w,.03,abs(a-.42));diffuseColor.rgb=mix(diffuseColor.rgb*.62,vec3(.8,.8,.76),ln*smoothstep(.6,.1,w));`)};
    const M=new T.Mesh(g,this.roadMat);M.receiveShadow=true;M.renderOrder=0;this.g.add(M);
    // машины: едут всегда, ночью с фарами
    const r=mulberry(77),C=['#d8473a','#f2f4f4','#2d6da8','#30373c','#e3b23c','#8c979c','#3d8a5a'],n=Math.min(420,Math.round(out.reduce((s,o)=>s+o.len,0)*2.2));this.cars=[];const im=this.carM=new T.InstancedMesh(new T.BoxGeometry(.012,.009,.026).translate(0,.0045,0),new T.MeshStandardMaterial({roughness:.4,metalness:.3}),n),k=new T.Color;
    const tot=out.reduce((s,o)=>s+o.len,0);for(let i=0;i<n;i++){let a=r()*tot,q=0;while(q<out.length-1&&a>out[q].len){a-=out[q].len;q++}const big=r()<.18;this.cars.push({r:out[q],s:a,d:r()<.5?1:-1,v:.05+r()*.05,b:big});im.setColorAt(i,k.set(C[r()*C.length|0]))}im.frustumCulled=false;this.g.add(im);
    const lp=this.carL=new T.BufferGeometry();lp.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));lp.setAttribute('color',new T.BufferAttribute(new Float32Array(n*6),3));const c=lp.attributes.color;for(let i=0;i<n;i++){c.setXYZ(i*2,1,.93,.75);c.setXYZ(i*2+1,1,.12,.08)}
    this.carP=new T.Points(lp,new T.PointsMaterial({size:.034,vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));this.carP.frustumCulled=false;this.g.add(this.carP)}
  tick(dt){const im=this.carM,m=new T.Matrix4(),p=this.carL.attributes.position,nt=U.night.value,q=new T.Quaternion(),s=new T.Vector3(),v=new T.Vector3(),Y=new T.Vector3(0,1,0);
    this.cars.forEach((c,i)=>{const P=c.r.P;c.s+=c.d*c.v*dt;if(c.s<0){c.s=0;c.d=1}if(c.s>c.r.len){c.s=c.r.len;c.d=-1}const f=c.s/c.r.len*(P.length-1.001),a=f|0,A=P[a],B=P[a+1]||A,t=f-a,dx=(B.x-A.x)*c.d,dz=(B.z-A.z)*c.d,l=Math.hypot(dx,dz)||1,x=lerp(A.x,B.x,t)-dz/l*.015,z=lerp(A.z,B.z,t)+dx/l*.015,y=lerp(A.y,B.y,t);
      q.setFromAxisAngle(Y,Math.atan2(dx,dz));m.compose(v.set(x,y,z),q,s.set(c.b?1.25:1,c.b?1.9:1,c.b?2:1));im.setMatrixAt(i,m);if(nt>.05){p.setXYZ(i*2,x+dx/l*.016,y+.006,z+dz/l*.016);p.setXYZ(i*2+1,x-dx/l*.016,y+.006,z-dz/l*.016)}});
    im.instanceMatrix.needsUpdate=true;this.carP.visible=nt>.05;if(nt>.05){p.needsUpdate=true;this.carP.material.opacity=nt}}

  /* ---------- лес ---------- */
  free(x,z,m=.05){for(const p of this.pads)if((p.k||1)>.9&&this.dist(p,x,z)<m)return false;return true}
  trees(q){
    const step=[.23,.165,.125][q],r=mulberry(this.def.seed),P=this.P,hot=this.def.pal==='steppe',con=[],leaf=[],rdH=new Set;for(const o of this.rd)for(const p of o.P)rdH.add(Math.round(p.x*9)+'_'+Math.round(p.z*9));
    for(let z=-26;z<26;z+=step)for(let x=-38;x<38;x+=step){const a=x+(r()-.5)*step*1.1,b=z+(r()-.5)*step*1.1,f=this.smp(this.fo,a,b),far=Math.abs(a)>26||Math.abs(b)>16;if(far&&r()<.55)continue;const lone=r()<.012;if(f<this.thr+.02&&!lone)continue;if(this.smp(this.wd,a,b)<.09||this.smp(this.tw,a,b)>-.02)continue;const y=this.H(a,b),m=this.smp(this.mt,a,b);if(y>1.15||m>.8)continue;if(!this.free(a,b,.08)||rdH.has(Math.round(a*9)+'_'+Math.round(b*9)))continue;
      const s=(.72+r()*.62)*(lone?1:1.05)*Math.sqrt(step/.125),pine=P.ice?r()<.86:y>.42||m>.12?r()<.9:h2(Math.floor(a*.9)+40,Math.floor(b*.9)+7)<(this.def.pal==='autumn'?.4:.46);(pine?con:leaf).push(a,y,b,s,r())}
    const G1=new T.ConeGeometry(.045,.085,6,1,true).translate(0,.055,0),G2=new T.ConeGeometry(.032,.07,6,1,true).translate(0,.1,0),mg=(L)=>{const p=[],n=[];for(const g of L){const o=g.toNonIndexed();p.push(...o.attributes.position.array);n.push(...o.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g};
    const ball=new T.IcosahedronGeometry(.048,1);{const a=ball.attributes.position,rr=mulberry(5),mp=new Map;for(let i=0;i<a.count;i++){const k=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>v.toFixed(3)).join();if(!mp.has(k))mp.set(k,.82+rr()*.36);const s=mp.get(k);a.setXYZ(i,a.getX(i)*s,a.getY(i)*s*1.08+.062,a.getZ(i)*s)}ball.computeVertexNormals()}
    this.uC={value:new T.Vector4(0,-99,0,4.4)};this.uB={value:Array.from({length:10},()=>new T.Vector2(999,999))};this.uD={value:12};const ip='(instanceMatrix*vec4(0,0,0,1)).xyz',gap='for(int i=0;i<10;i++)if(distance('+ip+'.xz,uB[i])<.25)transformed*=0.;',far='float dC=distance('+ip+',uC.xyz);';
    const mat=(her,lo)=>{const m=new T.MeshStandardMaterial(her?{roughness:1,map:her,alphaTest:.42,side:T.DoubleSide}:{roughness:1});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{t:U.t,uCl:this.uCl,wind:U.wind,uC:this.uC,uB:this.uB,uD:this.uD});if(her)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying float vH;varying vec2 vT;uniform float t;uniform vec4 uC;uniform float uD;uniform vec2 uB[10];`).replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y/.13;vT=(instanceMatrix*vec4(0,0,0,1)).xz;transformed.x+=sin(t*1.7+vT.x*9.+vT.y*7.)*.0022*vH;'+gap+(her?'':far+(lo?'if(dC<uD)transformed*=0.;':'if(dC<uC.w||dC>uD)transformed*=0.;')));
        s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vH;varying vec2 vT;uniform float t,uCl;uniform vec2 wind;${GLN}`).replace('#include <map_fragment>',`${her?'#include <map_fragment>\n':''}diffuseColor.rgb*=${her?'.62+.6':'.5+.72'}*clamp(vH,0.,1.);${P.ice?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.95),smoothstep(.35,1.,vH)*.55);':''}float cl=smoothstep(.12,.52,fbm(vT*.095-t*wind*4.));diffuseColor.rgb*=1.-.24*cl*uCl;`)};m.customProgramCacheKey=()=>'tree'+(her?'h':lo?'f':'n')+(P.ice?'i':'');return m};
    const C=P.forest.map(c=>new T.Color(c)),aut=this.def.pal==='autumn',AU=['#b5652b','#c98a2e','#9c4a2a','#a67c33'].map(c=>new T.Color(c)),k=new T.Color,m=new T.Matrix4(),e=new T.Euler(),qq=new T.Quaternion(),v=new T.Vector3(),sc=new T.Vector3();this.treeN=0;this.tr=[];
    const fc=new T.ConeGeometry(.046,.135,4,1,true).translate(0,.068,0),fl=new T.OctahedronGeometry(.054,0);fl.translate(0,.06,0);{const a=fl.attributes,v=new T.Vector3;for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i);v.y-=.045;v.normalize();a.normal.setXYZ(i,v.x,v.y,v.z)}}
    const dp=lo=>{const dep=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dep.onBeforeCompile=s=>{Object.assign(s.uniforms,{uB:this.uB,uC:this.uC,uD:this.uD});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uB[10];uniform vec4 uC;uniform float uD;').replace('#include <begin_vertex>','#include <begin_vertex>\n'+gap+far+(lo?'if(dC<uD)transformed*=0.;':'if(dC>uD)transformed*=0.;'))};dep.customProgramCacheKey=()=>'treed'+(lo?'f':'n');return dep},depN=dp(0),depF=dp(1);
    const hue=(h,pn)=>{k.copy(C[Math.floor(h*97)%C.length]);if(aut&&!pn)k.lerp(AU[Math.floor(h*31)%4],.75);if(pn)k.multiplyScalar(.78);k.offsetHSL((h-.5)*.03,0,(h-.5)*.05);return k};this.heroes([con,leaf],mat,hue);
    const put=(im,a,L,pn)=>{a.forEach((i,j)=>{const s=L[i+3],h=L[i+4];qq.setFromEuler(e.set(0,h*TAU,0));m.compose(v.set(L[i],L[i+1]-.004,L[i+2]),qq,sc.set(s,s*(.85+h*.35),s));im.setMatrixAt(j,m);im.setColorAt(j,hue(h,pn))});im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;this.g.add(im);return im};
    for(const[L,geo,pn,fg]of[[con,mg([G1,G2]),1,fc],[leaf,ball,0,fl]]){const N=new Map,F=new Map,mn=mat(null,0),mf=mat(null,1),at=(M,k,i)=>{if(!M.has(k))M.set(k,[]);M.get(k).push(i)};for(let i=0;i<L.length;i+=5){at(N,Math.floor((L[i]+38)/9.5)+'_'+Math.floor((L[i+2]+26)/8.7),i);at(F,Math.min(2,Math.floor((L[i]+38)/25.4))+'_'+(L[i+2]<0?0:1),i)}
      for(const a of N.values()){const im=put(new T.InstancedMesh(geo,mn,a.length),a,L,pn);im.visible=false;im.customDepthMaterial=depN;this.tr.push({im,c:im.boundingSphere.center,r:im.boundingSphere.radius});this.treeN+=a.length}
      for(const a of F.values()){const lo=put(new T.InstancedMesh(fg,mf,a.length),a,L,pn);lo.customDepthMaterial=depF}}}
  heroes(LL,mat,hue){const GR=LL.map(L=>{const G=new Map;for(let i=0;i<L.length;i+=5){const k=Math.floor(L[i])+'_'+Math.floor(L[i+2]);(G.get(k)||G.set(k,[]).get(k)).push(i)}return G}),cap=5000;
    this.hr=[pineGeo(),leafGeo()].map((g,i)=>{const m=new T.InstancedMesh(g,mat(tex(i)),cap);m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,hue(.5,!i));m.instanceColor.setUsage(T.DynamicDrawUsage);this.g.add(m);return{m,L:LL[i],G:GR[i],pn:!i}});this.hue=hue}
  /* ближние деревья собираем заново, когда камера сдвинулась */
  near(p){const u=this.uC.value,R=u.w,o=this.hp;if(o&&Math.hypot(o.x-p.x,o.y-p.y,o.z-p.z)<.45)return;this.hp=p.clone();u.x=p.x;u.y=p.y;u.z=p.z;const M=new T.Matrix4,q=new T.Quaternion,e=new T.Euler,v=new T.Vector3,s=new T.Vector3;for(const h of this.hr){let n=0;if(p.y<R+1.3)for(let i=Math.floor(p.x-R);i<=p.x+R;i++)for(let j=Math.floor(p.z-R);j<=p.z+R;j++)for(const k of h.G.get(i+'_'+j)||[]){const L=h.L;if(n>=5000||Math.hypot(L[k]-p.x,L[k+1]-.004-p.y,L[k+2]-p.z)>=R)continue;const z=L[k+3],w=L[k+4];q.setFromEuler(e.set(0,w*TAU,0));M.compose(v.set(L[k],L[k+1]-.004,L[k+2]),q,s.set(z,z*(.85+w*.35),z));h.m.setMatrixAt(n,M);h.m.setColorAt(n++,this.hue(w,h.pn))}h.m.count=n;h.m.visible=n>0;for(const a of[h.m.instanceMatrix,h.m.instanceColor]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}}}
  /* что выше всего в каждой клетке: по ней низколетящие машины обходят крыши и лес */
  tops(P){const nx=236,nz=152,c=.3,x0=-35.4,z0=-22.8,A=new Float32Array(nx*nz),at=(x,z)=>{const i=Math.round((x-x0)/c),j=Math.round((z-z0)/c);return i<0||j<0||i>=nx||j>=nz?-1:j*nx+i};for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=clamp(x0+i*c,-37,37),z=clamp(z0+j*c,-25,25);A[j*nx+i]=this.G(x,z)+(this.smp(this.fo,x,z)>this.thr-.06?.2:0)}
    for(let i=0;i<P.length;i+=3){const k=at(P[i],P[i+2]);if(k>=0&&P[i+1]<1.9&&P[i+1]>A[k])A[k]=P[i+1]}const B=new Float32Array(A.length);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let m=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const q=clamp(j+b,0,nz-1)*nx+clamp(i+a,0,nx-1);if(A[q]>m)m=A[q]}B[j*nx+i]=m}this.tp={A:B,at}}
  /* верх под машиной и впереди неё, h курс */
  over(x,z,h,far=1.3){const T_=this.tp;if(!T_)return this.G(x,z);const s=Math.sin(h*D2R),c=-Math.cos(h*D2R);let m=0;for(let d=0;d<=far;d+=.26){const k=T_.at(x+s*d,z+c*d);if(k>=0){const v=T_.A[k];if(v>m)m=v}}return m}
  /* вокруг установок ПВО лес вырублен */
  clear(L){const u=this.uB.value;for(let i=0;i<10;i++){const b=L[i];u[i].set(b?b.x:999,b?b.y:999)}}
  lod(p){this.near(p);for(const t of this.tr)t.im.visible=p.distanceTo(t.c)-t.r<this.uD.value+.6}
}

/* ---------- рисунок листвы и хвои, рисуем сами ---------- */
let TX=[];const tex=i=>{if(TX[i])return TX[i];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),r=mulberry(11+i),G=(v,a=1)=>`rgba(${v},${v},${v},${a})`;
  if(i){for(let n=0;n<950;n++){const k=n/950,a=r()*TAU,q=Math.sqrt(r()),b=[[128,128,82],[84,104,52],[172,98,54],[92,168,54],[166,166,56],[128,66,46]][r()*6|0],X=b[0]+Math.cos(a)*q*b[2],Y=b[1]+Math.sin(a)*q*b[2],v=Math.round(95+k*110+(128-Y)*.32+r()*40);x.save();x.translate(X,Y);x.rotate(r()*TAU);x.fillStyle=G(Math.min(255,v));x.beginPath();x.ellipse(0,0,7.5,4.2,0,0,TAU);x.fill();x.restore()}}
  else{const br=(X,Y,a,l,w,v)=>{x.strokeStyle=G(v*.5|0);x.lineWidth=w;x.beginPath();x.moveTo(X,Y);const ex=X+Math.cos(a)*l,ey=Y+Math.sin(a)*l;x.lineTo(ex,ey);x.stroke();for(let s=0;s<l;s+=2.6){const px=X+Math.cos(a)*s,py=Y+Math.sin(a)*s,n=(1-s/l)*9+4;for(const m of[-1,1]){x.strokeStyle=G(Math.min(255,v+r()*60-20|0));x.lineWidth=2;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+m*.9)*n,py+Math.sin(a+m*.9)*n);x.stroke()}}};
    x.fillStyle=G(70);x.fillRect(61,30,6,224);for(let n=0;n<34;n++){const k=n/33,Y=236-k*224,l=62*(1-k)**.85+5;for(const m of[-1,1])br(64,Y,m>0?.28+r()*.2:Math.PI-.28-r()*.2,l*(.82+r()*.25),3,115+k*70)}for(let n=0;n<17;n++)br(192,128,n/17*TAU+r()*.2,58*(.8+r()*.25),3,150)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return TX[i]=t};
const quads=L=>{const p=[],u=[],n=[],ix=[];for(const[c,a,b,U0,U1,N]of L){const k=p.length/3;for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=[0,1,2].map(i=>c[i]+a[i]*s+b[i]*t);p.push(...v);u.push(s<0?U0:U1,t<0?0:1);const w=N?N(v):[v[0],v[1]-.05,v[2]],l=Math.hypot(...w)||1;n.push(w[0]/l,w[1]/l,w[2]/l)}ix.push(k,k+1,k+2,k,k+2,k+3)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
export const leafTree=()=>({g:leafGeo(),t:tex(1)});
const leafGeo=()=>{const r=mulberry(3),L=[];for(let i=0;i<13;i++){const a=i*2.4,q=i?.014+r()*.019:0,y=.064+(i?(r()-.45)*.05:0),h=r()*TAU,e=(r()-.5)*1.5,s=.031+r()*.013;L.push([[Math.cos(a)*q,y,Math.sin(a)*q],[Math.cos(h)*s,0,Math.sin(h)*s],[-Math.sin(h)*Math.sin(e)*s,Math.cos(e)*s,Math.cos(h)*Math.sin(e)*s],0,1,v=>[v[0],v[1]-.045,v[2]]])}return quads(L)};
const pineGeo=()=>{const L=[],N=v=>[v[0],.035,v[2]];for(let i=0;i<3;i++){const a=i*Math.PI/3;L.push([[0,.075,0],[Math.cos(a)*.05,0,Math.sin(a)*.05],[0,.076,0],0,.5,N])}for(let i=0;i<5;i++){const s=.045*(1-i*.17),y=.022+i*.024,a=i*.9;L.push([[0,y,0],[Math.cos(a)*s,0,Math.sin(a)*s],[-Math.sin(a)*s,0,Math.cos(a)*s],.5,1,()=>[0,1,0]])}return quads(L)};
