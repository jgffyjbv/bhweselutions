import * as T from 'three';
import {crystal} from './glass.js';

// A set of tilted glass orbits around a polished, floating pearl.
export function orb(shared){
 const group=new T.Group(),armature=new T.Group();
 const outside=crystal(shared,.88),inside=crystal(shared,.78);
 const pearl=new T.Mesh(new T.SphereGeometry(.61,64,48),inside);
 group.add(armature,pearl);
 const ring=new T.TorusGeometry(1.47,.095,24,172);
 const edge=new T.TorusGeometry(1.62,.008,6,172);
 const pearlGeo=new T.SphereGeometry(.093,18,14);
 const loops=[];
 for(let i=0;i<5;i++){
   let holder=new T.Group();
   const arc=new T.Mesh(ring,outside);
   arc.scale.y=.68;
   holder.add(arc);
   const trace=new T.Mesh(edge,inside);
   trace.scale.y=.7;holder.add(trace);
   let pin=new T.Mesh(pearlGeo,outside);
   pin.position.x=1.62;holder.add(pin);
   holder.rotation.z=i*Math.PI/5;
   armature.add(holder);loops.push(holder);
 }
 const geo=new T.BufferGeometry(),pts=[],colors=[];
 for(let i=0;i<1800;i++){
   let a=i*2.39996,b=Math.cos(i*7.36)*.45+.1, r=1.93+.18*Math.sin(i*2.1)+.38*Math.cos(i*11.);
   pts.push(r*Math.cos(a)*Math.cos(b),r*Math.sin(a)*Math.cos(b),r*Math.sin(b));
   colors.push(.62+.36*Math.cos(i),.76+.15*Math.cos(i*2),.89+.11*Math.sin(i*3.23));
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const dots=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.012,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 group.add(dots);
 return {group,update(t,amount,depth){
   group.visible=amount>.001;
   if(!group.visible)return;
   inside.uniforms.power.value=outside.uniforms.power.value=amount;
   dots.material.opacity=.68*amount;
   const {x,y}=shared.cursor.value;
   armature.rotation.set(.14*Math.sin(t*.45)+y*.42,.25*Math.sin(t*.23)+x*.46,.12*t+1.8*depth);
   for(let i=0;i<loops.length;i++){
     let node=loops[i];node.rotation.order='ZXY';
     node.rotation.y=.85+Math.sin(t*.63+.93*i)*.34+depth*.85;
     node.rotation.x=.35*Math.cos(t*.5+i*.61);
   }
   pearl.rotation.set(.18*t,x+.25*t,depth);
   dots.rotation.set(.58+.22*Math.cos(t*.68),.4*depth,.08*t);
   group.position.y=.1*Math.sin(.65*t)+depth*3;
 }};
}

export function studioLight(canvas){
 const holder=canvas.parentElement;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(!window.WebGL2RenderingContext||reduce.matches)return;
 try{
   const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
   const camera=new T.PerspectiveCamera(36,1,.1,30);
   const pointer=new T.Vector2(),uniforms={time:{value:0},cursor:{value:new T.Vector2()},travel:{value:0}};
   const scene=new T.Scene(),jewel=orb(uniforms);
   scene.add(jewel.group);camera.position.z=7.66;
   let on=false,frameID=0;
   function resize(){
     const w=holder.clientWidth,h=holder.clientHeight;
     renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
     camera.aspect=w/h;camera.updateProjectionMatrix();
   }
   new ResizeObserver(resize).observe(holder);
   addEventListener('pointermove',e=>pointer.set(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight),{passive:true});
   const button=holder.querySelector('button');
   function draw(now){
     uniforms.time.value=now*.001;
     uniforms.cursor.value.lerp(pointer,.06);
     uniforms.travel.value=scrollY/innerHeight;
     jewel.update(uniforms.time.value,1,0);
     scene.rotation.y=uniforms.travel.value*.8;
     renderer.render(scene,camera);
     if(on)frameID=requestAnimationFrame(draw);
   }
   function play(){
      cancelAnimationFrame(frameID);
      on=visible&&!paused&&!document.hidden&&!reduce.matches;
      if(on)frameID=requestAnimationFrame(draw);
   }
   let visible=false,paused=false;
   button.addEventListener('click',()=>{
      paused=!paused;button.setAttribute('aria-label',paused?'Resume animation':'Pause animation');
      button.textContent=paused?'▷':'Ⅱ';play();
   });
   document.addEventListener('visibilitychange',play);
   new IntersectionObserver(([e])=>{visible=e.isIntersecting;play()}).observe(holder);
   resize();draw(performance.now());holder.classList.add('rendered');button.hidden=false;
 }catch(e){console.warn('Showing the still artwork.',e)}
}
