/* BH landscapes — the commands stay usable without GPU acceleration.
   All coordinates in the scene are relative to the 1672 x 941 composition. */
(function(d,w){
'use strict';
if(!d.documentElement.classList.contains('landscape'))return;
var hero=d.querySelector('.hero'), scenery=hero.querySelector('.scenery'), air=hero.querySelector('.air');
var pitch=hero.querySelector('.pitch'), gallery=hero.querySelector('.switch'), worlds=hero.querySelectorAll('.world');
var root=d.documentElement, motion=hero.querySelector('.motion'), sound=hero.querySelector('.soundscape');
var reduce=w.matchMedia('(prefers-reduced-motion: reduce)'), paused=reduce.matches;
var scenes=[
 {a:'Websites',b:'reimagined',service:'Web design & development',text:hero.querySelector('.intro').textContent,action:'Explore work',url:'#work',x:.689,y:.433,r:.302,light:[.19,.53,1],base:110},
 {a:'Stores',b:'built to sell',service:'E-commerce',text:'Give customers a storefront where they can browse, order, and pay right from their phone.',action:'Plan my store',url:'/order',id:'store',x:.717,y:.408,r:.30,light:[1,.42,.09],base:130.81},
 {a:'Software',b:'that fits',service:'Custom web apps',text:'Manage bookings, orders, and customer accounts in one place, built around how your team works.',action:'Discuss my app',url:'/order',id:'app',x:.716,y:.433,r:.25,light:[.26,1,.68],base:146.83}
];
var i=0,scene=scenes[0],clock=0,last=0,frame=0,active=true,changeAt=-8;
var mouse={x:.5,y:.5,tx:.5,ty:.5,life:0},width,height,artHeight,offsetX,offsetY,cx,cy,radius;
var spark=air.getContext('2d'), sculpture=d.getElementById('sculpture'), field=sculpture.getContext('2d'),showField=false;
var waves, touch, hit={x:0,y:0,start:-10};
var tau=Math.PI*2;
var gate=d.createElement('a'),flying=false,flight=0,left=0,topOffset=0;
gate.className='gateway';
gate.href='#work';
gate.setAttribute('aria-label','Explore selected work');
gate.innerHTML='<span>See work <svg aria-hidden="true"><use href="#diagonal"/></svg></span>';
hero.appendChild(gate);
function openWork(e){
  if(e.metaKey||e.ctrlKey||e.shiftKey||paused||!w.requestAnimationFrame)return;
  e.preventDefault();
  if(flying)return;
  flying=true;flight=0;
  hero.classList.add('flying');
  // Let normal scroll, history, and keyboard navigation take over again on arrival.
  var start=w.performance.now(),base=w.pageYOffset;
  function through(now){
    if(paused){finish();return;}
    var p=Math.min(1,(now-start)/930);
    flight=p*p*p;
    var s=Math.max(0,(p-.42)/.58);
    var move=s*s*(3-2*s);
    var goal=d.getElementById('work').getBoundingClientRect().top+w.pageYOffset-70;
    w.scrollTo({top:base+(goal-base)*move,behavior:'instant'});
    if(p<1)w.requestAnimationFrame(through);else finish();
  }
  function finish(){
    hero.classList.remove('flying');flight=0;flying=false;
    if(w.location.hash!=='#work')w.location.hash='work';
    else d.getElementById('work').scrollIntoView();
    var work=d.getElementById('work');
    work.setAttribute('tabindex','-1');work.focus({preventScroll:true});
  }
  w.requestAnimationFrame(through);
}
gate.addEventListener('click',openWork);
pitch.querySelector('.explore').addEventListener('click',function(e){if(i===0)openWork(e);});
function layout(){
  width=scenery.clientWidth;height=scenery.clientHeight;
  var aspect=1672/941,ratio=Math.min(w.devicePixelRatio||1,width<781?1.75:1.4);
  if(air.width!==Math.round(width*ratio)||air.height!==Math.round(height*ratio)){
    air.width=Math.round(width*ratio);air.height=Math.round(height*ratio);
    if(spark)spark.setTransform(ratio,0,0,ratio,0,0);
  }
  var pos=w.getComputedStyle(worlds[i]).objectPosition.split(' ');
  artHeight=Math.max(height,width/aspect);
  offsetX=(width-aspect*artHeight)*parseFloat(pos[0])/100;
  offsetY=(height-artHeight)*parseFloat(pos[1])/100;
  cx=offsetX+scene.x*artHeight*aspect;cy=offsetY+scene.y*artHeight;radius=scene.r*artHeight;
  left=scenery.offsetLeft;topOffset=scenery.offsetTop;
  gate.style.cssText='left:'+(left+cx)+'px;top:'+(topOffset+cy)+'px;width:'+radius*1.93+'px;height:'+radius*1.93+'px';
  if(waves)waves.resize();
  if(paused)still();
}
function change(dir){
  worlds[i].classList.remove('current');
  i=(i+3+dir)%3;scene=scenes[i];changeAt=clock;
  worlds[i].classList.add('current');
  hero.setAttribute('data-scene',i);
  gallery.querySelector('b').textContent='0'+(i+1);
  pitch.classList.remove('run');
  d.getElementById('title-a').textContent=scene.a;
  d.getElementById('title-b').textContent=scene.b;
  d.getElementById('discipline').textContent=scene.service;
  pitch.querySelector('.intro').textContent=scene.text;
  var cta=pitch.querySelector('.explore');
  cta.firstElementChild.textContent=scene.action;
  cta.href=scene.url;
  if(scene.id){cta.setAttribute('data-quote',scene.id);cta.setAttribute('aria-haspopup','dialog');}
  else{cta.removeAttribute('data-quote');cta.removeAttribute('aria-haspopup');}
  layout();pitch.classList.add('run');
  tune();
}
gallery.querySelector('.prev').onclick=function(){change(-1);};
gallery.querySelector('.next').onclick=function(){change(1);};
gallery.hidden=false;
hero.addEventListener('keydown',function(e){
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(e.key==='ArrowRight'?1:-1);}
});
hero.addEventListener('touchstart',function(e){touch=e.touches.length===1?e.touches[0]:null;},{passive:true});
hero.addEventListener('touchend',function(e){
  if(!touch)return;
  var t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;
  if(Math.abs(dx)>54&&Math.abs(dy)<Math.abs(dx)*.58)change(dx>0?-1:1);
  touch=null;
},{passive:true});
hero.addEventListener('pointermove',function(e){
  if(paused||e.pointerType==='touch')return;
  mouse.tx=(e.clientX-left)/width;mouse.ty=(e.clientY+w.pageYOffset-topOffset)/height;mouse.life=1;
});
hero.addEventListener('pointerleave',function(){mouse.tx=mouse.ty=.5;mouse.life=0;});
hero.addEventListener('pointerdown',function(e){
  if(paused||e.target.closest('button,a'))return;
  hit.x=e.clientX-left;hit.y=e.clientY+w.pageYOffset-topOffset;hit.start=clock;
});
// Clicks on the second and third actions use the existing quote dialog and its fallback.
pitch.querySelector('.explore').addEventListener('click',function(e){
  if(!scene.id||e.ctrlKey||e.metaKey||e.shiftKey)return;
  var link=d.querySelector('.offer [data-quote="'+scene.id+'"]');
  if(link){e.preventDefault();link.click();}
});
/* A low, slowly shifting chord generated on this device. Never start without a tap. */
var Audio=w.AudioContext||w.webkitAudioContext,ctx,volume,notes=[],on=false;
var audio=d.querySelector('#sample audio');
function tune(){
  if(!ctx)return;
  var now=ctx.currentTime;
  notes.forEach(function(n,j){n.frequency.setTargetAtTime(scene.base*[.5,1,1.5,2.003,2.997,4.005][j],now,.46);});
  volume.gain.setTargetAtTime(on&&!d.hidden&&audio.paused ? .075 : 0,now,.22);
}
function startSound(){
  ctx=new Audio();volume=ctx.createGain();volume.gain.value=0;volume.connect(ctx.destination);
  [0.45,.62,.4,.23,.19,.10].forEach(function(level,j){
    var tone=ctx.createOscillator(),gain=ctx.createGain(),lfo=ctx.createOscillator(),swells=ctx.createGain();
    gain.gain.value=level;swells.gain.value=level*.55;lfo.frequency.value=.05+.019*j;
    lfo.connect(swells);swells.connect(gain.gain);tone.connect(gain);gain.connect(volume);
    notes.push(tone);lfo.start();tone.start();
  });
}
if(Audio){
  sound.hidden=false;
  sound.onclick=function(){
    try{
      if(!ctx)startSound();
      if(ctx.state==='suspended')ctx.resume();
      on=!on;tune();sound.setAttribute('aria-pressed',String(on));
      sound.querySelector('.state').textContent=on?'on':'off';
    }catch(e){sound.hidden=true;}
  };
  audio.addEventListener('play',tune);audio.addEventListener('pause',tune);
}
/* Projection of drifting points in space. A second cloud runs along the circumference
   of the aperture and responds to pointer velocity and taps. */
var dots=[],cursor=[],j;
for(j=0;j<690;j++)dots.push({a:Math.random()*tau,z:Math.random(),v:.5+Math.random(),s:Math.random(),x:Math.random(),y:Math.random()});
function glow(x,y,r,color,f){
  var grad=spark.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,'rgba('+color+','+f+')');grad.addColorStop(1,'rgba('+color+',0)');
  spark.fillStyle=grad;spark.fillRect(x-r,y-r,r*2,r*2);
}
function particles(t){
  spark.clearRect(0,0,width,height);
  var dt=t-changeAt,burst=Math.max(0,1-dt/1.15),fade=Math.min(1,dt*1.5),x,y,z,s,p,a,k;
  var color=scene.light.map(function(c){return Math.round(c*255);}).join(',');
  var px=mouse.tx*width,py=mouse.ty*height;
  spark.globalCompositeOperation='lighter';
  if(mouse.life){
    glow(px,py,120,color,.11);
    var distX=mouse.x*width-cx,distY=mouse.y*height-cy;
    gate.firstChild.style.transform='translate3d('+distX*.72+'px,'+distY*.72+'px,0)';
  }
  if(flight>0){
    spark.strokeStyle='rgba('+color+','+Math.min(.9,flight*2)+')';
    spark.beginPath();
    for(k=0;k<dots.length;k++){
      var streak=dots[k];
      var l=(streak.z+flight*.9)%1;
      var r0=radius*(.28+1.85*l*l),r1=r0*(1+.25*flight);
      var vx=Math.cos(streak.a),vy=Math.sin(streak.a);
      spark.moveTo(cx+r0*vx,cy+r0*vy);spark.lineTo(cx+r1*vx,cy+r1*vy);
    }
    spark.stroke();
    glow(cx,cy,radius*2.5,color,flight*.96);
  }
  if(i!==1){
    a=t*.63;
    glow(cx+radius*Math.cos(a),cy+radius*Math.sin(a),.22*radius,color,fade*.42);
    glow(cx-radius*Math.cos(a),cy-radius*Math.sin(a),.14*radius,'165,212,255',fade*.34);
  }
  var age=t-hit.start,front=age*height*.62;
  var start=width<781?220:0;
  var near=mouse.life*Math.max(0,1-Math.abs(Math.hypot(px-cx,py-cy)-radius*.68)/radius);
  for(k=start;k<dots.length;k++){
    p=dots[k];
    if(k<407||i===1){
      z=(p.z+t*.022*p.v)%1;
      var depth=1/(1.38-z);
      x=cx+((p.x-.68)*width*1.45+Math.sin(t*.24+p.a)*14)*depth;
      y=cy+(((p.y-t*.012*p.v+100)%1)-.46)*height*depth;
      s=(.4+p.s*p.s*1.3)*depth;
    }else{
      a=p.a+t*.15*p.v+near*.16*p.z;
      var r=radius*(1+.42*Math.pow(p.x,3)+.016*Math.sin(t*1.4+p.a*28));
      z=.48+.42*Math.sin(a*3+t*.73+p.y*4);
      x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r;
      s=(.43+z)*1.48+near*.57;
    }
    x+=(mouse.x-.5)*(z*56-8)+(x-cx)*burst*burst*.54;
    y+=(mouse.y-.5)*z*40+(y-cy)*burst*burst*.54;
    if(x<0||x>width||y<0||y>height||y>cy+radius*1.5)continue;
    var dist,dx,dy;
    if(mouse.life){
      dx=x-px;dy=y-py;dist=dx*dx+dy*dy;
      if(dist<21000){x+=dy*(1-dist/21000)*.45;y-=dx*(1-dist/21000)*.45;s+=1;}
    }
    if(age<1.5){
      dx=x-hit.x;dy=y-hit.y;dist=Math.sqrt(dx*dx+dy*dy)+1;
      var push=Math.max(0,1-Math.abs(dist-front)/90)*(1-age/1.5);
      x+=dx/dist*push*54;y+=dy/dist*push*54;s+=push*2;
    }
    spark.globalAlpha=Math.min(1,(.48+.35*Math.sin(p.a*12+t*1.68*p.v))*Math.sin(Math.PI*z)*(k>=407?fade:1));
    spark.fillStyle=k%3?'rgb('+color+')':'#e8f8ff';
    spark.fillRect(x,y,s,s);
    if(s>1.92)glow(x,y,5*s,color,.45);
  }
  spark.globalAlpha=1;
  if(mouse.life&&Math.abs(mouse.tx-mouse.x)+Math.abs(mouse.ty-mouse.y)>.005)cursor.push({x:px,y:py,t:t});
  for(k=cursor.length-1;k>=0;k--){
    p=cursor[k];age=t-p.t;
    if(age>.55){cursor.splice(k,1);continue;}
    s=1-age/.55;
    spark.fillStyle='rgba('+color+','+s*.78+')';
    spark.fillRect(p.x+12*Math.sin(p.t*79)*age,p.y-34*age,s*2,s*2);
  }
}
/* Render a reflective plane below the horizon. Reconstruct a viewing ray per pixel,
   intersect it with the lake, then light the wave normal. Fall back to the lake
   photograph when WebGL is unavailable. No external shader or texture downloads. */
function makeWater(){
  var c=d.createElement('canvas'),gl=c.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
  if(!gl)return;
  var program=gl.createProgram();
  function compile(type,src){
    var sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error('shader');
    gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  compile(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 uv;void main(){gl_Position=vec4(pos,0.,1.);uv=vec2(.5+.5*pos.x,.5-.5*pos.y);}');
  compile(gl.FRAGMENT_SHADER,[
    'precision highp float; varying vec2 uv;',
    'uniform vec4 cam;uniform vec4 event;uniform vec3 tint;uniform float time;',
    'float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}',
    'float cloud(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);}',
    'void main(){',
    ' vec2 ray=(uv*cam.xy+cam.zw);',
    ' float t=time;float dist=length(ray);',
    ' float light=.0;float alpha=.0;',
    ' if(event.w<.5 && ray.y>.315){',
    '   float y=ray.y-.306; vec2 p=vec2(ray.x,.62)/y;',
    '   vec2 w=p*vec2(4.,16.);',
    '   float n=cloud(w+vec2(.32*t,t*1.45))*.63+cloud(w*1.9+vec2(.9*t,-1.31*t))*.37;',
    '   float r=length(p-event.xy);',
    '   n+=.16*sin(16.*r-12.*event.z)*exp(-abs(r-1.7*event.z)*4.)*max(0.,1.-event.z/2.);',
    '   float x=ray.x+.15*(n-.5);',
    '   float band=exp(-9.*x*x)+.56*exp(-440.*pow(abs(abs(x)-.239),2.));',
    '   float fade=smoothstep(.318,.37,ray.y)*(1.-smoothstep(.40,.72,abs(x)));',
    '   light=band*fade*(.10+1.9*smoothstep(.615,.94,n));',
    '   alpha=fade*(.08+.28*(1.-smoothstep(.29,.58,n)));',
    ' }else{',
    '   float f=cloud(ray*8.+vec2(.15*t,-.14*t))+.5*cloud(ray*17.-vec2(.12*t,.05*t));',
    '   float q=abs(dist-.305);',
    '   if(event.w<.5)light=(.15+.11*sin(t+ray.x*15.))*f*f*exp(-14.*q);',
    '   else light=.15*f*f*exp(-6.*abs(ray.y-.24)-5.*abs(ray.x+.02))*smoothstep(.08,.26,ray.y);',
    ' }',
    ' gl_FragColor=vec4(tint*light,alpha);',
    '}'
  ].join('\n').replace(/\bevent\b/g,'impulse'));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  var attr=gl.getAttribLocation(program,'pos');
  gl.enableVertexAttribArray(attr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  var cam=gl.getUniformLocation(program,'cam'),t=gl.getUniformLocation(program,'time'),tint=gl.getUniformLocation(program,'tint'),imp=gl.getUniformLocation(program,'impulse');
  c.className='water';scenery.insertBefore(c,air);
  c.addEventListener('webglcontextlost',function(){c.hidden=true;waves=null;});
  return {
    resize:function(){
      c.width=Math.min(1180,width);c.height=Math.round(c.width*height/width);
      gl.viewport(0,0,c.width,c.height);
    },
    draw:function(){
      var scale=artHeight,base=cy+(i===2 ? .35 : .306)*scale;
      gl.uniform4f(cam,width/scale,height/scale,-cx/scale,-base/scale+.306);
      gl.uniform1f(t,clock);gl.uniform3fv(tint,scene.light);
      var y=Math.max(.04,(hit.y-base)/scale);
      gl.uniform4f(imp,(hit.x-cx)/scale/y,.62/y,Math.min(6,clock-hit.start),i===1?1:0);
      gl.drawArrays(gl.TRIANGLES,0,3);
      c.style.opacity=Math.min(1,(clock-changeAt)*1.2);
    }
  };
}
/* A torus knot projected from a rotating 3D point cloud next to the services. */
var phase=0,target=0;
function drawKnot(t){
  if(!field)return;
  phase+=(target-phase)*.075;
  var light=root.getAttribute('data-theme')!=='dark',zAngle=Math.sin(.25*t)*.34-.33;
  var turn=t*.29+phase*.65,st=Math.sin(turn),ct=Math.cos(turn),sz=Math.sin(zAngle),cz=Math.cos(zAngle);
  field.clearRect(0,0,640,440);
  field.globalCompositeOperation=light?'source-over':'lighter';
  for(var k=0;k<270;k++){
    var u=k/270*tau,v=u*3+t*.4,rad=121+48*Math.cos(v),a=u*2;
    var centerX=rad*Math.cos(a),centerY=rad*Math.sin(a),centerZ=58*Math.sin(v);
    for(var h=0;h<18;h++){
      var theta=h*tau/18+v,wr=33+9*Math.sin(t*.9+u*6+phase);
      var x=centerX+Math.cos(a)*Math.sin(theta)*wr,y=centerY+Math.sin(a)*Math.sin(theta)*wr,z=centerZ+wr*Math.cos(theta);
      var yy=y*ct+z*st,zz=z*ct-y*st;
      var zoom=500/(552-zz),px=(x*cz+yy*sz)*zoom*1.21,py=(yy*cz-x*sz)*zoom;
      var szDot=zoom*(2+.72*Math.sin(4*v+theta+t));
      field.fillStyle=light?'#114eca':(h%4===0?'#91caff':'#287bff');
      field.globalAlpha=Math.max(.08,Math.min(1,(zz+180)/380));
      field.fillRect(320+px,220+py,szDot,szDot);
    }
  }
}
var offers=d.querySelectorAll('.offer details');
for(j=0;j<offers.length;j++)(function(n){offers[n].addEventListener('toggle',function(){if(offers[n].open)target=n;});})(j);
function still(){
  if(spark)spark.clearRect(0,0,width,height);
  if(waves)scenery.querySelector('.water').style.opacity=0;
  scenery.style.transform='';pitch.style.transform='';pitch.style.opacity='';
  drawKnot(0);
}
function request(){if(!frame&&!paused&&!d.hidden&&(active||showField))frame=w.requestAnimationFrame(tick);}
function tick(now){
  frame=0;
  if(paused||d.hidden||(!active&&!showField))return;
  if(now-last<1000/50){request();return;}
  var dt=Math.min(.065,(now-last)/1000);clock+=dt;last=now;
  if(active){
    mouse.x+=(mouse.tx-mouse.x)*.062;mouse.y+=(mouse.ty-mouse.y)*.062;
    var travel=Math.min(1,Math.max(0,w.pageYOffset/hero.offsetHeight));
    var dx=(.5-mouse.x)*width*.026,dy=(.5-mouse.y)*height*.027;
    var zoom=1.019+.006*Math.sin(clock*.49)+travel*travel*.44+flight*2.5;
    dx+=(width*.5-cx)*Math.min(1,flight*3);
    scenery.style.transform='translate3d('+dx+'px,'+(dy+travel*height*.25)+'px,0) scale('+zoom+')';
    pitch.style.transform='translate3d(0,'+(-travel*60)+'px,0)';
    pitch.style.opacity=String(Math.max(0,1-travel*1.85-flight*6));
    if(waves)waves.draw();
    if(spark)particles(clock);
  }
  if(showField)drawKnot(clock);
  request();
}
function motionState(){
  root.classList.toggle('paused',paused);
  var label=paused?'Play motion':'Pause motion';
  motion.setAttribute('aria-label',label);motion.title=label;
  motion.querySelector('use').setAttribute('href',paused?'#play':'#pause');
  if(paused)still();
  else{
    if(waves===undefined){
      try{waves=makeWater()||null;}catch(e){waves=null;}
      if(waves)waves.resize();
    }
    request();
  }
}
motion.onclick=function(){paused=!paused;motionState();};
motion.hidden=false;
if(reduce.addListener)reduce.addListener(function(e){paused=e.matches;motionState();});
w.addEventListener('resize',layout);
d.addEventListener('visibilitychange',function(){tune();request();});
d.addEventListener('click',function(e){if(e.target.closest('[data-theme-btn]')&&paused)drawKnot(0);});
if('IntersectionObserver' in w){
 var vis=new IntersectionObserver(function(entries){
   entries.forEach(function(e){if(e.target===hero)active=e.isIntersecting;else showField=e.isIntersecting;});request();
 });
 vis.observe(hero);vis.observe(sculpture);
}else showField=true;
layout();motionState();pitch.classList.add('run');
})(document,window);
