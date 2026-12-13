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
  const message=['Hi Avrumy, I’d like a quote for a slideshow.'];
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

// The music clock also controls each dissolve and each word of the pasuk, including after seeking.
const sample=$('#sample'), cinema=$('.cinema'), audio=$('#sample audio'), seek=$('.controls input');
const scenes=all('.screen img'), caption=$('.lyrics'), verse=$('.lyrics .hebrew');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const cues=[
  {start:0, words:'הִנֵּה מַה טּוֹב וּמַה נָּעִים', timings:[.3,1.35,2.1,4.1,5.32], english:'How good and how pleasant it is'},
  {start:8, words:'שֶׁבֶת אַחִים גַּם יָחַד', timings:[.15,1.6,4,5.1],english:'When brothers sit together.'},
  {start:16, words:'הִנֵּה מַה טּוֹב וּמַה נָּעִים שֶׁבֶת אַחִים גַּם יָחַד',timings:[.15,.53,.95,1.45,2.07,2.7,3.2,4,4.72],english:'How good and how pleasant it is when brothers sit together.'}
];
let active=-1,frame=0,words=[];
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>x*x*(3-2*x);
function render(){
  const t=Math.min(audio.currentTime,26),i=t<8?0:t<16?1:2;
  const {start,english,timings}=cues[i],time=t-start;
  const still=reduced.matches;
  if(active!==i){
    active=i;
    words=cues[i].words.split(' ').map(word=>{
      const span=document.createElement('span');
      span.style.display='inline-block';
      span.textContent=word;
      return span;
    });
    verse.replaceChildren(...words.flatMap((span,n)=>n?[' ',span]:[span]));
    $('.lyrics .meaning').textContent=english;
  }
  scenes.forEach((img,n)=>{
    const since=t-cues[n].start;
    const progress=clamp((since+.7)/10);
    const opacity=still?Number(i===n):(n===0?1:ease(clamp((since+.85)/1.7)));
    img.style.opacity=opacity;
    img.style.transform=still?'none':'scale('+(n===1?1.08-.08*progress:1+.075*progress)+')';
  });
  words.forEach((el,n)=>{
    const progress=still?1:ease(clamp((time-timings[n]+.12)/.85));
    el.style.opacity=progress;
    el.style.transform='translateY('+(1-progress)*.52+'em)';
  });
  caption.style.opacity=still||i===2?1:clamp((7.9-time)/.75);
  $('.lyrics .meaning').style.opacity=still?1:clamp((time-.55)/.95);
  seek.value=t;
  $('.elapsed').textContent='0:'+String(Math.floor(t)).padStart(2,'0');
  seek.setAttribute('aria-valuetext',Math.round(t)+' seconds of 26');
}
function tick(){
  render();
  if(!audio.paused && sample.open) frame=requestAnimationFrame(tick);
}
function setControl(selector,symbol,label){
  $(selector+' use').setAttribute('href','#'+symbol);
  $(selector).setAttribute('aria-label',label);
  $(selector).title=label;
}
function updatePlayback(){
  cancelAnimationFrame(frame);
  sample.classList.toggle('playing',!audio.paused);
  if(audio.paused) setControl('.toggle','play',audio.ended?'Replay':'Play');
  else setControl('.toggle','pause','Pause');
  tick();
}
async function togglePlay(){
  if(!audio.paused) { audio.pause();return; }
  if(audio.ended||audio.currentTime>=26) audio.currentTime=0;
  try{
    $('.player-error').hidden=true;
    await audio.play();
  }catch(e){
    if(sample.open && e.name!=='AbortError') $('.player-error').hidden=false;
  }
}
all('[data-play]').forEach(button=>button.addEventListener('click',()=>{
  scenes.forEach(img=>img.loading='eager');
  sample.showModal();
  audio.currentTime=0;
  render();
  togglePlay();
}));
sample.addEventListener('close',()=>{
  audio.pause();
  cancelAnimationFrame(frame);
  if(document.fullscreenElement===cinema) document.exitFullscreen().catch(()=>{});
  sample.classList.remove('big');
  setControl('.expand','expand','Full screen');
});
['play','pause','ended'].forEach(event=>audio.addEventListener(event,updatePlayback));
audio.addEventListener('seeked',render);
$('#surface').addEventListener('click',togglePlay);
$('.toggle').addEventListener('click',togglePlay);
seek.addEventListener('input',()=>{audio.currentTime=Number(seek.value);render();});
$('.sound').addEventListener('click',()=>{
  audio.muted=!audio.muted;
  if(audio.muted) setControl('.sound','muted','Unmute');
  else setControl('.sound','sound','Mute');
});
function syncSize(){
  if(sample.classList.contains('big')||document.fullscreenElement===cinema)
    setControl('.expand','shrink','Exit full screen');
  else setControl('.expand','expand','Full screen');
}
document.addEventListener('fullscreenchange',syncSize);
$('.expand').addEventListener('click',async()=>{
  if(document.fullscreenElement===cinema){
    await document.exitFullscreen();
  } else if(sample.classList.contains('big')) {
    sample.classList.remove('big');
  } else if(document.fullscreenEnabled && cinema.requestFullscreen){
    try{await cinema.requestFullscreen();}
    catch{sample.classList.add('big');}
  } else {
    sample.classList.add('big');
  }
  syncSize();
});
sample.addEventListener('cancel',e=>{
  if(sample.classList.contains('big')){
    e.preventDefault();
    sample.classList.remove('big');
    syncSize();
  }
});
sample.addEventListener('keydown',e=>{
  if(e.target===seek) return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    audio.currentTime=Math.max(0,Math.min(26,audio.currentTime+(e.key==='ArrowRight'?5:-5)));
    render();
  }
});
