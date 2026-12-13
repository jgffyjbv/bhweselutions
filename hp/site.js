/* Home page script (his Dec 13 2026 design). Written in old-style JavaScript (ES5) on purpose,
   so the menu and the quote buttons also work on older iPads and filtered phones. */
(function(d,w){
'use strict';
function one(s){return d.querySelector(s);}
function each(s,f){var l=d.querySelectorAll(s);for(var i=0;i<l.length;i++)f(l[i],i);}
var burger=one('.menu'),nav=one('#nav'),header=one('header');

function menu(open){
  burger.setAttribute('aria-expanded',String(open));
  burger.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  if(open)nav.className+=' visible';else nav.className=nav.className.replace(/\s*\bvisible\b/g,'');
}
function isOpen(){return /\bvisible\b/.test(nav.className);}
if(burger&&nav){
  burger.addEventListener('click',function(){menu(!isOpen());});
  d.addEventListener('click',function(e){if(!burger.contains(e.target))menu(false);});
  d.addEventListener('keydown',function(e){if((e.key==='Escape'||e.keyCode===27)&&isOpen()){menu(false);burger.focus();}});
  d.addEventListener('focusin',function(e){if(!header.contains(e.target))menu(false);});
}

/* quote window: builds a WhatsApp / email message; no dialog support → the full project form */
var dialog=one('dialog[aria-labelledby="quote-title"]'),form=one('#request');
var notes={
 website:'$350 · Most business sites go live within days.',
 premium:'$500 · Includes more hands-on support.',
 store:'$500–$1,000 · Based on your catalog and checkout needs.',
 app:'I’ll quote your app based on what your team and customers need to do.',
 transfer:'Share your current site address and I’ll quote the move.',
 seo:'Monthly pricing by project · Three-month minimum.',
 phone:'Tell me how you handle calls now and I’ll send pricing.',
 assistant:'Let me know if you want chat on your website, WhatsApp, or both.',
 slideshow:'Pricing depends on the song length and number of pictures.',
 other:'Tell me what you want customers to do. I’ll suggest the simplest option.'
};
var placeholders={
 website:'I run a painting business in Monsey and want more quote requests…',
 store:'I run a bakery and want people to order online for Friday pickup…',
 slideshow:'Tell me about your song, language, and event date…',
 app:'Our team needs a way to manage customer bookings…',
 transfer:'My current website is…'
};
function refresh(){
  var project=form.elements.project,id=project.value;
  var label=project.options[project.selectedIndex].textContent;
  var extra=form.elements.message.value.replace(/^\s+|\s+$/g,'');
  one('#estimate').textContent=notes[id]||'';
  form.elements.message.placeholder=placeholders[id]||'Tell me a little about your business and what you need…';
  var lines=['Hi Avrumy, I’d like to discuss a project.',id==='other'?'Can you help me choose the right service?':'Project: '+label,extra,'Could you send me your recommendation, price, and timeline?'];
  var body=[];for(var i=0;i<lines.length;i++)if(lines[i])body.push(lines[i]);
  body=body.join('\n');
  one('#email').href='mailto:info@bhwebs.com?subject='+encodeURIComponent('Quote request · '+label)+'&body='+encodeURIComponent(body);
  one('#whatsapp').href='https://wa.me/18455870531?text='+encodeURIComponent(body);
  one('#brief').href='/order'+(id==='slideshow'?'?want=slideshow':'');
}
var canDialog=!!(dialog&&typeof dialog.showModal==='function');
each('[data-quote]',function(el){
  if(canDialog)el.setAttribute('aria-haspopup','dialog');
  el.addEventListener('click',function(e){
    if(!canDialog){
      if(el.tagName==='BUTTON')w.location.href='/order'+(el.getAttribute('data-quote')==='slideshow'?'?want=slideshow':'');
      return;
    }
    if(e.ctrlKey||e.metaKey||e.shiftKey)return;
    e.preventDefault();
    var q=el.getAttribute('data-quote');
    if(q)form.elements.project.value=q;
    refresh();
    dialog.showModal();
  });
});
if(form){
  form.addEventListener('input',refresh);
  form.addEventListener('change',refresh);
  form.addEventListener('submit',function(e){e.preventDefault();});
  refresh();
}
if(canDialog){
  one('dialog .close').addEventListener('click',function(){dialog.close();});
  dialog.addEventListener('click',function(e){
    if(e.target!==dialog)return;
    var b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}

/* the star line in the hero: average of the rated reviews, every approved review counted (same rule as before) */
try{
  var x=new XMLHttpRequest();
  x.open('GET','https://reviews.bhwebs.com/list',true);
  x.onload=function(){
    if(x.status!==200)return;
    var data;try{data=JSON.parse(x.responseText);}catch(e){return;}
    if(!data||!data.length)return;
    var sum=0,rated=0;
    for(var k=0;k<data.length;k++){var s=parseInt(data[k].stars,10)||0;if(s>0){sum+=s;rated++;}}
    if(data.length>=3&&rated&&sum/rated>=4.5){
      one('#hrAvg').innerHTML=(sum/rated).toFixed(1);
      one('#hrN').innerHTML=data.length;
    }
  };
  x.send();
}catch(e){}
})(document,window);
