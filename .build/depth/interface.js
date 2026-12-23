const {cos,sin,abs,min,max,round,PI}=Math;
const clamp=(n,l=0,h=1)=>min(h,max(l,n));
function smooth(a,b,x){let s=clamp((x-a)/(b-a));return s*s*(3-2*s)}
const pad=n=>String(n).padStart(2,'0');

function sound(page){
 const button=page.querySelector('.d-audio');
 const playing=document.querySelector('#sample');
 let mixer,volume,on=false;
 function volumeChange(){
   if(!mixer)return;
   volume.gain.setTargetAtTime(on&&!document.hidden&&!playing.open ? .042:0,mixer.currentTime,.24);
 }
 function start(){
   const Audio=window.AudioContext||window.webkitAudioContext;
   mixer=new Audio();
   volume=mixer.createGain();volume.gain.value=0;volume.connect(mixer.destination);
   // Six gently drifting partials, each with its own slow swell.
   [55,82.41,110.11,164.81,220.24,246.94].forEach((frequency,i)=>{
     let source=mixer.createOscillator(),level=mixer.createGain();
     let wave=mixer.createOscillator(),range=mixer.createGain();
     source.frequency.value=frequency;wave.frequency.value=.032+i*.011;
     level.gain.value=.5/(i+1);range.gain.value=.43/(i+1);
     wave.connect(range).connect(level.gain);source.connect(level).connect(volume);
     wave.start();source.start();
   });
 }
 button.addEventListener('click',()=>{
   try{
     if(!mixer)start();mixer.resume();on=!on;
     button.setAttribute('aria-pressed',String(on));
     button.setAttribute('aria-label',(on?'Mute':'Play')+' ambient sound');
     button.lastChild.textContent='Sound '+(on?'on':'off');volumeChange();
   }catch(e){button.hidden=true}
 });
 document.addEventListener('visibilitychange',volumeChange);
 new MutationObserver(volumeChange).observe(playing,{attributes:true,attributeFilter:['open']});

}

export function interfaceLayer(page,phases,pointer,projects,last){
 const q=s=>page.querySelector(s);
 const root=document.documentElement;
 const cover=q('.d-cover'),down=q('.d-down'),ask=q('.d-ask'),abyss=q('.abyss');
 const markers=[...page.querySelectorAll('.d-track button')],counter=q('.d-counter span'),progressBar=q('.d-counter i');
 const project=q('.d-project'),projectName=q('.d-project h2'),detail=q('.d-project .d-description'),category=q('.d-project .d-overline span');
 const intro=q('.d-intro'),rail=q('.d-carousel'),controls=q('.d-switch'),label=q('.d-switch span');
 const film=q('.d-cinema'),services=q('.d-offerings'),contact=q('.d-contact');
 const toggle=q('.d-toggle'),directory=q('#d-directory'),pause=q('.d-pause');
 sound(page);
 let w,h,span,chapter=0,selected=-1,settle,scheduled=0,current=-1,opened=false,goal;
 const panels=projects.map((source,i)=>{
   const a=source.cloneNode(false), img=source.querySelector('img').cloneNode(true);
   const name=source.querySelector('.nm').textContent;
   a.className='d-panel'; a.style.setProperty('--c',source.dataset.glow||'90,190,200');
   a.draggable=img.draggable=false;img.fetchPriority='low';
   if(i<2||i===projects.length-1)img.loading='eager';
   a.setAttribute('aria-label','Preview '+name);
   a.innerHTML='<span class="nm vh"></span><i aria-hidden="true"></i>';
   a.querySelector('.nm').textContent=name;
   a.prepend(img);
   a.addEventListener('click',e=>{
     if(suppress){e.preventDefault();return}
     if(selected!==i){e.preventDefault();go(i)}
   });
   rail.append(a);return a;
 });
 q('.d-project button').addEventListener('click',()=>panels[selected]?.click());
 const count=panels.length;
 const workPos=n=>phases.work+clamp(n,0,count-1)*phases.step;
 const ui={dirty:true,paused:false,resize(W,H,S){w=W;h=H;span=S;ui.dirty=true},jump,tick};
 function modal(){return document.querySelector('dialog[open],.hlp.on')||root.classList.contains('peek-on')}
 function stop(){cancelAnimationFrame(scheduled);scheduled=0;clearTimeout(settle);goal=undefined}
 function move(pos,instant=false){
   stop();
   const start=scrollY,end=round(span*pos);
   if(instant||ui.paused||abs(end-start)<4){scrollTo(0,end);return}
   const duration=clamp(360+abs(end-start)/span*134,360,1230);
   const now=performance.now();goal=pos;
   const glide=t=>{
     let u=clamp((t-now)/duration);
     scrollTo(0,start+(end-start)*(.5-.5*cos(PI*u)));
     if(u<1)scheduled=requestAnimationFrame(glide);
     else {scheduled=0;goal=undefined}
   };
   scheduled=requestAnimationFrame(glide);
 }
 function jump(key,instant=false){
   if(opened)menu(false);
   move(phases[key]||0,instant);
 }
 function go(i){move(workPos((count+i)%count))}
 function step(dir){
   let n=goal==null?selected:round((goal-phases.work)/phases.step);
   if(n===count-1&&dir>0)jump('film');
   else if(n===0&&dir<0)jump('intro');
   else go(n+dir);
 }
 const menuParts=[...q('.abyss').children].filter(el=>el!==directory&&el!==toggle&&el.id!=='water');
 function menu(next){
   opened=next;toggle.setAttribute('aria-expanded',String(opened));
   toggle.firstChild.textContent=next?'Close':'Menu';
   directory.hidden=!next;
   root.classList.toggle('d-locked',next);
   for(const part of menuParts)part.inert=next;
   if(next){stop();q('.d-links button').focus({preventScroll:true})}
   else toggle.focus({preventScroll:true});
 }
 function talk(){
   if(opened)menu(false);
   const agent=document.querySelector('.hlp-btn');
   if(agent)agent.click();else jump('contact');
 }
 q('.d-talk').addEventListener('click',talk);ask.addEventListener('click',talk);
 toggle.addEventListener('click',()=>menu(!opened));
 directory.addEventListener('click',e=>{if(e.target===directory)menu(false)});
 pause.addEventListener('click',()=>{
    ui.paused=!ui.paused;
    page.classList.toggle('still',ui.paused);
    pause.setAttribute('aria-label',ui.paused?'Resume animation':'Pause animation');
    pause.querySelector('path').setAttribute('d',ui.paused?'M5 3l10 7-10 7z':'M6 4v12M12 4v12');
 });
 for(const btn of page.querySelectorAll('[data-go]'))btn.addEventListener('click',()=>jump(btn.dataset.go));
 for(const btn of page.querySelectorAll('[data-shift]'))btn.addEventListener('click',()=>step(+btn.dataset.shift));
 document.addEventListener('keydown',e=>{
   if(modal()||e.metaKey||e.altKey||e.ctrlKey)return;
   if(opened){
     if(e.key==='Escape')menu(false);
     if(e.key==='Tab'){
       const end=q('.d-secondary a:last-child');
       if(e.shiftKey&&document.activeElement===toggle){e.preventDefault();end.focus()}
       if(!e.shiftKey&&document.activeElement===end){e.preventDefault();toggle.focus()}
     }
     return;
   }
   if(e.key==='Tab'||e.key==='Enter')return;
   stop();
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();let dir=e.key==='ArrowRight'?1:-1;
      if(chapter===2)step(dir);
      else jump(['home','intro','work','film','services','contact'][clamp(chapter+dir,0,5)]);
   }
 });
 let startX,startY,suppress=false,swiping=false;
 addEventListener('wheel',stop,{passive:true});
 addEventListener('touchstart',stop,{passive:true});
 addEventListener('scroll',()=>{
   if(scheduled||swiping||opened||modal()||ui.paused)return;
   clearTimeout(settle);
   settle=setTimeout(()=>{
     const s=scrollY/span,n=(s-phases.work)/phases.step;
     if(n>-.2&&n<count-.8&&abs(n-round(n))>.006&&abs(n-round(n))<.145)move(workPos(round(n)));
   },320);
 },{passive:true});
 addEventListener('pointermove',e=>{
   if(!ui.paused)pointer.set(e.clientX/w*2-1,1-e.clientY/h*2);
   if(swiping&&abs(e.clientX-startX)>12&&abs(e.clientX-startX)>abs(e.clientY-startY))suppress=true;
 },{passive:true});
 rail.addEventListener('pointerdown',e=>{
   stop();swiping=true;suppress=false;startX=e.clientX;startY=e.clientY;
 });
 addEventListener('pointerup',e=>{
   if(swiping&&suppress&&abs(e.clientX-startX)>34)step(e.clientX<startX?1:-1);
   swiping=false;setTimeout(()=>suppress=false,90);
 });
 addEventListener('pointercancel',()=>{swiping=suppress=false});
 document.documentElement.addEventListener('pointerleave',()=>pointer.set(0,0));
 function show(el,p,move){
   if(p<.005){if(!el.hidden)el.hidden=true;return}
   if(el.hidden)el.hidden=false;
   el.style.opacity=p;el.style.pointerEvents=p<.35?'none':'auto';
   if(move)el.style.transform=move;
 }
 function tick(s,speed,t,cursor){
   ui.dirty=false;const narrow=w/h<1.03;
   const n=(s-phases.work)/phases.step;
   const work=smooth(phases.work-.62,phases.work-.09,s)*smooth(last+.67,last+.12,s);
   const filmAlpha=smooth(last+.36,phases.film-.16,s)*smooth(phases.film+.84,phases.film+.14,s);
   const directoryAlpha=smooth(phases.film+.66,phases.services-.28,s)*smooth(phases.services+.84,phases.services+.36,s);
   const reach=smooth(phases.services+.64,phases.contact-.12,s);
   const pitch=smooth(.63,1.04,s)*smooth(1.85,1.41,s);
   chapter=s<.71?0:s<1.83?1:s<last+.5?2:s<phases.film+.75?3:s<phases.services+.73?4:5;
   if(current!==chapter){
     current=chapter;abyss.dataset.chapter=chapter;
     counter.textContent=pad(chapter+1);
     markers.forEach((node,i)=>node.setAttribute('aria-current',i===chapter?'true':'false'));
   }
   progressBar.style.setProperty('--at',s/phases.contact*100+'%');
   show(down,smooth(.27,.015,s));
   show(cover,smooth(.67,.13,s),'translate3d(0,calc(-50% - '+s*h*.31+'px),0)');
   show(intro,pitch,'translate3d(-50%,calc(-50% + '+(phases.intro-s)*h*.35+'px),0)');
   show(film,filmAlpha,'translate3d(-50%,calc(-50% + '+(phases.film-s)*h*.47+'px),0) scale('+(1-.26*(1-filmAlpha))+')');
   show(services,directoryAlpha,'translate(-50%,calc(-50% + '+(phases.services-s)*h*.32+'px))');
   show(contact,reach,'translate(-50%,calc(-50% + '+(1-reach)*h*.34+'px))');
   show(controls,work);
   show(project,work,narrow?'translateY('+(1-work)*h*.17+'px)':'translateY(calc(-50% + '+(1-work)*h*.18+'px))');
   if(work>0){
     rail.hidden=false;
     const active=clamp(round(n),0,count-1);
     if(active!==selected){
       selected=active;
       // Fetch upcoming previews in either direction, including panels behind the selected card.
       for(let d=-2;d<=2;d++)panels[(active+d+count)%count].querySelector('img').loading='eager';
       projectName.textContent=projects[active].querySelector('.nm').textContent;
       detail.textContent=projects[active].querySelector('p').textContent;
       category.textContent=projects[active].querySelector('.tag').textContent;
       if(!ui.paused&&projectName.animate)projectName.animate([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:360,easing:'ease-out'});
       label.textContent=pad(active+1)+' / '+pad(count);
       controls.firstElementChild.setAttribute('aria-label',active?'Previous project':'Studio');
       controls.lastElementChild.setAttribute('aria-label',active===count-1?'Slideshows':'Next project');
     }
     for(let i=0;i<count;i++){
       let d=i-clamp(n,-.73,count-.27);
       if(d<-count/2)d+=count;
       if(d>count/2)d-=count;
       const a=panels[i],mag=abs(d);
       if(mag>1.83){a.hidden=true;continue}
       const angle=d*1.18;
       const slide=sin(angle);
       const x=narrow?w*.88*slide:w*(.168+.33*slide+.228*mag)-cursor.x*w*.011;
       const y=narrow?h*(-.215+.075*d+.09*(1-work)):h*(.11*d+.01+.19*(clamp(n,0,count-1)-n))+.009*h*cos(i+t*.85)-cursor.y*h*.009;
       const z=w*(narrow?.55:.69)*(cos(angle)-1)-w*(1-work)*.27;
       const rotate=-angle*.61+cursor.x*.087+.033*cos(.63*t+i)-(narrow?.0:.16);
       const twist=cursor.y*-.065+.028*sin(.49*t+i);
       const alpha=smooth(1.62,.38,mag)*(1-.23*mag);
       show(a,work*alpha,'translate3d(calc(-50% + '+x+'px),calc(-50% + '+y+'px),'+z+'px) rotateY('+rotate+'rad) rotateX('+twist+'rad)');
       if(!narrow&&d<-.5)a.style.pointerEvents='none';
       a.tabIndex=active===i?0:-1;
       a.style.setProperty('--reflection',55+cursor.x*36+sin(t*.56+i)*21+'%');
       a.style.zIndex=String(round(30-mag*10));
     }
   }else rail.hidden=true;

 }
 return ui;
}
