'use strict';
// Hinei Ma Tov sample player: used by /slideshows and the home page. Needs <dialog id="sample"> and [data-play] buttons.
(()=>{
// The music clock also controls each dissolve and each word of the pasuk, including after seeking.
// Hinei Ma Tov (traditional melody): a new picture every 3 seconds; each lyric line is timed to its notes.
const sample=document.getElementById('sample');
if(!sample||typeof HTMLDialogElement!=='function') return;
const $=s=>sample.querySelector(s), all=s=>[...sample.querySelectorAll(s)];
const cinema=$('.cinema'), audio=$('audio'), seek=$('.controls input');
const scenes=all('.screen img'), caption=$('.lyrics'), verse=$('.lyrics .hebrew'), meaning=$('.lyrics .meaning');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const SLIDE=3, LENGTH=Number(seek.max);
const L1=['הִנֵּה מַה טּוֹב וּמַה נָּעִים','How good and how pleasant it is'];
const L2=['שֶׁבֶת אַחִים גַּם יָחַד','when brothers sit together.'];
const cues=[
  [2.42,5.55,L1,[.2,.95,1.32,1.7,2.45]],[5.8,8.18,L2,[.2,.76,1.32,1.7]],
  [8.43,11.55,L1,[.2,.95,1.32,1.7,2.45]],[11.8,14.18,L2,[.2,.76,1.32,1.7]],
  [14.43,20.18,L1,[.2,.95,1.32,1.7,2.26]],[20.43,23.55,L1,[.2,.95,1.32,1.7,2.26]],[23.8,26.18,L2,[.2,.57,1.14,1.51]],
  [26.43,32.17,L1,[.2,.95,1.32,1.7,2.26]],[32.42,35.55,L1,[.2,.95,1.32,1.7,2.26]],[35.8,38.17,L2,[.2,.57,1.14,1.51]],
  [38.42,41.55,L1,[.2,.95,1.32,1.7,2.45]],[41.8,44.17,L2,[.2,.76,1.32,1.7]],
  [44.42,47.55,L1,[.2,.95,1.32,1.7,2.45]],[47.8,54.35,L2,[.2,.76,1.32,1.7]]
].map(([start,end,[words,english],timings])=>({start,end,words,english,timings}));
const origins=['50% 50%','32% 45%','68% 45%','50% 62%'];
scenes.forEach((img,n)=>{ img.style.transformOrigin=origins[n%origins.length]; });
let active=-2,frame=0,words=[];
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>x*x*(3-2*x);
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function render(){
  const t=Math.min(audio.currentTime||0,LENGTH), still=reduced.matches;
  const slide=Math.min(scenes.length-1,Math.floor(t/SLIDE));
  let i=-1;
  cues.forEach((cue,n)=>{ if(t>=cue.start) i=n; });
  if(active!==i){
    active=i;
    words=i<0?[]:cues[i].words.split(' ').map(word=>{
      const span=document.createElement('span');
      span.style.display='inline-block';
      span.textContent=word;
      return span;
    });
    verse.replaceChildren(...words.flatMap((span,n)=>n?[' ',span]:[span]));
    meaning.textContent=i<0?'':cues[i].english;
  }
  for(let k=slide;k<Math.min(scenes.length,slide+4);k++){ const img=scenes[k]; if(img.dataset.src&&!img.getAttribute('src')) img.src=img.dataset.src; }
  scenes.forEach((img,n)=>{
    const since=t-n*SLIDE;
    let opacity=still?Number(n===slide):(n===0?1:ease(clamp((since+.6)/1.2)));
    if(n<slide-1) opacity=0;
    img.style.opacity=opacity;
    img.style.visibility=opacity>0?'visible':'hidden';
    if(opacity>0){
      const progress=clamp((since+.6)/(SLIDE+1.2));
      img.style.transform=still?'none':'scale('+(n%2?1.07-.07*progress:1+.07*progress)+')';
    }
  });
  const cue=cues[i],time=i<0?0:t-cue.start;
  words.forEach((el,n)=>{
    const progress=still?1:ease(clamp((time-cue.timings[n]+.12)/.6));
    el.style.opacity=progress;
    el.style.transform='translateY('+(1-progress)*.52+'em)';
  });
  caption.style.opacity=i<0?0:(still?Number(t<cue.end):clamp((cue.end-t)/.35));
  meaning.style.opacity=still?1:clamp((time-.45)/.8);
  seek.value=t;
  $('.elapsed').textContent=clock(t);
  seek.setAttribute('aria-valuetext',Math.round(t)+' seconds of '+Math.round(LENGTH));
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
// Cloudflare serves files whole (no byte ranges), so a streamed song can't be skipped through and iPhones may refuse it.
// The song is fetched once as a file in memory instead. Inside the tap, a silent blip unlocks the player for iPhones.
const SILENT='data:audio/wav;base64,UklGRogAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YWQAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
let songLoad=null;
function loadSong(){
  if(!songLoad) songLoad=fetch(audio.dataset.src).then(r=>{ if(!r.ok) throw new Error('song '+r.status); return r.blob(); })
    .then(blob=>{ audio.src=URL.createObjectURL(blob); audio.load(); })
    .catch(e=>{ songLoad=null; throw e; });
  return songLoad;
}
async function togglePlay(){
  if(!audio.paused) { audio.pause();return; }
  $('.player-error').hidden=true;
  if(!audio.src.startsWith('blob:')){
    audio.src=SILENT;
    audio.play().catch(()=>{});
    sample.classList.add('loading');
    try{ await loadSong(); }
    catch(e){ if(sample.open) $('.player-error').hidden=false; return; }
    finally{ sample.classList.remove('loading'); }
    if(!sample.open) return;
  }
  if(audio.ended||audio.currentTime>=LENGTH) audio.currentTime=0;
  try{
    await audio.play();
  }catch(e){
    if(sample.open && e.name!=='AbortError') $('.player-error').hidden=false;
  }
}
document.querySelectorAll('[data-play]').forEach(button=>['pointerenter','touchstart','focus'].forEach(type=>button.addEventListener(type,()=>loadSong().catch(()=>{}),{passive:true,once:true})));
document.querySelectorAll('[data-play]').forEach(button=>button.addEventListener('click',()=>{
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
    audio.currentTime=Math.max(0,Math.min(LENGTH,audio.currentTime+(e.key==='ArrowRight'?5:-5)));
    render();
  }
});
$('[data-close]').addEventListener('click',()=>sample.close());
sample.addEventListener('click',e=>{
  if(e.target!==sample) return;
  const box=sample.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) sample.close();
});
})();
