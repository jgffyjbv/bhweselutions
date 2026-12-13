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
// The sample player lives in /ss/player.js (shared with the home page).
