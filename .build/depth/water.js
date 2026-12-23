import * as T from 'three';
const V=(s)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,...s});
export function sea(shared,small){
  // seeded, continuous distribution so a reversal of scroll retraces the same route
  const geo=new T.BufferGeometry(), pts=[], data=[];
  let seed=421334; const random=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
  const gaussian=()=> (random()+random()+random()-1.5)*2;
  for(let i=0;i<(small?26500:54000);i++){
    pts.push(gaussian(),random(),gaussian());
    data.push(random(),random(),random(),random());
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('spray',new T.Float32BufferAttribute(data,4));
  let field=new T.Points(geo,V({uniforms:shared,vertexShader:`
  uniform float time,travel;
  uniform vec2 viewport,cursor;
  uniform vec4 chapter;
  attribute vec4 spray;
  varying vec3 color;
  varying float specular, defocus;
  void main(){
    float work=chapter.x, show=chapter.y, contact=chapter.z, fly=chapter.w;
    float t=time*.13;
    float id=spray.x, branch=floor(id*6.);
    float dir=mod(branch,2.)*2.-1.;
    float depth=fract(position.y+t*.0135+travel*.207);
    float y=depth*24.-15.5;

    float plume=1.-smoothstep(-4.8,2.4,y);
    float speed=t+1.8*travel;
    float p=branch*3.38+speed+sin(y*.31+branch)*.78;
    float amp= .16+.34*smoothstep(-1.,.7,cos(y*1.16+2.*p))+.18*spray.w;
    float rad=2.45+.54*sin(y*.92+speed+branch)+.42*sin(y*.25+p);
    float x=dir*(rad+position.x*amp+.23*cos(2.*y+branch));
    float z=-.65+2.2*sin(p+y*.45)+position.z*.67;
    x+=.34*sin(z*1.18+p+y*.71)+.125*cos(y*3.1+p+z)+.068*sin(z*3.+y*4.+speed);
    y+=.3*sin(x*1.37+z+speed)+.096*sin(z*4.+x*3.+speed);
    float a=atan(x,z)+.19*travel+fly*(.8*y+travel*2.);
    float r=length(vec2(x,z));
    vec3 c=vec3(sin(a)*r,y,cos(a)*r);
    c.x=mix(x,c.x,smoothstep(0.,.58,travel));
    c.z=mix(z,c.z,smoothstep(0.,.58,travel));
    c.z+=fly*(7.+sin(6.28*id)*1.6);
    c.y+=fly*1.3;
    float q=(depth-.5)*18.;
    float b=q*.48+branch*2.4-travel*1.6+t;
    float branchRadius=1.92+.9*sin(2.38*b)+.21*sin(b*6.+position.x)+1.2*sin(1.45*q+branch);
    branchRadius+=position.x*.46;
    vec3 bloom=vec3(cos(b)*branchRadius, q+.4*sin(branchRadius*6.+b)+.21*position.z,sin(b)*branchRadius-2.+position.z*.46);
    bloom.x+=.29*sin(bloom.z*2.3+q*1.1)+.13*cos(bloom.z*4.+bloom.y*3.)+.12*position.z;
    bloom.xz*=1.65;
    bloom.y+=.5*sin(1.6*bloom.z+b)+.16*sin(2.*bloom.x-bloom.z);
    c=mix(c,bloom,work);
    float ring=3.64+.18*position.z+sin(branch+t+depth*6.28)*.38;
    float angle=position.y*6.283+t+travel;
    vec3 dome=vec3(sin(angle)*ring,dir*3.1+position.x*.4+sin(3.*angle+t)*.52,cos(angle)*ring-2.);
    c=mix(c,dome,show);
    float intensity=mix(plume+.019,1.,max(fly,max(work,show)));
    float dust=step(.895,id);
    c=mix(c,vec3(position.x*7.3,y,position.z*3.4-2.),dust);
    intensity=mix(intensity,.24,dust);
    c.x+=.037*sin(1.5*time+33.*spray.y)+.39*cursor.x;
    c.y+=.03*cos(1.3*time+18.*spray.z)+.22*cursor.y;
    c.x*=mix(.52,1.,smoothstep(.45,1.22,viewport.x/viewport.y));
    float ratio=viewport.x/viewport.y;
    float start=1.-smoothstep(.02,.66,travel),wide=step(1.03,ratio);
    // Particles follow the water around the bell. A few drift in front of the lens.
    vec3 nearBell=vec3(position.x*3.4+2.12*ratio*wide+.45*sin(y+t),y+1.1,position.z*2.86-.84);
    c=mix(c,nearBell,start);
    intensity=mix(intensity,.18+.37*dust+.17*spray.z,start);
    vec4 v=modelViewMatrix*vec4(c,1.);
    gl_Position=projectionMatrix*v;
    float focus=abs(v.z+11.4);
    defocus=smoothstep(2.,9.,focus);
    float bright=pow(spray.z,3.)*.89+.145;
    float size=.58+1.67*pow(spray.y,4.)+pow(spray.y,30.)*4.9;
    size*=mix(.87,1.45,work);
    float rarity=smoothstep(.3,.96,spray.y);
    float distant=clamp(12./max(1.75,-v.z),.45,4.);
    float strength=smoothstep(.01,.46,intensity);
    float pixels=viewport.y/900.*size*distant;
    gl_PointSize=clamp(pixels+defocus*(pixels*.4+4.),1.,58.);
    float fog=(1.-smoothstep(12.,20.,-v.z))*smoothstep(.4,3.,-v.z);
    float flicker=.68+.32*cos(1.3*time+26.*spray.w);
    float edge=smoothstep(0.,.065,depth)*(1.-smoothstep(.935,1.,depth));
    vec3 gold=mix(vec3(.57,.79,.28),vec3(1.,.84,.35),spray.x);
    vec3 tone=mix(gold,vec3(.25,.98,.83),smoothstep(.04,.82,cos(b+1.34*travel)));
    tone=mix(tone,vec3(.45,.68,1.),step(.77,spray.w));
    tone=mix(tone,mix(vec3(1.,.33,.51),vec3(.47,.35,.99),smoothstep(-1.,.55,sin(b+q*.58))),work);
    tone=mix(tone,vec3(.17,.86,1.),work*smoothstep(.43,.98,cos(q+branch)));
    tone=mix(tone,vec3(.98,.68,.35),show*.91);
    vec3 mineral=mix(vec3(.18,.79,.99),vec3(.78,.56,.98),spray.x);
    mineral=mix(mineral,vec3(.96,1.,1.),step(.86,spray.w));
    tone=mix(tone,mineral,start);
    specular=rarity;
    color=tone*(bright*(.86+rarity*.89))*fog*flicker*intensity*edge*(1.-contact)*mix(1.66,1.29,work)*mix(.17,1.,strength)*min(pixels,1.);
    if(spray.w>intensity*(1.+dust*.6)+.018||v.z>-.5||contact>.997)gl_Position=vec4(5.,5.,5.,1.);
  }`,fragmentShader:`
  varying vec3 color;
  varying float specular, defocus;
  void main(){
    vec2 pos=gl_PointCoord*2.-1.;
    float r=length(pos);
    if(r>1.)discard;
    float pearl=1.-smoothstep(.47,1.,r);
    float rim=exp(-320.*(r-.77)*(r-.77));
    float glint=exp(-29.*dot(pos+.28,pos+.28));
    vec3 beaded=color*(.26+.61*rim+.69*max(0.,pos.y)+.75*glint)+length(color)*glint*.57;
    vec3 col=mix(color*pearl,beaded,specular);
    col=mix(col,color*(.063+.084*rim)*pearl,defocus);
    gl_FragColor=vec4(col,1.);
  }`}));
  field.frustumCulled=false;
  return field;
}

export function composite(shared){
  const target=new T.WebGLRenderTarget(1,1,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const screen=new T.Scene(), eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
  screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{...shared,ocean:{value:target.texture}},
    vertexShader:`varying vec2 v;void main(){ v=uv;gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
    uniform sampler2D ocean;
    uniform float time,travel;
    uniform vec2 cursor,viewport;
    uniform vec4 chapter;
    varying vec2 v;
    float hash(float x){return fract(sin(x*97.1)*3424.15);}
    float noise(float x){
      float h=floor(x),k=fract(x);
      return mix(hash(h),hash(h+1.),k*k*(3.-2.*k));
    }
    void main(){
      vec2 p=v-.5;
      float ratio=viewport.x/viewport.y;
      float dt=.057*time+travel;
      float u=(v.x+.25)*ratio/(1.36-v.y)+dt*.018;
      float rays=.43*noise(u*5.+dt)+.31*noise(u*12.-dt)+.25*noise(64.*u+dt)+.08*noise(u*169.);
      vec3 col=vec3(.022,.038,.048);
      float left=length((v-vec2(-.065,1.18)-.036*cursor)*vec2(1.24,1.));
      float right=length((v-vec2(1.17,1.12)-.05*cursor)*vec2(1.,.71));
      vec3 l=mix(vec3(.25,.60,.57),vec3(.26,.25,.59),chapter.x);
      vec3 r=mix(vec3(.12,.27,.46),vec3(.51,.27,.47),chapter.x);
      col+=l*exp(-4.*left)*(.78+.81*rays);
      col+=r*exp(-4.2*right)*(.65+.37*cos(dt)+.3*rays);
      col+=vec3(.20,.27,.48)*exp(-3.7*length(v-vec2(1.13,-.29)));
      col+=vec3(.045,.21,.25)*exp(-6.7*length(p*vec2(ratio,1.)))*(.32+.25*chapter.w);
      col+=vec3(.64,.34,.17)*chapter.y*exp(-3.4*length((v-vec2(.5,.44))*vec2(ratio,1.)));
      col+=vec3(.14,.056,.32)*chapter.x*exp(-3.75*length((v-vec2(.05,-.1))));
      float openSea=1.-smoothstep(.08,.85,travel);
      float wide=step(1.03,ratio);
      vec2 ctr=vec2(.555+.164*wide,.74-.12*wide)+cursor*.019;
      vec2 d=(v-ctr)*vec2(ratio,1.);
      float rayCoord=(v.x-.95)*ratio/(1.49-v.y)+.024*cursor.x;
      float shimmer=.54*noise(rayCoord*8.+dt)+.26*noise(rayCoord*17.-dt)+.13*noise(58.*rayCoord+dt)+.07*noise(133.*rayCoord-dt);
      float shaft=exp(-2.61*length((v-vec2(.84,1.17))*vec2(ratio*.72,1.)));
      vec3 night=vec3(.009,.028,.054);
      night+=vec3(.048,.29,.4)*exp(-3.2*length(d));
      night+=vec3(.12,.49,.72)*shaft*(.14+1.1*shimmer*shimmer);
      night+=vec3(.071,.15,.25)*exp(-3.1*length(v-vec2(-.15,1.18)));
      night+=vec3(.19,.088,.35)*exp(-4.25*length(d+vec2(.04,.35)));
      col=mix(col,night,openSea);
      vec3 sharp=texture2D(ocean,v).rgb;
      vec3 near=textureLod(ocean,v,2.).rgb;
      vec3 mid=textureLod(ocean,v,4.).rgb;
      vec3 soft=textureLod(ocean,v,6.).rgb;
      vec3 halo=near*.23+mid*.47+soft*.91;
      col+=sharp+halo*(.78+.46*chapter.w-.42*openSea);
      float shade=mix(smoothstep(.17,.62,v.y),smoothstep(.14,.61,v.x),wide);
      col*=mix(1.,.36+.64*shade,openSea);
      col*=1.-chapter.x*.73*(1.-mix(smoothstep(.15,.53,v.y),smoothstep(.25,.52,v.x),wide));
      float mask=smoothstep(.27,.50,abs(p.y));
      col*=1.-(chapter.x*.46+chapter.y*.37)*mask;
      col*=1.-chapter.y*.34*exp(-18.*(p.y+.24)*(p.y+.24));
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(8.*time)*.37,vec2(.06711,.00584))));
      col+=(grain-.5)*.034;
      gl_FragColor=vec4(col,1.);
    }`
  })));
  return {target,render(renderer,scene,camera){
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(screen,eye);
  }};
}
