/* Loud Ink, live. A port of NEXT.io's engraving renderer to WebGL2: shapes are ray marched, then printed in two inks
   with a line screen at 52 degrees that swells in the light and bends with the form. Nothing here loads anything. */
(function(){
'use strict';
var LIB=`#version 300 es
precision highp float;precision highp int;
uniform vec2 R;uniform vec3 uRo,uTa,uL;uniform float uFov,uNear,uFar,uTone,uLw,uBend,uCap;uniform vec4 A,B;
out vec4 o_;
float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3.-2.*t);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y+s*p.z,-s*p.y+c*p.z);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);}
vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.y,-s*p.x+c*p.y,p.z);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/(k1+1e-6);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r0,float r1){vec3 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h)-mix(r0,r1,h);}
float cylz(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.xy)-r+b,abs(p.z)-h+b);return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
vec3 yz(vec3 p){return vec3(p.x,-p.z,p.y);}vec3 xz(vec3 p){return vec3(-p.z,p.y,p.x);}
float cyly(vec3 p,float r,float h,float b){return cylz(yz(p),r,h,b);}
void u(inout float d,inout float m,float e,float k){if(e<d){d=e;m=k;}}
`;
/* materials: 1 mid, 2 dark, 3 solid gold, 4 black that catches light, 5 light, 7 chrome, 8 solid black */
var SH={
bell:`float map(vec3 p,out float m){float d=1e3;m=1.;
 u(d,m,cyly(p-vec3(0,.085,0),1.2,.085,.05),2.);u(d,m,cyly(p-vec3(0,.215,0),1.07,.06,.045),5.);
 vec3 q=rz(p-vec3(0,.36,0),A.y);
 float dome=max(ell(q,vec3(1.,.84,1.)),-q.y-.01);
 vec3 t=vec3(length(q.xz)-1.01,q.y-.03,0);dome=smin(dome,length(t.xy)-.058,.05);
 u(d,m,dome,7.);
 u(d,m,cyly(q-vec3(0,.85,0),.2,.05,.03),5.2);u(d,m,cyly(q-vec3(0,1.02-A.x*.14,0),.062,.17,.02),2.1);
 u(d,m,ell(q-vec3(0,1.2-A.x*.14,0),vec3(.235,.1,.235)),5.1);return d;}`,
mic:`float map(vec3 p,out float m){float d=1e3;m=1.;vec3 q=rx(ry(p-vec3(0,.5,0),A.x),A.y);float b=rbox(q,vec3(.92,1.35,.62),.6);
 u(d,m,b+.07,4.);float rib=max(b,abs(fract(q.x*3.6+.5)-.5)/3.6-.075);rib=max(rib,abs(q.y)-1.6);u(d,m,rib*.8,1.);
 u(d,m,max(b-.05,abs(q.y+.05)-.17),5.);u(d,m,max(b-.07,max(abs(q.x)-.16,abs(q.y-.3)-1.2)),5.1);u(d,m,max(b-.05,abs(q.y+.98)-.07),5.2);
 u(d,m,rbox(q-vec3(0,-.05,.7),vec3(.34,.12,.06),.04),4.1);u(d,m,cyly(p-vec3(0,-1.05,0),.3,.22,.06),2.);u(d,m,cyly(p-vec3(0,-1.35,0),.2,.16,.03),5.);
 u(d,m,cap(p,vec3(0,-1.4,0),vec3(0,-4.5,0),.13,.13),1.2);return d;}`,
/* A: yaw, pitch, roll, awake. B.x: where the eyes look, B.y: lids */
robot:`float map(vec3 p,out float m){float d=1e3;m=1.;vec3 q=rz(rx(ry(p,A.x),A.y),A.z);vec3 s=vec3(abs(q.x),q.yz);
 float w=.78,h=.7;u(d,m,rbox(q,vec3(w,h,.6),.2),1.);
 u(d,m,rbox(q-vec3(0,.06,.6),vec3(w*.8,h*.56,.09),.09),8.);
 vec3 e=vec3(abs(q.x-B.x*.05)-w*.4,q.y-.14-B.z*.04,q.z-.7);float ey=ell(e,vec3(.165,.165,.06));ey=max(ey,abs(e.y)-mix(.165,.028,B.y));u(d,m,ey,3.);
 float pu=length(vec2(q.x-B.x*.11-sign(q.x)*w*.4,q.y-.14-B.z*.08))-.055;u(d,m,max(max(pu,abs(q.z-.75)-.03),abs(e.y)-mix(.165,.02,B.y)),8.2);
 if(A.w>.5){vec3 k=q-vec3(0,-.17,.7);u(d,m,max(ell(k,vec3(.3,.17,.05)),k.y),3.);}else u(d,m,rbox(q-vec3(0,-.24,.7),vec3(.2,.03,.04),.02),3.);
 u(d,m,cylz(xz(s-vec3(w+.06,.05,0)),.2,.1,.05),2.);u(d,m,cylz(xz(s-vec3(w+.15,.05,0)),.11,.09,.04),5.);
 u(d,m,cap(q,vec3(0,h,0),vec3(0,h+.42,0),.04,.03),2.);u(d,m,ell(q-vec3(0,h+.5,0),vec3(.12)),5.);
 u(d,m,cyly(p-vec3(0,-h-.2,0),.3,.22,.03),2.);u(d,m,rbox(p-vec3(0,-h-.95,-.1),vec3(1.05,.6,.5),.25),1.3);u(d,m,cyly(p-vec3(0,-h-.35,0),.42,.06,.03),5.);
 return d;}`,
coin:`float map(vec3 p,out float m){float d=1e3;m=1.;vec3 q=rx(ry(p-vec3(0,A.z,0),A.y),A.x);float r=length(q.xy),a=atan(q.y,q.x);
 float e=cylz(q,1.62+.014*cos(a*72.),.13,.03);u(d,m,e,1.);u(d,m,max(cylz(q,1.62,.175,.035),1.40-r),5.);
 float z=(length(q.xy/vec2(.56,.86))-1.)*.56;u(d,m,max(abs(z)-.19,abs(q.z)-.185)*.8,5.1);
 float t=abs(fract(a*36./6.2832)-.5)*2.;u(d,m,max(max(abs(r-1.22)-.055,.45-t)*.5,abs(q.z)-.155),5.2);return d;}`,
'switch':`float map(vec3 p,out float m){float d=1e3;m=1.;p=rx(ry(p,A.y),A.z);float pl=rbox(p,vec3(1.45,2.2,.16),.14);pl=max(pl,-rbox(p-vec3(0,0,.1),vec3(.86,1.36,.3),.06));u(d,m,pl,5.);
 vec3 q=rx(p-vec3(0,0,.02),A.x);float r=rbox(q,vec3(.8,1.3,.24),.07);r=smin(r,rbox(q-vec3(0,0,.1),vec3(.8,.12,.2),.08),.1);u(d,m,r,1.);
 u(d,m,rbox(q-vec3(0,.95,.25),vec3(.045,.17,.02),.015),4.);u(d,m,max(abs(length(q-vec3(0,-.95,.25))-.14)-.035,abs(q.z-.25)-.02),4.);
 vec3 s=vec3(p.x,abs(p.y)-1.78,p.z-.17);float sc=ell(s,vec3(.15,.15,.06));sc=max(sc,-rbox(rz(s,.6),vec3(.13,.022,.1),.01));u(d,m,sc,2.);return d;}`
};
var GEO=`
void main(){vec2 fc=gl_FragCoord.xy;vec3 f=normalize(uTa-uRo),r=normalize(vec3(-f.z,0,f.x)),up=cross(r,f);float px=2.*uFov/R.y;vec2 a=(fc-.5*R)*px;
 vec3 d=normalize(f+r*a.x+up*a.y);float t=uNear,mn=1e3,m=0.;bool hit=false;
 for(int i=0;i<80;i++){float h=map(uRo+d*t,m);if(h<.0006*t){hit=true;break;}mn=min(mn,h/(t*px));t+=h*.9;if(t>uFar)break;}
 if(!hit){o_=vec4(0,0,0,sat(uLw+.5-mn));return;}
 vec3 p=uRo+d*t;float mm;vec2 e=vec2(.0015,-.0015);
 vec3 n=normalize(e.xyy*map(p+e.xyy,mm)+e.yyx*map(p+e.yyx,mm)+e.yxy*map(p+e.yxy,mm)+e.xxx*map(p+e.xxx,mm));
 vec3 L=normalize(uL);float nl=dot(n,L),sh=1.,tt=.06;for(int i=0;i<12;i++){float h=map(p+L*tt,mm);sh=min(sh,7.*h/tt);tt+=clamp(h,.05,.4);if(tt>4.)break;}sh=sat(sh);
 float ao=0.,sc=1.;for(int i=1;i<5;i++){float h=.07*float(i);ao+=(h-map(p+n*h,mm))*sc;sc*=.75;}ao=sat(1.-1.9*ao);
 vec3 hh=normalize(L-d);float sp=pow(sat(dot(n,hh)),38.),nv=sat(-dot(n,d)),rim=pow(1.-nv,3.)*sat(n.y*.4+.5+n.x*.4);int k=int(m);
 float base=.07+.9*sat(nl*.9+.1)*(.18+.82*sh)*(.35+.65*ao)+.12*ao,g=k==2?.42:k==5?1.3:.92;
 float T=base*g+sp*sh*(k==2?.9:.45)+rim*.22*ao;
 if(k==3)T=1.2;if(k==4)T=sp*.8;if(k==8)T=-.3;
 T=mix(T,ss(.05,.95,T),.7);if(k<3)T=min(T,uCap);
 if(k==7){vec3 q=reflect(d,n);float el=asin(clamp(q.y,-1.,1.)),az=atan(q.x,q.z),la=atan(uL.x,uL.z);
  float side=cos(az-la);
  float sky=mix(.16,1.02,ss(-.55,.8,side))*mix(1.,.62,ss(.5,1.45,el));
  float wall=mix(.02,.5,ss(.1,1.,side));
  float fl=mix(.42,1.25,ss(-.1,-.5,el))*mix(.5,1.,ss(-.9,.3,side));
  T=mix(wall,sky,ss(.17,.2,el));T=mix(fl,T,ss(-.015,.015,el));
  T=min(T,mix(.67,2.,step(el,0.)));
  float we=(el-.74)/.50,wx=(az-la-.10)-.46*(1.-abs(we));float qa=max((abs(we)-1.)*.5,max(-.42-wx,wx)),qb=max((abs(we)-1.)*.5,max(-.78-wx,wx+.60));
  float qq=min(qa,qb);T=mix(T,qq<0.?1.3:0.,step(qq,.055));
  float w2=step(abs(az-la-2.35),.13)*step(abs(el-.62),.36);T=mix(T,1.3,w2);
  T*=.35+.65*ao;}
 T=(T-.5)*1.15+.5+uTone;
 float bend=uBend*(dot(n,r)*.788-dot(n,up)*.616)*1.6;
 o_=vec4((T+.3)*.5,bend*.2+.5,floor(m*10.+.5)/255.,1.);}`;
var INK=`#version 300 es
precision highp float;uniform sampler2D G;uniform vec2 R,Q;uniform float per,uEdge,uGround,uCut,uDpr;uniform vec4 uSh;out vec4 o_;
float sat(float x){return clamp(x,0.,1.);}
float scr(float T,float ph,float w){float t=T>.93?1.2:(T<.075?-.2:T);float tri=abs(fract(ph)-.5)*2.;return sat((t-tri)*w*.5+.5);}
float id(vec2 p){vec4 g=texelFetch(G,ivec2(clamp(p/R*Q,vec2(0),Q-1.)),0);return g.a>.995&&g.b>0.?g.b*255.:-1.;}
void main(){vec2 fc=gl_FragCoord.xy;vec4 g=texture(G,fc/R);float y=R.y-fc.y,ph=(fc.x*.788+y*.616)/per;
 float me=id(fc),gr=y>uCut?1.:uGround,a=sat((g.a-.5)*max(1.,R.x/Q.x)+.5),v;
 if(me<0.){v=gr>.5?0.:1.;
  if(uSh.z>0.&&y>uCut){vec2 e=(vec2(fc.x,y)-uSh.xy)/uSh.zw;float s=1.-sat(length(e));s=sqrt(s)*1.15;float k=1.-scr(1.-min(s,.86),ph,per);float c=max(k*step(.02,s),a);o_=vec4(mix(vec3(1.,.8118,.2),vec3(.0392),1.)*c,c);if(a<k)return;}
 }else{float T=g.r*2.-.3,b=(g.g-.5)*5.,n=0.;
  for(int k=0;k<8;k++){float an=float(k)*.7854;float q=id(fc+vec2(cos(an),sin(an))*uEdge);n+=q>=0.&&abs(q-me)>.4?1.:0.;}
  v=scr(T,ph+b*(10.*uDpr/per),per);v=mix(v,T>.34?0.:1.,sat(n/3.));}
 vec3 c=mix(vec3(.0392),vec3(1.,.8118,.2),v);o_=vec4(c*a,a);}`;
var VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;

function Prop(cv,o){
  var gl=cv.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power',preserveDrawingBuffer:!!o.keep});
  if(!gl)return null;
  var self={A:(o.A||[0,0,0,0]).slice(),B:(o.B||[0,0,0,0]).slice(),light:(o.light||[-.55,.7,.75]).slice(),opts:o,ready:false,q:1},par=gl.getExtension('KHR_parallel_shader_compile'),hf=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');
  function prog(fs){var P=gl.createProgram();[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]].forEach(function(s){var h=gl.createShader(s[0]);gl.shaderSource(h,s[1]);gl.compileShader(h);gl.attachShader(P,h);P['s'+s[0]]=h;});gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);return P;}
  var P1=prog(LIB+SH[o.shape]+GEO),P2=prog(INK),U={},tex,fb,W=0,H=0,gw=0,gh=0,dead=false;
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  function done(){if(!gl.getProgramParameter(P1,gl.LINK_STATUS)||!gl.getProgramParameter(P2,gl.LINK_STATUS)){self.error=gl.getProgramInfoLog(P1)+gl.getShaderInfoLog(P1['s'+gl.FRAGMENT_SHADER])+gl.getShaderInfoLog(P2['s'+gl.FRAGMENT_SHADER]);dead=true;return;}
    [P1,P2].forEach(function(p,i){var n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(var k=0;k<n;k++){var a=gl.getActiveUniform(p,k);U[i+a.name]=gl.getUniformLocation(p,a.name);}});
    self.ready=true;self.draw();o.onready&&o.onready(self);}
  function poll(){if(dead)return;if(!par||(gl.getProgramParameter(P1,par.COMPLETION_STATUS_KHR)&&gl.getProgramParameter(P2,par.COMPLETION_STATUS_KHR)))done();else setTimeout(poll,30);}
  function size(){var dpr=o.dpr||Math.min(2,window.devicePixelRatio||1),r=o.size||[cv.clientWidth,cv.clientHeight];var w=Math.max(2,Math.round(r[0]*dpr)),h=Math.max(2,Math.round(r[1]*dpr)),q=Math.min(1,self.q*(dpr>1.5?1.5/dpr:1)),a=Math.round(w*q),c=Math.round(h*q);
    self.dpr=dpr;if(w===W&&h===H&&a===gw&&c===gh)return;W=cv.width=w;H=cv.height=h;gw=a;gh=c;
    if(tex){gl.deleteTexture(tex);gl.deleteFramebuffer(fb);}
    for(var k=hf?0:1;k<2;k++){tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);if(k)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gw,gh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,gw,gh,0,gl.RGBA,gl.HALF_FLOAT,null);
      [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(x){gl.texParameteri(gl.TEXTURE_2D,x[0],x[1]);});
      fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE)break;}
  }
  self.draw=function(){
    if(!self.ready||dead||gl.isContextLost())return;size();var c=o.cam,D=self.dpr,cut=o.cut==null?1e5:o.cut*H,s=o.shadow;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,gw,gh);gl.useProgram(P1);
    gl.uniform2f(U['0R'],gw,gh);gl.uniform3fv(U['0uRo'],c.ro);gl.uniform3fv(U['0uTa'],c.ta);gl.uniform3fv(U['0uL'],self.light);gl.uniform1f(U['0uFov'],c.fov);gl.uniform1f(U['0uNear'],c.near||.5);gl.uniform1f(U['0uFar'],c.far||20);
    gl.uniform1f(U['0uTone'],o.tone||0);gl.uniform1f(U['0uCap'],o.cap||9);gl.uniform1f(U['0uLw'],(o.lw||2.2)*D*gw/W);gl.uniform1f(U['0uBend'],o.bend==null?1:o.bend);if(U['0A'])gl.uniform4fv(U['0A'],self.A);if(U['0B'])gl.uniform4fv(U['0B'],self.B);
    gl.disable(gl.BLEND);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(P2);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(U['1G'],0);
    gl.uniform2f(U['1R'],W,H);gl.uniform2f(U['1Q'],gw,gh);gl.uniform1f(U['1per'],(o.per||9)*D);gl.uniform1f(U['1uDpr'],D);gl.uniform1f(U['1uEdge'],(o.edge||1.15)*D);gl.uniform1f(U['1uGround'],self.ground!=null?self.ground:(o.ground||0));gl.uniform1f(U['1uCut'],cut);
    if(U['1uSh'])gl.uniform4f(U['1uSh'],s?s[0]*W:0,s?s[1]*H:0,s?s[2]*W:0,s?s[3]*W:1);
    gl.drawArrays(gl.TRIANGLES,0,3);self.drawn=(self.drawn||0)+1;
  };
  self.px=function(){var a=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);};
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();dead=true;o.onlost&&o.onlost();});
  setTimeout(poll,0);return self;
}
window.Ink={prop:function(cv,o){try{return Prop(cv,o);}catch(e){return null;}}};
})();
