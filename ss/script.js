'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = $('#navigation');
const burger = $('.burger');
function showMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label',open ? 'Close menu':'Open menu');
  menu.classList.toggle('active',open);
}
burger.addEventListener('click',()=>showMenu(!menu.classList.contains('active')));
document.addEventListener('click',e=>{ if (!burger.contains(e.target)) showMenu(false); });
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && menu.classList.contains('active')) {
    showMenu(false);
    burger.focus();
  }
});
document.addEventListener('focusin',e=>{
  if (!e.target.closest('.topbar')) showMenu(false);
});
all('dialog').forEach(dialog=>{
  dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if (e.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if (e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close();
  });
});
const examples={
  school:['Schools','For a school production, siyum, or graduation, the pictures can follow your talmidim from their first day in class to the moment they finish a masechta. Send me the song your students will sing.'],
  simcha:['Simchas','For a wedding or bar mitzvah, choose a song your family loves. We can tell the story of the simcha through familiar places, memories, and a favorite pasuk.'],
  dinner:['Organizations','For a dinner or campaign, show your guests what their support makes possible. A song about a new building could open on an empty lot and end in a room full of learning.'],
  tribute:['Family tributes','For a family gathering or tribute, tell me about a moment you want everyone to remember. It could be as simple as Zeidy opening a sefer with his grandson at the kitchen table.']
};
const detail=$('.detail');
const canDialog=typeof HTMLDialogElement==='function';
all('[data-scene]').forEach(button=>button.addEventListener('click',()=>{
  if(!canDialog) return;
  const key=button.dataset.scene;
  detail.dataset.occasion=key;
  $('.detail-img').src=button.querySelector('img').src;
  $('#occasion-title').textContent=examples[key][0];
  $('.detail-text').textContent=examples[key][1];
  detail.showModal();
}));
const quote=$('.quote');
const form=$('#request');
const channels={whatsapp:$('#whatsapp'),email:$('#email')};
function updateInquiry(){
  const {occasion,eventDate,story}=form.elements;
  const occasionName=occasion.options[occasion.selectedIndex].textContent;
  const message=['Hi, I’d like a quote for a slideshow.'];
  if(occasion.value) message.push('Occasion: '+occasionName);
  if(eventDate.value) {
    const date=new Date(eventDate.value+'T12:00:00');
    message.push('Event date: '+date.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}));
  }
  if(story.value.trim()) message.push(story.value.trim());
  message.push('Could you send me the price and timeline?');
  const encoded=encodeURIComponent(message.join('\n'));
  channels.whatsapp.href='https://wa.me/18455870531?text='+encoded;
  channels.email.href='mailto:info@bhwebs.com?subject=Slideshow%20quote&body='+encoded;
}
all('[data-inquiry]').forEach(button=>button.addEventListener('click',e=>{
  if(!canDialog) return;
  e.preventDefault();
  if(detail.open) {
    form.elements.occasion.value=detail.dataset.occasion;
    detail.close();
  }
  updateInquiry();
  quote.showModal();
}));
form.addEventListener('input',updateInquiry);
form.addEventListener('change',updateInquiry);
form.addEventListener('submit',e=>e.preventDefault());
const exampleLine=$('#example-lyric');
const translations={he:'שֶׁבֶת אַחִים גַּם יָחַד', yi:'ווען ברידער זיצן צוזאַמען', en:'When brothers sit together'};
all('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>{
  const lang=btn.dataset.lang;
  all('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  exampleLine.dir=lang==='en'?'ltr':'rtl';
  exampleLine.lang=lang;
  exampleLine.textContent=translations[lang];
}));
// The sample player lives in /ss/player.js (shared with the home page).

// Painted stills remain independent of the audio player. Never start music on a preview.
(() => {
  const hero=$('.hero'), painting=$('.painting'), frames=all('.frames button');
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const stills=frames.map(button=>{
    if(button.dataset.frame==='brothers') return $('.hero-art');
    const image=button.querySelector('img').cloneNode();
    image.className='hero-art';
    image.dataset.frame=button.dataset.frame;
    image.alt=button.getAttribute('aria-label');
    image.setAttribute('aria-hidden','true');
    painting.appendChild(image);
    return image;
  });
  let selected=2;
  frames.forEach((button,index)=>{
    const image=stills[index];
    const unavailable=()=>{button.hidden=true;};
    image.addEventListener('error',unavailable);
    if(image.complete&&!image.naturalWidth) unavailable();
    button.addEventListener('click',()=>{
      selected=index;
      function change(){
        if(selected!==index||!image.naturalWidth) return;
        frames.forEach((control,n)=>{
          const active=n===index;
          control.setAttribute('aria-pressed',String(active));
          stills[n].classList.toggle('current',active);
          stills[n].setAttribute('aria-hidden',String(!active));
        });
        wake();
      }
      if(image.complete) change();
      else image.addEventListener('load',change,{once:true});
    });
    button.addEventListener('keydown',event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight') return;
      event.preventDefault();
      const choices=frames.filter(control=>!control.hidden);
      const next=choices[(choices.indexOf(button)+(event.key==='ArrowLeft'?-1:1)+choices.length)%choices.length];
      next.focus();
      next.click();
    });
  });
  $('.frames').hidden=false;

  // Fine flecks of light drift for a moment when the still changes or a pointer passes.
  // Only allocate a small buffer; the full-resolution painting stays in the DOM.
  const canvas=$('.embers'), context=canvas.getContext('2d');
  let handle=0,until=0,previous=0,time=0,x=.59,y=.46;
  const lights=Array.from({length:75},()=>({
    x:Math.random(),y:Math.random(),phase:Math.random()*6.28,
    speed:.5+Math.random(),size:.4+Math.random()*1.25
  }));
  function draw(now){
    handle=0;
    if(motion.matches||document.hidden||now>until||$('dialog[open]')){
      context.clearRect(0,0,canvas.width,canvas.height);
      return;
    }
    handle=requestAnimationFrame(draw);
    if(now-previous<32) return;
    time+=Math.min(now-previous,48)/1000;
    previous=now;
    const w=canvas.width,h=canvas.height;
    context.clearRect(0,0,w,h);
    context.fillStyle='#ffde94';
    const fade=Math.min(1,(until-now)/950);
    lights.forEach(dot=>{
      const t=time*dot.speed;
      const px=dot.x*w+Math.sin(t*.6+dot.phase)*17,py=((dot.y-t*.024)%1+1)%1*h;
      const dx=px-x*w,dy=py-y*h;
      const push=Math.exp(-(dx*dx+dy*dy)/18000);
      context.globalAlpha=fade*(.26+push*.48)*(.65+.35*Math.sin(t*2+dot.phase))*Math.sin(Math.PI*py/h);
      context.beginPath();
      context.arc(px+dx*push*.32,py+dy*push*.32,dot.size*(1+push),0,Math.PI*2);
      context.fill();
    });
  }
  function wake(){
    if(!context||motion.matches||document.hidden||window.scrollY>hero.offsetHeight) return;
    until=performance.now()+4400;
    if(!handle){
      canvas.width=Math.min(1440,painting.clientWidth);
      canvas.height=canvas.width*painting.clientHeight/painting.clientWidth;
      handle=requestAnimationFrame(draw);
    }
  }
  hero.addEventListener('pointermove',event=>{
    if(motion.matches||event.pointerType==='touch') return;
    const rect=painting.getBoundingClientRect();
    x=(event.clientX-rect.left)/rect.width;
    y=(event.clientY-rect.top)/rect.height;
    wake();
  },{passive:true});
  wake();

  // Advance the process illustrations as each line passes the middle of the screen.
  const steps=all('.process li'), shots=all('.storyboard img');
  const process=$('.process');
  let current=-1,queued=false,inView=false;
  function setStep(index){
    if(index===current) return;
    current=index;
    steps.forEach((step,n)=>{
      step.classList.toggle('current',n===index);
      shots[n].classList.toggle('current',n===index);
    });
  }
  function readPosition(){
    queued=false;
    if(!inView||motion.matches) return;
    let index=0,nearest=Infinity;
    steps.forEach((step,n)=>{
      const bounds=step.getBoundingClientRect();
      const distance=Math.abs((bounds.top+bounds.bottom-window.innerHeight)/2);
      if(distance<nearest){nearest=distance;index=n;}
    });
    setStep(index);
  }
  function queue(){
    if(!inView||queued||motion.matches) return;
    queued=true;
    requestAnimationFrame(readPosition);
  }
  if(!('IntersectionObserver' in window)) return;
  const processObserver=new IntersectionObserver(entries=>{
    inView=entries[0].isIntersecting;
    queue();
  });
  processObserver.observe(process);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  steps.forEach((step,index)=>step.addEventListener('pointerenter',event=>{
    if(!motion.matches&&event.pointerType==='mouse') setStep(index);
  }));
  if(!motion.matches){
    const enterObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting) return;
        entry.target.classList.add('enter');
        enterObserver.unobserve(entry.target);
      });
    });
    all('.verse,.occasions h2,.gallery,.story,.example,.process-story,.faq>div,.contact .wrap').forEach(el=>enterObserver.observe(el));
  }
})();
