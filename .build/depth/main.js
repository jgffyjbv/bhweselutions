import * as T from 'three';
import {sculpt} from './glass.js';
import {createJelly} from './pelagic.js';
import {sea,composite} from './water.js';
import {gallery,sphere,wake} from './objects.js';
import {orb,studioLight} from './studio.js';
import {interfaceLayer} from './interface.js';

const root=document.documentElement, page=document.getElementById('dive');
const {min,max,sin,cos,PI}=Math;
const fishPlaces=[[.248,.77,.34,.56,.45],[-.214,-1.48,-1.25,.39,-.29],[-.31,1.77,-3.1,.22,.18]];
const smooth=(a,b,x)=>{let s=min(1,max(0,(x-a)/(b-a)));return s*s*(3-2*s)};
const phases={home:0,intro:1.16,work:2.22,step:.57};
const last=phases.work+7*phases.step;
phases.film=last+1.17; phases.services=phases.film+1.29; phases.contact=phases.services+1.38;
function surface(){
 root.classList.remove('divesoon','submerged');page.hidden=true;
}
function dive(){
 const canvas=page.querySelector('canvas');
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:false,alpha:false});
 renderer.debug.onShaderError=(ctx,p,vs,fs)=>{throw Error('BH shader: '+ctx.getProgramInfoLog(p)+ctx.getShaderInfoLog(vs)+ctx.getShaderInfoLog(fs))};
 const ocean=new T.Scene(), camera=new T.PerspectiveCamera(46.92,1,.2,80);
 const small=matchMedia('(max-width:760px)').matches;
 const pointer=new T.Vector2(),cursor=new T.Vector2(),screen=new T.Vector2();
 const shared={cursor:{value:cursor},time:{value:0},travel:{value:0},viewport:{value:screen},chapter:{value:new T.Vector4()}};
 const mark=sculpt(shared),fish=[2,4,7].map(i=>createJelly(T,i)), spray=sea(shared,small);
 const post=composite(shared),globe=sphere(),trail=wake();
 const jewel=orb(shared);
 const exhibit=gallery(shared,mark.body.children[1].material);
 ocean.add(jewel.group,mark.group,spray,...fish.map(f=>f.group),globe.group,exhibit.rig,exhibit.rack,trail.ribbon);
 let w,h,ratio,span,ton=0,elapsed=0,progress=0,hover=0,prev=0,running=true;
 let quality=min(1.8,devicePixelRatio*1.24),limit=small?1140000:2600000;
 const ui=interfaceLayer(page,phases,pointer);
 function resolution(){
   const d=min(quality,Math.sqrt(limit/(w*h)));
   screen.set(max(1,Math.round(w*d)),max(1,Math.round(h*d)));
   post.target.setSize(screen.x,screen.y);renderer.setSize(screen.x,screen.y,false);
 }
 function resize(){
   const old=span?scrollY/span:0;
   w=innerWidth;h=innerHeight;ratio=w/h;span=Math.max(500,h);
   camera.aspect=ratio;camera.updateProjectionMatrix();
   page.style.height=Math.ceil(span*phases.contact+h)+'px';
   if(old)scrollTo(0,Math.round(old*span));
   ui.resize(w,h,span);
   resolution();
 }
 function frame(now){
   if(!running)return;
   const dt=min(.06,max(.001,(now-prev)*.001));prev=now;
   if(ui.paused&&Math.abs(progress-scrollY/span)<.0015&&!ui.dirty){requestAnimationFrame(frame);return}
   if(!ui.paused)elapsed+=dt;
   const t=elapsed;
   const target=min(phases.contact,max(0,scrollY/span));
   let step=ui.paused||Math.abs(target-progress)<.00014?1:1-Math.exp(-dt*11);
   const speed=target-progress;
   progress+=speed*step;
   const s=progress;
   cursor.lerp(pointer,1-Math.exp(-dt*3.2));
   const work=smooth(1.36,2.17,s)*smooth(last+.84,last+.03,s);
   const film=smooth(last+.12,phases.film-.06,s)*smooth(phases.film+.98,phases.film+.04,s);
   const service=smooth(phases.film+.37,phases.services-.17,s)*smooth(phases.services+1.,phases.services+.24,s);
   const contact=smooth(phases.services+.32,phases.contact-.13,s);
   jewel.update(t,service,s-phases.services);
   jewel.group.scale.setScalar(ratio<1?.67:Math.min(1.05,ratio*.65));
   const fly=smooth(.1,.71,s)*smooth(1.24,.69,s);
   const enter=smooth(.71,1.23,s),exit=smooth(1.4,2.15,s);
   const intro=enter*(1-exit);
   shared.travel.value=s;shared.time.value=t;
   shared.chapter.value.set(work,film,Math.max(service*.64,contact),fly);
   camera.position.set(cursor.x*.47,cursor.y*.27,11.52);
   camera.lookAt(cursor.x*.112,cursor.y*.079,0);
   const float=sin(t*.61)*.081;
   hover+=((Math.hypot(pointer.x*ratio,pointer.y)<.28 && pointer.lengthSq()>.0001 && s<.25?1:0)-hover)*(1-Math.exp(-dt*4));
   const scale=(1+.081*hover)*min(1,ratio*1.5)*(1-.47*fly+intro*(ratio<.9?.98:1.77));
   mark.group.scale.setScalar(scale);
   mark.group.position.set((ratio<.9?.05:1.14)*intro+.24*sin(s*6.)+cursor.x*.15,float+.11*cursor.y+exit*9+(ratio<.9?1.:0)*intro,.31*cos(s*4.)-fly*2.7);
   mark.body.rotation.order='YXZ';
   mark.body.rotation.set(-.10+.07*sin(t*.42)-.15*cursor.y+fly*.38,
     -.12+.21*sin(t*.39)+.11*hover+cursor.x*(.29+hover*.65)+PI*2.28*smooth(.008,1.18,s)+exit*3.1415,
     -.042+.037*sin(t*.59)+.09*cursor.x+intro*.24);
   mark.update(t,s,smooth(1.99,1.46,s)*(1-intro*(ratio<1?.63:.47)));
   fish.forEach(({group,update},i)=>{
     const [x,y,z,size,angle]=fishPlaces[i];
     const ft=t*(.28+i*.033)+3.6*i;
     group.scale.setScalar(size*min(1,ratio*1.41)*(1+fly));
     group.position.set(x*10*min(2,ratio)+.41*cos(ft)+s*angle*1.27,y+.29*sin(ft*.87)+.8*sin(ft*.34)+1.65*s,z+1.02*cos(ft*.6)+2.65*fly);
     const distance=group.position.x-5*cursor.x*ratio;
     const repel=Math.exp(-.46*(distance*distance+(group.position.y-5*cursor.y)**2));
     group.position.x+=distance*repel*.87;
     group.position.y+=repel*.52;
     group.rotation.set(-.25+.2*cos(ft),ft*.6,angle+.27*sin(ft*.51)+distance*repel*.33);
     update(t,(.89-.18*i)*smooth(1.35,.55,s));
   });
   globe.update(t,contact);globe.group.position.y=-4*(1-contact);
   exhibit.update(t,s,work,film);
   trail.update(pointer,dt,w,h);
   ui.tick(s,speed,t,cursor);
   post.render(renderer,ocean,camera);
   // Lower fragment count on slower displays, but leave typography at native resolution.
   if(dt>.041&&t>1.4&&t<10&&!document.hidden)ton+=dt;
   if(ton>1.45&&quality>.72){quality=min(quality,screen.y/h)*.84;ton=0;resolution()}
   requestAnimationFrame(frame);
 }
 page.hidden=false;
 root.classList.add('submerged');root.classList.remove('divesoon');
 resize();
 const anchor=location.hash.slice(1);
 if(anchor)ui.jump(anchor==='slideshows'?'film':anchor,true);
 progress=scrollY/span;
 addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();running=false;location.replace('?view=simple')});
 frame(performance.now());
}
if(root.classList.contains('divesoon')){
 try{dive()}catch(error){surface();console.warn('Using the standard BH view.',error)}
}

const ornament=document.getElementById('studio-aura');
if(ornament)studioLight(ornament);
